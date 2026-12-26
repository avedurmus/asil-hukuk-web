#!/usr/bin/env node
/**
 * content/video/<YYYY-MM-DD>.json senaryosundan YouTube videosunu üretir:
 *   1. metni ElevenLabs ile Av. Emre Durmuş'un sesinden seslendirir (kota denetimiyle),
 *   2. sahneleri sese göre zamanlayıp kareleri Chrome ile çizer, ffmpeg ile 1080p MP4 yapar,
 *   3. kapak görselini ve Make'in okuduğu yükleme bilgilerini yazar:
 *        public/video/<makale-id>.mp4 · .jpg (YouTube kapağı) · .json (başlık, açıklama, etiketler)
 *
 * Kullanım: npm run video:uret -- 2026-12-27
 *           npm run video:uret -- 2026-12-27 --taslak    (ses üretmeden, kota harcamadan görüntü denemesi; çıktı /tmp)
 *           npm run video:uret -- 2026-12-27 --yeni-ses  (metin değiştiyse sesi yeniden üret; kota harcar)
 *
 * Üretilen ses .video-cache/ altında saklanır: betik yeniden çalışınca aynı metin için kota harcanmaz.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { ROOT, CONFIG, PUBLIC_DIR, addToLedger, budget, fail, fullScript, readArticle, readVideo, today } from "./video-ortak.mjs";

// Node'un yerleşik fetch'i HTTPS_PROXY'yi ancak NODE_USE_ENV_PROXY=1 ile kullanır.
if (process.env.HTTPS_PROXY && !process.env.NODE_USE_ENV_PROXY) {
    const child = spawnSync(process.execPath, ["--disable-warning=UNDICI-EHPA", ...process.argv.slice(1)], { stdio: "inherit", env: { ...process.env, NODE_USE_ENV_PROXY: "1" } });
    process.exit(child.status ?? 1);
}

const args = process.argv.slice(2);
const draft = args.includes("--taslak");
const date = args.find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) ?? today();
const FPS = 25;
const EL = CONFIG.elevenlabs;
const BUDGET = CONFIG.butce;

if (spawnSync(process.execPath, ["scripts/video-dogrula.mjs", date], { stdio: "inherit" }).status !== 0) process.exit(1);
const video = readVideo(date);
const article = readArticle(video);
const script = fullScript(video);
const CACHE = path.join(ROOT, ".video-cache");
fs.mkdirSync(CACHE, { recursive: true });
const work = fs.mkdtempSync(path.join(os.tmpdir(), "video-"));

function run(cmd, argv) {
    const r = spawnSync(cmd, argv, { encoding: "utf8", maxBuffer: 1 << 28 });
    if (r.status !== 0) fail(`${cmd} hatası: ${(r.stderr || r.error?.message || "").slice(-800)}`);
    return r;
}
const probe = (file) => Number(run("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]).stdout.trim());

/* ---------- 1. Ses ---------- */
const hash = createHash("sha256").update(JSON.stringify([script, EL])).digest("hex").slice(0, 16);
const audioFile = path.join(CACHE, `${date}-${hash}.mp3`);
const alignFile = path.join(CACHE, `${date}-${hash}.json`);

