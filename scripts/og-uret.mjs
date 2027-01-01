#!/usr/bin/env node
/**
 * Paylaşım kartlarını (Open Graph / X, 1200×630 JPEG) üretir:
 *   public/og/blog/<yazı-id>.jpg   her yazı için başlık + konu görseli
 *   public/og/video/<yazı-id>.webp video kapaklarının ekranda gösterilen küçük kopyası
 *   public/og-image-1200x630.jpg   varsayılan kart (yalnızca --varsayilan ile)
 *
 * `npm run build` içinde, next build'den önce çalışır. Kartlar bilerek bir sayfa
 * rotası değil düz dosyadır: Vercel, App Router'ın derlemede ürettiği her çıktıyı
 * ISR önbelleğinden sunar ve kart başına ~18 okuma birimi sayar; `public/`
 * dosyaları ISR kullanmaz. İçeriği değişmeyen kartlar `.next/cache/og` altından
 * yeniden kullanılır (Vercel bu klasörü derlemeler arasında saklar).
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import sharp from "sharp";
import ts from "typescript";
import og from "next/og.js";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "public", "og", "blog");
const CACHE = path.join(ROOT, ".next", "cache", "og");
const NAVY = "#0a1529";
const GOLD = "#d2a456";

/** Yazı listesi sitedekiyle aynı koddan (lib/posts.ts) okunsun diye küçük bir TypeScript yükleyici. */
const nodeRequire = createRequire(import.meta.url);
const modules = new Map();
function loadTs(file) {
    if (modules.has(file)) return modules.get(file).exports;
    const module = { exports: {} };
    modules.set(file, module);
    const { outputText } = ts.transpileModule(fs.readFileSync(file, "utf8"), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    const require = (id) => {
        if (id.startsWith("@/")) return loadTs(path.join(ROOT, `${id.slice(2)}.ts`));
        if (id.startsWith(".")) return loadTs(path.resolve(path.dirname(file), `${id}.ts`));
        return nodeRequire(id);
    };
    new Function("module", "exports", "require", outputText)(module, module.exports, require);
    return module.exports;
}

const font = (name, file, weight) => ({
    name,
    weight,
    style: "normal",
    data: fs.readFileSync(path.join(ROOT, "assets", "og-fonts", `${file}-${weight}-normal.woff`)),
});
// ğ, ş, İ latin-ext dosyalarında. satori aynı adlı iki dosyayı birleştirmediği için
// ayrı adla yüklenir ve fontFamily listesinde yedek olarak verilir.
const fonts = [
    font("Playfair", "playfair-display-latin", 500),
    font("PlayfairExt", "playfair-display-latin-ext", 500),
    font("Inter", "inter-latin", 400),
    font("InterExt", "inter-latin-ext", 400),
    font("Inter", "inter-latin", 600),
    font("InterExt", "inter-latin-ext", 600),
];

const el = (style, children) => ({ type: "div", props: { style: { display: "flex", ...style }, children } });
const logo = `data:image/svg+xml;base64,${fs.readFileSync(path.join(ROOT, "public/brand/asil-hukuk-logo-acik.svg")).toString("base64")}`;
const logoImage = (width) => ({ type: "img", props: { src: logo, width, height: Math.round((width * 128) / 649) } });

/** Uzun başlıklarda yazı boyutunu küçültür ki kart taşmasın. */
const titleSize = (t) => (t.length > 110 ? 42 : t.length > 80 ? 48 : t.length > 55 ? 56 : 64);

const frame = (children) =>
    el(
        {
            width: "100%",
            height: "100%",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "58px 64px",
            fontFamily: "Inter, InterExt",
            color: "#ffffff",
            backgroundImage:
                "linear-gradient(0deg, rgba(10,21,41,0.92) 0%, rgba(10,21,41,0.8) 18%, rgba(10,21,41,0) 34%), " +
                "linear-gradient(90deg, rgba(10,21,41,0.97) 0%, rgba(10,21,41,0.88) 48%, rgba(10,21,41,0.12) 100%)",
        },
        children,
    );

const footerStyle = { alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(210,164,86,0.55)", paddingTop: 26 };

const postCard = (post) =>
    frame([
        el({ alignItems: "center", gap: 18 }, [
            el({ width: 56, height: 2, backgroundColor: GOLD }),
            // Türkçe büyük harf (i → İ) için CSS dönüşümü yerine yerel ayarlı dönüşüm kullanılır.
            el(
                { fontSize: 23, fontWeight: 600, letterSpacing: 3, color: GOLD },
                (post.kind === "ictihat" ? "İçtihat Notu" : post.category).toLocaleUpperCase("tr-TR"),
            ),
        ]),
        el({ fontFamily: "Playfair, PlayfairExt", fontWeight: 500, fontSize: titleSize(post.title), lineHeight: 1.16, maxWidth: 800 }, post.title),
        el(footerStyle, [logoImage(300), el({ fontSize: 24, fontWeight: 600, color: GOLD }, "asilhukuk.net")]),
    ]);

const defaultCard = frame([
    logoImage(440),
    el({ flexDirection: "column" }, [
        el({ fontFamily: "Playfair, PlayfairExt", fontWeight: 500, fontSize: 66, lineHeight: 1.12, maxWidth: 700 }, "Kartal’da avukat ve arabulucu"),
        el({ marginTop: 22, fontSize: 27, lineHeight: 1.5, color: "#c3d0e4", maxWidth: 640 }, "Aile, ceza, iş, gayrimenkul, miras, ticaret ve icra hukuku"),
    ]),
    el({ ...footerStyle, fontSize: 25 }, [
        el({}, "Av. Emre Durmuş · Kartal, İstanbul"),
        el({ fontWeight: 600, color: GOLD }, "asilhukuk.net"),
    ]),
]);

const coverFile = (cover) => path.join(ROOT, "public", "images", "konu", `${cover}-1280.webp`);

const backgrounds = new Map();
/** Konu görselinin kart boyutuna kırpılmış hâli (aynı görsel birçok kartta kullanılır). */
function background(cover) {
    if (!backgrounds.has(cover)) {
        backgrounds.set(
            cover,
            sharp(coverFile(cover))
                .resize(1200, 630, { fit: "cover", position: "right" })
                .flatten({ background: NAVY })
                .png({ compressionLevel: 1 })
                .toBuffer(),
        );
    }
    return backgrounds.get(cover);
}

async function render(card, cover) {
    const overlay = Buffer.from(await new og.ImageResponse(card, { width: 1200, height: 630, fonts }).arrayBuffer());
    return sharp(await background(cover)).composite([{ input: overlay }]).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
}

if (process.argv.includes("--varsayilan")) {
    fs.writeFileSync(path.join(ROOT, "public", "og-image-1200x630.jpg"), await render(defaultCard, "anayasa-1"));
    console.log("[og] varsayılan kart üretildi");
}

const posts = loadTs(path.join(ROOT, "lib", "posts.ts")).getAllPosts();
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });

