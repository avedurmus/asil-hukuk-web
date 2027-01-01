/**
 * HTML'i ISR önbelleği yerine düz dosyadan sunulan sayfalar. next.config.js
 * (yönlendirme) ve scripts/statik-html.mjs (kopyalama) aynı listeyi kullanır.
 * Yalnızca tamamen statik sayfalar yazılır; `/randevu/yonetim` gibi istek anında
 * üretilen sayfalar buraya eklenmez. `:slug([^.]+)` kısıtı /blog/rss.xml gibi
 * dosya adreslerini dışarıda bırakır.
 */
const STATIC_PAGES = [
    "/",
    "/ai-hukuk",
    "/blog",
    // `[^.]+` eğik çizgiyi de kapsar; konu sayfaları bu yüzden yazılardan önce gelir.
    "/blog/kategori/:slug([^.]+)",
    "/blog/:slug([^.]+)",
    "/calisma-alanlarimiz",
    "/calisma-alanlarimiz/:slug([^.]+)",
    "/hakkimizda",
    "/iletisim",
    "/kentsel-donusum-rehberi",
    "/kvkk",
    "/randevu",
    "/randevu/sorgula",
    "/sss",
];

module.exports = { STATIC_PAGES };