async function speak() {
    const b = budget(date);
    if (b.triesToday >= BUDGET.gunlukDeneme) fail(`bugünkü seslendirme hakkı doldu (${b.triesToday}/${BUDGET.gunlukDeneme}); kota korunuyor`);
    if (b.left < script.length) fail(`aylık seslendirme bütçesi yetersiz: ${b.left} karakter kaldı, ${script.length} gerekli (döngü ${b.start})`);
    const call = async (suffix) => {
        const url = `${process.env.ELEVENLABS_API_URL || "https://api.elevenlabs.io/v1"}/text-to-speech/${EL.voiceId}${suffix}?output_format=${EL.outputFormat}`;
        const body = JSON.stringify({ text: script, model_id: EL.modelId, language_code: EL.languageCode });
        // Bulut oturumunda gerçek anahtar ağ vekili tarafından xi-api-key başlığının yerine konur.
        const headers = { "Content-Type": "application/json", "xi-api-key": process.env.ELEVENLABS_API_KEY || "vekil-tarafindan-eklenir" };
        try {
            // Bağlantı koparsa istek yine de ücretlendirilmiş olabilir; bu yüzden kendiliğinden yeniden denenmez.
            return await fetch(url, { method: "POST", headers, body });
        } catch (error) {
            return fail(`ElevenLabs'a bağlanılamadı (${error.cause?.code ?? error.message}). Ağ ayarlarında api.elevenlabs.io izinli olmalı.`);
        }
    };
    let res = await call("/with-timestamps");
    // Model zaman damgası vermiyorsa istek reddedilir (ücretlendirilmez); düz ses alınıp zamanlama metinden hesaplanır.
    const plain = [400, 404, 422].includes(res.status);
    if (plain) res = await call("/stream");
    if (!res.ok) fail(`ElevenLabs hatası ${res.status}: ${(await res.text()).slice(0, 400)}`);
    let alignment = null;
    if (plain) fs.writeFileSync(audioFile, Buffer.from(await res.arrayBuffer()));
    else {
        const data = await res.json();
        fs.writeFileSync(audioFile, Buffer.from(data.audio_base64, "base64"));
        alignment = data.alignment ?? null;
    }
    fs.writeFileSync(alignFile, JSON.stringify(alignment));
    addToLedger(date, script.length);
    console.log(`✓ ses üretildi (${script.length} karakter)`);
}

let audio = audioFile;
let alignment = null;
if (draft) {
    audio = path.join(work, "sessiz.mp3");
    run("ffmpeg", ["-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", String(script.length / 14.6), "-b:a", "64k", audio]);
} else {
    if (args.includes("--yeni-ses")) [audioFile, alignFile].forEach((f) => fs.rmSync(f, { force: true }));
    if (!fs.existsSync(audioFile)) await speak();
    alignment = JSON.parse(fs.readFileSync(alignFile, "utf8"));
}
const duration = probe(audio);
if (!draft && (duration < 80 || duration > 260)) fail(`ses süresi beklenenin dışında: ${Math.round(duration)} sn`);

/* ---------- 2. Zamanlama ---------- */
/** Metindeki karakter konumu → saniye. */
const timeAt = (() => {
    const chars = alignment?.characters ?? [];
    const starts = alignment?.character_start_times_seconds ?? [];
    const plainText = script.replace(/\[pause\] /g, "");
    const toPlain = (pos) => pos - (script.slice(0, pos).match(/\[pause\] /g) ?? []).length * 8;
    if (chars.length === starts.length && chars.length > 0) {
        const joined = chars.join("");
        if (joined === script) return (pos) => starts[Math.min(pos, starts.length - 1)];
        if (joined === plainText) return (pos) => starts[Math.min(toPlain(pos), starts.length - 1)];
    }
    // Yedek: karakter oranı; sahne başları en yakın sessizliğin sonuna oturtulur.
    if (!draft) console.warn("! zaman damgası yok; zamanlama metin uzunluğundan hesaplandı");
    const log = draft ? "" : spawnSync("ffmpeg", ["-i", audio, "-af", "silencedetect=n=-38dB:d=0.35", "-f", "null", "-"], { encoding: "utf8" }).stderr;
    const silences = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
    const rough = (pos) => (toPlain(pos) / plainText.length) * duration;
    const anchors = [[0, 0]];
    let pos = 0;
    video.scenes.forEach((s, i) => {
        if (i) {
            const t = rough(pos);
            const near = silences.filter((x) => Math.abs(x - t) < 4 && x > anchors.at(-1)[1] + 2).sort((a, b) => Math.abs(a - t) - Math.abs(b - t))[0];
            anchors.push([pos, near ?? Math.max(t, anchors.at(-1)[1] + 1)]);
        }
        pos += s.text.trim().length + "\n\n[pause] ".length;
    });
    anchors.push([script.length, duration]);
    return (p) => {
        const k = Math.max(1, anchors.findIndex((a) => a[0] > p));
        const [p0, t0] = anchors[k - 1];
        const [p1, t1] = anchors[k] ?? anchors.at(-1);
        return t0 + ((p - p0) / Math.max(1, p1 - p0)) * (t1 - t0);
    };
})();