const sha1 = (data) => createHash("sha1").update(data).digest("hex");
// Kart tasarımı bu dosyada; dosya değişince önbellekteki kartlar da yenilenir.
const design = sha1(fs.readFileSync(new URL(import.meta.url)));

const used = new Set();
let fresh = 0;
const queue = [...posts];
await Promise.all(
    Array.from({ length: 4 }, async () => {
        for (let post = queue.shift(); post; post = queue.shift()) {
            const name = `${sha1([design, sha1(fs.readFileSync(coverFile(post.cover))), post.title, post.category, post.kind ?? ""].join("|"))}.jpg`;
            const cached = path.join(CACHE, name);
            used.add(name);
            if (!fs.existsSync(cached)) {
                fs.writeFileSync(cached, await render(postCard(post), post.cover));
                fresh++;
            }
            fs.copyFileSync(cached, path.join(OUT, `${post.id}.jpg`));
        }
    }),
);
for (const file of fs.readdirSync(CACHE)) if (!used.has(file)) fs.rmSync(path.join(CACHE, file));
console.log(`[og] ${posts.length} paylaşım kartı hazır (${fresh} yeni üretildi)`);

// Video kapakları: YouTube ve yapılandırılmış veri 1280×720 JPEG'i kullanır, sayfalar bu hafif kopyayı.
const VIDEO = path.join(ROOT, "public", "video");
const VIDEO_OUT = path.join(ROOT, "public", "og", "video");
fs.rmSync(VIDEO_OUT, { recursive: true, force: true });
fs.mkdirSync(VIDEO_OUT, { recursive: true });
const posters = fs.readdirSync(VIDEO).filter((file) => file.endsWith(".jpg"));
await Promise.all(
    posters.map((file) =>
        sharp(path.join(VIDEO, file)).resize({ width: 960 }).webp({ quality: 78 }).toFile(path.join(VIDEO_OUT, file.replace(/\.jpg$/, ".webp"))),
    ),
);
console.log(`[og] ${posters.length} video kapağı küçültüldü`);
