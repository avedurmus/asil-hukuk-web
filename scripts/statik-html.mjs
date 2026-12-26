#!/usr/bin/env node
/**
 * Derlemede üretilen sayfa HTML'lerini `public/_statik/` altına kopyalar.
 * `npm run build` içinde, next build'den hemen sonra çalışır.
 *
 * Neden: Vercel, App Router sayfalarını tamamen statik olsalar bile ISR
 * önbelleğinden sunar. Her yayın önbelleği sıfırladığı için botlar her gün tüm
 * yazıları yeniden, her bölgede ayrı ayrı okutur ve ISR Reads kotası dolar.
 * `public/` dosyaları ise ISR kullanmadan CDN'den sunulur. next.config.js'teki
 * `beforeFiles` kuralları, sayfa isteklerini bu kopyalara yönlendirir; site içi
 * geçişlerde kullanılan RSC istekleri eskisi gibi Next.js'ten gelir.
 *
 * Bkz. docs/vercel-kullanimi.md
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const ROOT = process.cwd();
const APP = path.join(ROOT, ".next", "server", "app");
const OUT = path.join(ROOT, "public", "_statik");
const { STATIC_PAGES } = createRequire(import.meta.url)("../lib/static-pages.js");

const { routes } = JSON.parse(fs.readFileSync(path.join(ROOT, ".next", "prerender-manifest.json"), "utf8"));
const matches = (route) =>
    STATIC_PAGES.some((source) => new RegExp(`^${source.replace(/:\w+\([^)]*\)/g, "[^/.]+")}$`).test(route));

fs.rmSync(OUT, { recursive: true, force: true });
let count = 0;
let bytes = 0;
const copied = new Set();
for (const route of Object.keys(routes).filter(matches)) {
    const name = route === "/" ? "index" : route.slice(1);
    const from = path.join(APP, `${name}.html`);
    const to = path.join(OUT, `${name}.html`);
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    copied.add(route);
    count++;
    bytes += fs.statSync(to).size;
}

// Yönlendirilen ama kopyası olmayan bir sayfa canlıda 404 verir; böyle bir derleme yayımlanmamalı.
const missing = STATIC_PAGES.filter((source) => !source.includes(":") && !copied.has(source));
if (missing.length > 0 || count === 0) {
    console.error(`[statik-html] Statik HTML'i bulunamayan sayfalar: ${missing.join(", ") || "hepsi"}`);
    process.exit(1);
}
console.log(`[statik-html] ${count} sayfa kopyalandı (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
