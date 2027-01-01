#!/usr/bin/env node
/**
 * Derlenen sayfaların (`public/_statik/`) SEO denetimi. Önce `npm run build`.
 * Kullanım: npm run seo:dogrula
 *
 * Hata  : arama görünürlüğünü bozan sorun (kırık iç bağlantı, eksik başlık, geçersiz şema…) → çıkış kodu 1
 * Uyarı : iyileştirme önerisi (uzun başlık, atlanan başlık düzeyi…)
 *
 * Kontrol listesi ve elle yapılacak işler: docs/seo.md
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PUBLIC = path.join(ROOT, "public");
const STATIK = path.join(PUBLIC, "_statik");
const APP = path.join(ROOT, ".next", "server", "app");
const SITE = "https://asilhukuk.net";
/** Derlemede üretilmeyen ya da bu klasöre kopyalanmayan, ama var olan adresler. */
const OTHER_ROUTES = new Set(["/randevu/yonetim", "/blog/rss.xml", "/sitemap.xml", "/robots.txt", "/manifest.webmanifest", "/llms.txt"]);
/** Arama sonuçlarında bilerek gösterilmeyen sayfalar. */
const NOINDEX_OK = new Set(["/randevu/sorgula", "/randevu/yonetim"]);
const TITLE_MAX = 66; // "<başlık> | Asil Hukuk"
const DESC_MIN = 70;
const DESC_MAX = 160;

if (!fs.existsSync(STATIK)) {
    console.error("public/_statik bulunamadı; önce `npm run build` çalıştırın.");
    process.exit(1);
}

const errors = [];
const warnings = [];
const fail = (route, message) => errors.push(`${route}: ${message}`);
const warn = (route, message) => warnings.push(`${route}: ${message}`);

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (text) =>
    text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (whole, code) => {
        if (/^#x/i.test(code)) return String.fromCodePoint(parseInt(code.slice(2), 16));
        if (code[0] === "#") return String.fromCodePoint(Number(code.slice(1)));
        return ENTITIES[code] ?? whole;
    });
