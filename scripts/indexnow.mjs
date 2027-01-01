#!/usr/bin/env node
/**
 * Yeni ve güncellenen sayfaları IndexNow ile Bing, Yandex ve diğer katılımcı arama
 * motorlarına bildirir (Google IndexNow kullanmaz; site haritasını okur).
 *
 * Canlı sitenin site haritasını okur ve son GUN gün içinde değişen adresleri gönderir.
 * Her canlı yayından sonra .github/workflows/indexnow.yml çalıştırır.
 *   node scripts/indexnow.mjs            son 2 günde değişenler
 *   node scripts/indexnow.mjs --tumu     tüm adresler (ilk kurulumda bir kez)
 *
 * Anahtar gizli değildir: sahipliği göstermek için `public/<anahtar>.txt` olarak yayımlanır.
 */
const KEY = "79e8c7329ef70b8495b1a8542809110b";
const HOST = "asilhukuk.net";
const GUN = 2;

const sitemap = await fetch(`https://${HOST}/sitemap.xml`);
if (!sitemap.ok) throw new Error(`site haritası okunamadı: ${sitemap.status}`);
const since = process.argv.includes("--tumu") ? 0 : Date.now() - GUN * 86400000;
const urlList = [...(await sitemap.text()).matchAll(/<url>([\s\S]*?)<\/url>/g)]
    .map(([, block]) => ({ loc: block.match(/<loc>(.*?)<\/loc>/)[1], mod: block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] }))
    .filter(({ mod }) => since === 0 || (mod && Date.parse(mod) >= since))
    .map(({ loc }) => loc);

if (urlList.length === 0) {
    console.log("[indexnow] bildirilecek yeni adres yok");
} else {
    const res = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList }),
    });
    if (!res.ok) throw new Error(`IndexNow ${res.status}: ${await res.text()}`);
    console.log(`[indexnow] ${urlList.length} adres bildirildi (${res.status})`);
}