const TAIL = 1.2;
let offset = 0;
const scenes = video.scenes.map((s, i) => {
    const text = s.text.trim();
    const lead = s.text.indexOf(text);
    let from = 0;
    const start = i === 0 ? 0 : Math.max(0, timeAt(offset) - 0.35);
    const items = (s.items ?? []).map((item) => {
        const pos = s.text.indexOf(item.cue, from);
        from = pos + 1;
        return { ...item, t: Math.max(start + 0.45, timeAt(offset + pos - lead) - 0.15) };
    });
    offset += text.length + "\n\n[pause] ".length;
    return { ...s, start, items };
});
// İlk karede ekran boş kalmasın.
if (scenes[0].items[0]) scenes[0].items[0].t = -1;
const total = duration + TAIL;

/* ---------- 3. Kareler ---------- */
const b64 = (file, mime) => `data:${mime};base64,${fs.readFileSync(path.join(ROOT, file)).toString("base64")}`;
const face = (family, file, weight, range) => `@font-face{font-family:${family};font-weight:${weight};src:url(${b64(`assets/og-fonts/${file}-${weight}-normal.woff`, "font/woff")});${range ? `unicode-range:${range}` : ""}}`;
const EXT = "U+0100-02FF,U+1E00-1EFF,U+20A0-20CF";
const fonts = [
    face("PF", "playfair-display-latin", 500),
    face("PF", "playfair-display-latin-ext", 500, EXT),
    ...[400, 600].flatMap((w) => [face("IN", "inter-latin", w), face("IN", "inter-latin-ext", w, EXT)]),
].join("");
const esc = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

async function icon(name) {
    const { __iconNode: nodes } = await import(pathToFileURL(path.join(ROOT, "node_modules/lucide-react/dist/esm/icons", `${name}.js`)));
    const inner = nodes.map(([tag, attrs]) => `<${tag} ${Object.entries(attrs).filter(([k]) => k !== "key").map(([k, val]) => `${k}="${val}"`).join(" ")}/>`).join("");
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
}

async function sceneHtml(s, i) {
    const dark = s.type === "kapanis" || ["liste", "karsilastirma"].includes(s.type);
    const at = (item) => `data-t="${item.t.toFixed(3)}"`;
    const note = (item) => (item.note ? `<small>${esc(item.note)}</small>` : "");
    let body = "";
    if (s.type === "tanitim") {
        body = `<div class="kisi"><h2>Av. Emre Durmuş</h2><p>Avukat ve arabulucu, Kartal / İstanbul</p></div><div class="foto"></div>`;
    } else if (s.type === "kapanis") {
        body = `<div class="son"><img src="${b64("public/brand/asil-hukuk-logo-acik.svg", "image/svg+xml")}"><h2>Yazının tamamı ve kararların künyeleri</h2><b>asilhukuk.net/blog</b><p>Bu video bilgilendirme amaçlıdır; somut durumunuzu değerlendirmez.</p></div>`;
    } else if (s.type === "simge" || s.type === "akis") {
        const cells = await Promise.all(
            s.items.map(async (item, k) => {
                const arrow = s.type === "akis" && k ? `<i class="ok" ${at(item)}></i>` : "";
                return `${arrow}<div class="hucre" ${at(item)}>${await icon(item.icon)}<span>${esc(item.title)}</span>${note(item)}</div>`;
            }),
        );
        body = `<div class="simgeler ${s.type}">${cells.join("")}</div>`;
    } else if (s.type === "liste") {
        body = `<ol>${s.items.map((item, k) => `<li ${at(item)}><em>${k + 1}</em><div><span>${esc(item.title)}</span>${note(item)}</div></li>`).join("")}</ol>`;
    } else if (s.type === "ozet") {
        const tick = await icon("check");
        body = `<ol class="ozet">${s.items.map((item) => `<li ${at(item)}><em>${tick}</em><div><span>${esc(item.title)}</span>${note(item)}</div></li>`).join("")}</ol>`;
    } else {
        body = `<div class="${s.type}">${s.items.map((item) => `<div ${at(item)}><strong>${esc(item.title)}</strong>${note(item)}</div>`).join("")}</div>`;
    }
    return `<section class="${dark ? "koyu" : "acik"}" data-start="${i ? s.start.toFixed(3) : -5}">${s.tag ? `<u>${esc(s.tag)}</u>` : ""}${s.heading ? `<h1>${esc(s.heading)}</h1>` : ""}${body}${s.source ? `<footer>${esc(s.source)}</footer>` : ""}</section>`;
}