const textOf = (html) => decode(html.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const attr = (tag, name) => {
    const match = tag.match(new RegExp(`\\s${name}="([^"]*)"`, "i"));
    return match ? decode(match[1]) : undefined;
};

// ——— Sayfaları oku ———
const pages = new Map();
for (const file of fs.readdirSync(STATIK, { recursive: true }).map(String).filter((f) => f.endsWith(".html"))) {
    const name = file.split(path.sep).join("/").replace(/\.html$/, "");
    pages.set(name === "index" ? "/" : `/${name}`, { html: fs.readFileSync(path.join(STATIK, file), "utf8") });
}

const sitemapFile = path.join(APP, "sitemap.xml.body");
const sitemap = new Set(
    [...fs.readFileSync(sitemapFile, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
);

const inbound = new Map([...pages.keys()].map((route) => [route, 0]));
const titles = new Map();
const descriptions = new Map();

/** Şema düğümlerinde zengin sonuçların gerektirdiği alanlar. */
const REQUIRED = {
    BlogPosting: ["headline", "image", "datePublished", "dateModified", "author", "publisher"],
    ScholarlyArticle: ["headline", "image", "datePublished", "dateModified", "author", "publisher"],
    BreadcrumbList: ["itemListElement"],
    FAQPage: ["mainEntity"],
    LegalService: ["name", "address", "telephone", "url", "image"],
    Person: ["name"],
    VideoObject: ["name", "thumbnailUrl", "uploadDate"],
    Service: ["name"],
};
function checkSchema(route, node) {
    if (Array.isArray(node)) return node.forEach((item) => checkSchema(route, item));
    if (!node || typeof node !== "object") return;
    for (const type of [node["@type"]].flat().filter(Boolean)) {
        for (const key of REQUIRED[type] ?? []) {
            const value = node[key];
            if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) fail(route, `şema ${type}.${key} eksik`);
        }
    }
    Object.values(node).forEach((value) => checkSchema(route, value));
}

/** Site içi adresi denetler; kırıksa nedeni döner. */
function brokenLink(href, from) {
    const url = new URL(href, `${SITE}${from}`);
    if (url.origin !== SITE) return null;
    const target = decodeURIComponent(url.pathname);
    if (pages.has(target)) {
        if (target !== from) inbound.set(target, inbound.get(target) + 1);
        const id = decodeURIComponent(url.hash.slice(1));
        return id && !pages.get(target).html.includes(` id="${id}"`) ? `bölüm bulunamadı: ${href}` : null;
    }
    if (OTHER_ROUTES.has(target)) return null;
    if (/\.\w+$/.test(target) && fs.existsSync(path.join(PUBLIC, target))) return null;
    return `kırık iç bağlantı: ${href}`;
}

// ——— Denetle ———
for (const [route, { html }] of pages) {
    const head = html.slice(0, html.indexOf("</head>"));
    const metas = [...head.matchAll(/<meta [^>]*>/g)].map((m) => m[0]);
    const meta = (key) => metas.filter((tag) => attr(tag, "name") === key || attr(tag, "property") === key).map((tag) => attr(tag, "content"));

    const title = textOf(head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
    if (!title) fail(route, "<title> yok");
    if (title.length > TITLE_MAX) warn(route, `başlık ${title.length} karakter (en çok ${TITLE_MAX}): ${title}`);
    titles.set(title, [...(titles.get(title) ?? []), route]);

    const [description] = meta("description");
    if (!description) fail(route, "meta description yok");
    else {
        if (description.length > DESC_MAX || description.length < DESC_MIN) warn(route, `açıklama ${description.length} karakter (${DESC_MIN}–${DESC_MAX})`);
        descriptions.set(description, [...(descriptions.get(description) ?? []), route]);
    }

    const robots = meta("robots").join(",");
    const noindex = /noindex/.test(robots);
    if (noindex && !NOINDEX_OK.has(route)) fail(route, "noindex etiketi var");
    if (/nosnippet|max-snippet:(?!-1)\d/.test([robots, ...meta("googlebot")].join(","))) fail(route, "özet kısıtlaması (nosnippet/max-snippet) var");
    if (/data-nosnippet/.test(html)) warn(route, "data-nosnippet kullanılmış");

    const canonical = attr(head.match(/<link [^>]*rel="canonical"[^>]*>/)?.[0] ?? "", "href");
    if (!noindex) {
        if (canonical?.replace(/\/$/, "") !== `${SITE}${route}`.replace(/\/$/, "")) fail(route, `canonical hatalı: ${canonical ?? "yok"}`);
        if (!sitemap.has(route)) fail(route, "site haritasında yok");
        for (const key of ["og:title", "og:description", "og:url", "og:image", "twitter:card", "twitter:image"]) if (!meta(key)[0]) fail(route, `${key} yok`);
        for (const image of meta("og:image")) {
            const file = new URL(image).pathname;
            if (!fs.existsSync(path.join(PUBLIC, file))) fail(route, `paylaşım görseli dosyası yok: ${file}`);
        }
    } else if (sitemap.has(route)) fail(route, "noindex olduğu hâlde site haritasında");

    const body = html.slice(html.indexOf("</head>")).replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>/g, "");

    // Başlık hiyerarşisi
    const headings = [...body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => ({ level: Number(m[1]), text: textOf(m[2]) }));
    const h1 = headings.filter((h) => h.level === 1);
    if (h1.length !== 1) fail(route, `${h1.length} adet H1 var (1 olmalı)`);
    headings.forEach((h, i) => {
        if (!h.text) warn(route, `boş H${h.level}`);
        if (i > 0 && h.level > headings[i - 1].level + 1) warn(route, `başlık düzeyi atlanmış: H${headings[i - 1].level} → H${h.level} "${h.text}"`);
    });

    // Görseller
    for (const [tag] of body.matchAll(/<img [^>]*>/g)) {
        const src = attr(tag, "src") ?? "";
        if (!/\salt(=|\s|>)/.test(tag)) fail(route, `alt metni yok: ${src}`);
        if (src.startsWith("/") && !fs.existsSync(path.join(PUBLIC, src.split("?")[0]))) fail(route, `görsel dosyası yok: ${src}`);
        if (/\.(jpe?g|png)(\?|$)/i.test(src)) warn(route, `WebP/AVIF olmayan görsel: ${src}`);
    }

    // Bağlantılar
    for (const [whole, inner] of body.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)) {
        const tag = whole.slice(0, whole.indexOf(">") + 1);
        const href = attr(tag, "href");
        if (!href) { fail(route, `href'siz bağlantı: ${textOf(inner)}`); continue; }
        if (/^(mailto|tel):/.test(href)) continue;
        const problem = brokenLink(href, route);
        if (problem) fail(route, problem);
        if (/^http:\/\//.test(href)) warn(route, `https olmayan bağlantı: ${href}`);
        const label = attr(tag, "aria-label") ?? (textOf(inner) || attr(inner, "alt"));
        if (!label) fail(route, `metni olmayan bağlantı: ${href}`);
        else if (/^(buraya )?(tıkla(yın)?|buradan|burada|devamı|detay|link)$/i.test(label)) warn(route, `açıklayıcı olmayan bağlantı metni: "${label}" → ${href}`);
    }

    // Yapılandırılmış veri
    const schemas = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
    if (!schemas.length) fail(route, "JSON-LD yok");
    for (const [, json] of schemas) {
        try {
            checkSchema(route, JSON.parse(json));
        } catch (error) {
            fail(route, `JSON-LD okunamadı: ${error.message}`);
        }
    }
    if (route !== "/" && !noindex && !schemas.some(([, json]) => json.includes('"BreadcrumbList"'))) fail(route, "BreadcrumbList şeması yok");
}

for (const [title, routes] of titles) if (routes.length > 1) fail(routes.join(" + "), `aynı başlık: ${title}`);
for (const [description, routes] of descriptions) if (routes.length > 1) fail(routes.join(" + "), `aynı açıklama: ${description}`);
for (const route of sitemap) if (!pages.has(route)) fail(route, "site haritasında ama sayfası yok");
for (const [route, count] of inbound) if (count === 0 && !NOINDEX_OK.has(route)) warn(route, "hiçbir sayfadan bağlantı almıyor (yetim sayfa)");

if (warnings.length) console.warn(`Uyarılar (${warnings.length}):\n${warnings.map((w) => `  • ${w}`).join("\n")}\n`);
if (errors.length) console.error(`Hatalar (${errors.length}):\n${errors.map((e) => `  ✗ ${e}`).join("\n")}\n`);
console.log(`${pages.size} sayfa denetlendi: ${errors.length} hata, ${warnings.length} uyarı.`);
process.exit(errors.length ? 1 : 0);
