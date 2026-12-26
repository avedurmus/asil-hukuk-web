#!/usr/bin/env node
/**
 * content/video/<YYYY-MM-DD>.json dosyasını seslendirmeden önce denetler ve kota durumunu yazar.
 * Kullanım: npm run video:dogrula -- 2026-12-27
 * Kurallar docs/video.md ile uyumludur; hata varsa çıkış kodu 1'dir.
 */
import fs from "node:fs";
import path from "node:path";
import { ROOT, CONFIG, budget, fullScript, readArticle, readVideo, today } from "./video-ortak.mjs";

const date = process.argv.slice(2).find((a) => /^\d{4}-\d{2}-\d{2}$/.test(a)) ?? today();
const v = readVideo(date);
const errors = [];
const warnings = [];
const need = (ok, message) => ok || errors.push(message);
const str = (s) => typeof s === "string" && s.trim().length > 0;
const short = (s, max, name) => need(str(s) && s.length <= max, `${name} dolu ve en fazla ${max} karakter olmalı`);

const TYPES = { simge: [1, 3], liste: [1, 4], akis: [2, 3], vurgu: [1, 2], karsilastirma: [2, 2], ozet: [2, 4], tanitim: [0, 0], kapanis: [0, 0] };
const FORBIDDEN = [/yarg[ıi] ?pro/i, /yarg[ıi] ?mcp/i, /en iyi avukat/i, /kesin(likle)? kazan/i, /garanti(li|siyle)? (kazan|sonuç)/i, /%\s?100 başarı/i, /(bizi|büromuzu|beni) (hemen )?ara(yın|yabilirsiniz)/i, /randevu al/i, /ücretsiz (danışma|görüşme)/i];

need(v.dateISO === date, "dateISO dosya adıyla aynı olmalı");
const article = readArticle(v);
need(article, `articleId bugünün makalesi değil: ${v.articleId}`);
short(v.title, 100, "title");
short(v.intro, 700, "intro");
short(v.mevzuat, 400, "mevzuat");
need(Array.isArray(v.tags) && v.tags.length >= 3 && v.tags.length <= 10 && v.tags.every((t) => str(t) && !t.includes(",")), "3–10 etiket (virgülsüz) olmalı");
short(v.cover?.title, 48, "cover.title");
short(v.cover?.tag, 22, "cover.tag");
short(v.cover?.line1, 38, "cover.line1");
short(v.cover?.line2, 34, "cover.line2");
need(!/[<>]/.test(`${v.title}${v.intro}${v.mevzuat}`), "title, intro ve mevzuat içinde < veya > olamaz (YouTube reddeder)");

need(Array.isArray(v.scenes) && v.scenes.length >= 6 && v.scenes.length <= 11, "6–11 sahne olmalı");
(v.scenes ?? []).forEach((s, i) => {
    const at = `scenes[${i}]`;
    if (!TYPES[s.type]) return errors.push(`${at}.type şunlardan biri olmalı: ${Object.keys(TYPES).join(", ")}`);
    need(str(s.text), `${at}.text eksik`);
    if (/\d/.test(s.text ?? "")) errors.push(`${at}.text rakam içeriyor; sayıları yazıyla yaz`);
    if (/[<>*#_|()[\]]/.test(s.text ?? "")) errors.push(`${at}.text içinde işaret veya parantez olamaz`);
    if (/(^|\s)(m|E|K|vb|vs|TBK|TMK|TCK|HMK|CMK|TTK|İİK|AYM|HGK)(\.|\s)/.test(s.text ?? "")) errors.push(`${at}.text kısaltma içeriyor; açık yaz`);
    if (s.chapter !== undefined) short(s.chapter, 60, `${at}.chapter`);
    if (s.source !== undefined) short(s.source, 95, `${at}.source`);
    const items = s.items ?? [];
    const [min, max] = TYPES[s.type];
    need(items.length >= min && items.length <= max, `${at} (${s.type}) ${min}–${max} öğe içermeli`);
    if (!["tanitim", "kapanis"].includes(s.type)) {
        short(s.tag, 30, `${at}.tag`);
        if (s.type !== "simge") short(s.heading, 48, `${at}.heading`);
    }
    let from = 0;
    items.forEach((item, k) => {
        const name = `${at}.items[${k}]`;
        short(item.title, s.type === "vurgu" ? 22 : s.type === "simge" || s.type === "akis" ? 28 : s.type === "karsilastirma" ? 30 : 52, `${name}.title`);
        if (item.note !== undefined) short(item.note, 85, `${name}.note`);
        const pos = str(item.cue) ? (s.text ?? "").indexOf(item.cue, from) : -1;
        if (pos < 0) errors.push(`${name}.cue sahnenin metninde sırasıyla geçmeli: "${item.cue ?? ""}"`);
        else from = pos + 1;
        if (["simge", "akis"].includes(s.type)) {
            const ok = /^[a-z0-9-]+$/.test(item.icon ?? "") && fs.existsSync(path.join(ROOT, "node_modules/lucide-react/dist/esm/icons", `${item.icon}.js`));
            need(ok, `${name}.icon lucide simgesi değil: ${item.icon}`);
        }
    });
});
if (Array.isArray(v.scenes) && v.scenes.length) {
    need(v.scenes[0].type === "simge", "ilk sahne \"simge\" (soru) olmalı");
    need(v.scenes[1]?.type === "tanitim", "ikinci sahne \"tanitim\" olmalı");
    need(v.scenes.at(-2)?.type === "ozet", "sondan bir önceki sahne \"ozet\" olmalı");
    need(v.scenes.at(-1).type === "kapanis", "son sahne \"kapanis\" olmalı");
    need(/bilgilendirme amaçlıdır/i.test(v.scenes.at(-1).text ?? ""), "kapanışta \"bilgilendirme amaçlıdır\" uyarısı olmalı");
}
for (const re of FORBIDDEN) if (re.test(JSON.stringify(v))) errors.push(`yasaklı ifade: ${re}`);

if (!errors.length) {
    const n = fullScript(v).length;
    const { videoKarakterEnAz: min, videoKarakterEnCok: max } = CONFIG.butce;
    need(n >= min && n <= max, `seslendirme metni ${min}–${max} karakter olmalı (${n})`);
    if (n > 2450) warnings.push(`metin uzun (${n}); ideal 2.000–2.400`);
    const b = budget(date);
    console.log(`Metin ${n} karakter (~${Math.round(n / 14.6)} sn). Kota döngüsü ${b.start}: ${b.used}/${b.limit} karakter kullanıldı, ${b.left} kaldı.`);
}
warnings.forEach((w) => console.warn(`! ${w}`));
errors.forEach((e) => console.error(`✗ ${e}`));
if (errors.length) process.exit(1);
console.log(`✓ content/video/${date}.json`);