const portrait = b64("public/images/emre-durmus.jpg", "image/jpeg");
const css = `${fonts}
*{box-sizing:border-box;margin:0;padding:0}body{width:1920px;height:1080px;overflow:hidden;background:#f8f4eb;font-family:IN;color:#13233e}
section{position:absolute;inset:0;overflow:hidden;visibility:hidden}
.acik{background:#f8f4eb}.koyu{background:#13182e;color:#fff}
#altin{position:absolute;top:0;bottom:0;width:8px;background:#bf8d3d;visibility:hidden}
u{position:absolute;top:0;right:0;background:#bf8d3d;color:#13182e;text-decoration:none;font-weight:600;font-size:30px;line-height:64px;padding:0 34px;border-radius:0 0 0 8px}
h1,h2{font-family:PF;font-weight:500;letter-spacing:-.01em}h1{position:absolute;left:112px;top:118px;right:112px;font-size:80px;line-height:1.15}
footer{position:absolute;left:112px;bottom:58px;font-size:28px;color:#5b6479}.koyu footer{color:#a9b2c6}
small{display:block;font-size:32px;line-height:1.35;font-weight:400;color:#4c566c;margin-top:8px}.koyu small{color:#c3cbdb}
.simgeler{position:absolute;left:112px;right:112px;top:330px;bottom:200px;display:flex;align-items:center;justify-content:space-around}
.hucre{width:460px;text-align:center}.hucre svg{width:210px;height:210px;color:#13233e}.hucre span{display:block;margin-top:34px;font-weight:600;font-size:42px;line-height:1.25}
.simge{top:120px}.akis{justify-content:center}.ok{flex:1;height:4px;background:#bf8d3d;position:relative;margin-bottom:110px;max-width:230px}.ok:after{content:"";position:absolute;right:0;top:-11px;width:22px;height:22px;border-top:4px solid #bf8d3d;border-right:4px solid #bf8d3d;transform:rotate(45deg)}
ol{position:absolute;left:112px;right:112px;top:300px;list-style:none}li{display:flex;align-items:center;gap:44px;min-height:150px;padding:18px 0;border-bottom:2px solid #bf8d3d88}
li em{font-family:PF;font-style:normal;font-size:76px;line-height:1;color:#d2a456;width:64px;flex:none;text-align:center}li span{font-weight:600;font-size:48px;line-height:1.2}.ozet li em{color:#805a27}.ozet svg{width:60px;height:60px;stroke-width:2;display:block}
.vurgu,.karsilastirma{position:absolute;left:112px;right:112px;top:330px;bottom:190px;display:flex;align-items:center;justify-content:space-around;gap:80px;text-align:center}
.vurgu>div,.karsilastirma>div{flex:1}.vurgu strong{display:block;font-family:PF;font-weight:500;font-size:150px;line-height:1.1;color:#805a27}.vurgu small{font-size:42px;color:#13233e;font-weight:600;margin-top:26px;padding:0 60px}
.karsilastirma>div{align-self:stretch;display:flex;flex-direction:column;border-top:6px solid #bf8d3d;padding:120px 30px 30px}.karsilastirma strong{font-family:PF;font-weight:500;font-size:72px;line-height:1.15;color:#d2a456}.karsilastirma small{font-size:40px;margin-top:28px}
.kisi{position:absolute;left:112px;top:330px}.kisi h2{font-size:96px}.kisi p{font-size:36px;margin-top:22px;color:#4c566c}
.foto{position:absolute;right:0;top:0;bottom:0;width:860px;border-left:8px solid #bf8d3d;background:url(${portrait}) 50% 20%/cover}
.son{position:absolute;left:112px;top:180px}.son img{width:760px;display:block}.son h2{font-size:72px;margin-top:90px}.son b{display:block;font-size:46px;font-weight:600;color:#d2a456;margin-top:28px}.son p{position:fixed;left:112px;bottom:130px;font-size:32px;color:#c3cbdb}
#kapak{position:absolute;inset:0;background:#f8f4eb;display:none;z-index:9}#kapak h1{left:92px;top:150px;right:auto;width:1040px;font-size:154px;line-height:.98;color:#13233e}
#kapak p{position:absolute;left:92px;bottom:160px;font-size:50px;color:#4c566c}#kapak b{position:absolute;left:92px;bottom:82px;font-size:54px;font-weight:600;color:#805a27}
#kapak .foto{width:756px;border-left-width:12px}#kapak u{left:1164px;right:auto;font-size:40px;line-height:78px;padding:0 40px 0 48px;border-radius:0 0 8px 0}`;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>${(await Promise.all(scenes.map(sceneHtml))).join("")}<div id="altin"></div>
<div id="kapak"><div class="foto"></div><u>${esc(video.cover.tag)}</u><h1>${esc(video.cover.title)}</h1><p>${esc(video.cover.line1)}</p><b>${esc(video.cover.line2)}</b></div>
<script>
const S=[...document.querySelectorAll("section")],A=document.getElementById("altin"),ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3);
function ciz(t){A.style.visibility="hidden";S.forEach((s,i)=>{const p=ease((t-+s.dataset.start)/.6),next=S[i+1],gone=next&&t>=+next.dataset.start+.6;
s.style.visibility=p>0&&!gone?"visible":"hidden";s.style.clipPath=p<1?"inset(0 0 0 "+(1-p)*100+"%)":"none";
if(p>0&&p<1){A.style.visibility="visible";A.style.left=(1-p)*1920+"px"}
s.querySelectorAll("[data-t]").forEach(e=>{const q=ease((t-+e.dataset.t)/.45);e.style.opacity=q;e.style.transform="translateY("+(1-q)*18+"px)"})})}
function kapak(){const k=document.getElementById("kapak");k.style.display="block";const h=k.querySelector("h1");let f=154;while((h.scrollHeight>640||h.scrollWidth>1040)&&f>80)h.style.fontSize=(f-=4)+"px"}
/* Uzun başlıklar tek satıra, uzun listeler ekrana sığsın. */
function sigdir(){S.forEach(s=>{const h=s.querySelector("h1");if(h){let f=80;while(h.scrollHeight>f*1.6&&f>56)h.style.fontSize=(f-=2)+"px"}
s.querySelectorAll(".vurgu strong").forEach(e=>{let f=150;while((e.scrollWidth>e.clientWidth||e.scrollHeight>f*1.6)&&f>70)e.style.fontSize=(f-=4)+"px"})})}
function tasan(){return S.flatMap((s,i)=>[...s.querySelectorAll("h1,li,.hucre,.vurgu>div,.karsilastirma>div,footer,u,.son *")].filter(e=>{const r=e.getBoundingClientRect(),f=s.querySelector("footer");return r.right>1920.5||r.left<0||r.bottom>1070||e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).display!=="inline"||(f&&e!==f&&e.matches("li,.hucre,.vurgu>div")&&r.bottom>f.getBoundingClientRect().top)}).map(e=>"sahne "+(i+1)+": "+e.textContent.slice(0,40)))}
</script>`;
fs.writeFileSync(path.join(work, "sahne.html"), html);

const chromeBin = [process.env.CHROME_PATH, "/usr/bin/google-chrome", "/usr/bin/chromium", "/opt/pw-browsers/chromium/chrome-linux/chrome"].find((p) => p && fs.existsSync(p)) ?? fail("Chrome bulunamadı; CHROME_PATH ile yolunu verin");
const chrome = spawn(chromeBin, ["--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars", "--force-color-profile=srgb", "--remote-debugging-port=0", `--user-data-dir=${path.join(work, "chrome")}`, "--window-size=1920,1080", pathToFileURL(path.join(work, "sahne.html")).href], { stdio: ["ignore", "ignore", "pipe"] });
process.on("exit", () => chrome.kill("SIGKILL"));
const port = await new Promise((resolve, reject) => {
    let log = "";
    chrome.stderr.on("data", (d) => {
        log += d;
        const m = log.match(/DevTools listening on ws:\/\/[^:]+:(\d+)/);
        if (m) resolve(m[1]);
    });
    setTimeout(() => reject(new Error(`Chrome açılmadı: ${log.slice(-300)}`)), 30000).unref();
});
// Yerel bağlantı; vekilden geçmesin.
const targets = JSON.parse(run("curl", ["-s", "--noproxy", "*", "--retry", "5", "--retry-connrefused", `http://127.0.0.1:${port}/json`]).stdout);
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
await new Promise((resolve, reject) => ((ws.onopen = resolve), (ws.onerror = () => reject(new Error("Chrome bağlantısı kurulamadı")))));
let seq = 0;
const waiting = new Map();
ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (waiting.has(d.id)) waiting.get(d.id)(d), waiting.delete(d.id);
};
const cdp = (method, params = {}) => new Promise((resolve, reject) => (waiting.set(++seq, (d) => (d.error ? reject(new Error(d.error.message)) : resolve(d.result))), ws.send(JSON.stringify({ id: seq, method, params }))));
const js = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) fail(`çizim hatası: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
};
await cdp("Emulation.setDeviceMetricsOverride", { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await js(`new Promise(r=>document.readyState==="complete"?r():addEventListener("load",r)).then(()=>Promise.all([...document.fonts].map(f=>f.load()))).then(()=>{sigdir();return 1})`);
const overflow = await js("tasan()");
if (overflow.length) fail(`ekrana sığmayan metin var, kısaltın:\n  ${overflow.join("\n  ")}`);
const shot = async (file) => fs.writeFileSync(file, Buffer.from((await cdp("Page.captureScreenshot", { format: "jpeg", quality: 94 })).data, "base64"));

// Yalnızca hareketli anların kareleri çizilir; duran kareler süreyle uzatılır.
const windows = scenes.flatMap((s) => [[s.start, 0.6], ...s.items.map((x) => [x.t, 0.45])]);
const frames = [];
for (let f = 0; f <= Math.floor(total * FPS); f++) {
    const t = f / FPS;
    if (f === 0 || windows.some(([a, d]) => t >= a && t <= a + d + 1 / FPS)) frames.push(f);
}
const list = [];
for (const [i, f] of frames.entries()) {
    await js(`ciz(${f / FPS})`);
    const file = path.join(work, `k${i}.jpg`);
    await shot(file);
    list.push(`file '${file}'\nduration ${((frames[i + 1] ?? Math.floor(total * FPS)) - f) / FPS || 1 / FPS}`);
}
list.push(`file '${path.join(work, `k${frames.length - 1}.jpg`)}'`);
fs.writeFileSync(path.join(work, "liste.txt"), list.join("\n"));
await js("kapak()");
await shot(path.join(work, "kapak.jpg"));
chrome.kill("SIGKILL");
console.log(`✓ ${frames.length} kare çizildi`);

/* ---------- 4. MP4 ve yükleme dosyaları ---------- */
const mp4 = path.join(work, "video.mp4");
for (const [crf, rate] of [[19, "128k"], [23, "96k"], [27, "80k"]]) {
    run("ffmpeg", ["-y", "-f", "concat", "-safe", "0", "-i", path.join(work, "liste.txt"), "-i", audio, "-vf", `fps=${FPS},scale=in_range=pc:out_range=tv,format=yuv420p`, "-c:v", "libx264", "-preset", "medium", "-tune", "animation", "-crf", String(crf), "-g", "250", "-color_range", "tv", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-af", "loudnorm=I=-15:TP=-1.5:LRA=11,aresample=44100,apad", "-t", total.toFixed(2), "-c:a", "aac", "-b:a", rate, "-movflags", "+faststart", mp4]);
    if (fs.statSync(mp4).size <= BUDGET.videoEnCokBayt) break;
}
const size = fs.statSync(mp4).size;
if (size > BUDGET.videoEnCokBayt) fail(`video ${size} bayt; Make'in 5 MB dosya sınırını aşıyor`);

const clock = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const chapters = [];
scenes.forEach((s) => {
    // YouTube bölümleri 0:00'dan başlar, her biri en az 10 saniye sürer.
    if (s.chapter && (!chapters.length || (s.start - chapters.at(-1).start >= 10.5 && total - s.start >= 10.5))) chapters.push({ start: chapters.length ? s.start + 0.35 : 0, title: s.chapter });
});
const post = article.post;
const cite = (d) => `${d.court}, ${d.date}, ${d.basvuruNo ? `B. No: ${d.basvuruNo}` : `${d.esas} E., ${d.karar} K.`}`;
const description = [
    video.intro.trim(),
    `Yazının tamamı: https://asilhukuk.net/blog/${post.id}`,
    chapters.length >= 3 && `Bölümler\n${chapters.map((c) => `${clock(c.start)} ${c.title}`).join("\n")}`,
    post.decisions?.length && `Videoda ve yazıda anılan kararlar\n${post.decisions.map(cite).join("\n")}`,
    `Mevzuat: ${video.mevzuat.trim()}`,
    "Bu video bilgilendirme amaçlıdır ve somut durumunuzu değerlendirmez.",
].filter(Boolean).join("\n\n").replace(/[<>]/g, "");
if (Buffer.byteLength(description) > 4900) fail("YouTube açıklaması çok uzun; intro alanını kısaltın");

const OUT = draft ? path.join(os.tmpdir(), "video-taslak") : PUBLIC_DIR;
fs.mkdirSync(OUT, { recursive: true });
const base = path.join(OUT, video.articleId);
fs.copyFileSync(mp4, `${base}.mp4`);
run("ffmpeg", ["-y", "-i", path.join(work, "kapak.jpg"), "-vf", "scale=1280:720:flags=lanczos", "-q:v", "2", `${base}.jpg`]);
const url = `https://asilhukuk.net/video/${video.articleId}`;
fs.writeFileSync(`${base}.json`, `${JSON.stringify({ title: video.title, description, tags: video.tags.join(","), privacy: CONFIG.gizlilik, videoUrl: `${url}.mp4`, thumbUrl: `${url}.jpg`, fileName: `${video.articleId}.mp4`, durationSec: Math.round(total) }, null, 4)}\n`);

if (!draft) {
    // Depo ve Vercel şişmesin: YouTube'a yüklenmiş eski MP4'ler siteden silinir, kapak ve bilgi dosyaları kalır.
    const old = fs.readdirSync(path.join(ROOT, "content", "video")).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().slice(BUDGET.sitedeTutulanVideo);
    for (const f of old) fs.rmSync(path.join(PUBLIC_DIR, `${JSON.parse(fs.readFileSync(path.join(ROOT, "content", "video", f), "utf8")).articleId}.mp4`), { force: true });
}
fs.rmSync(work, { recursive: true, force: true });
console.log(`✓ ${path.relative(ROOT, base)}.mp4 · ${clock(total)} · ${(size / 1048576).toFixed(2)} MB`);
if (chapters.length < 3) console.warn("! 3'ten az bölüm kaldı; açıklamaya bölüm listesi eklenmedi");
process.exit(0);
