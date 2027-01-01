/**
 * Site daha önce Wix üzerindeydi; arama motorlarında hâlâ o döneme ait
 * adresler kayıtlı. Bu adresler 404 vermek yerine kalıcı olarak yeni
 * karşılıklarına yönlendirilir; böylece eski sayfaların biriktirdiği
 * arama değeri kaybolmaz ve ziyaretçi boş sayfaya düşmez.
 */
const legacyWixRedirects = [
    { source: "/book-online", destination: "/iletisim" },
    { source: "/book-online/:path*", destination: "/iletisim" },
    { source: "/service-page/:path*", destination: "/iletisim" },
    { source: "/pricing-plans/:path*", destination: "/iletisim" },
    { source: "/plans-pricing", destination: "/iletisim" },
    { source: "/contact", destination: "/iletisim" },
    { source: "/iletisim-1", destination: "/iletisim" },
    { source: "/general-1", destination: "/calisma-alanlarimiz/arabuluculuk" },
    { source: "/services-2", destination: "/calisma-alanlarimiz" },
    { source: "/services", destination: "/calisma-alanlarimiz" },
    { source: "/team-3", destination: "/hakkimizda" },
    { source: "/about", destination: "/hakkimizda" },
    { source: "/about-1", destination: "/hakkimizda" },
    { source: "/post/:path*", destination: "/blog" },
    { source: "/blog-1", destination: "/blog" },
    { source: "/faq", destination: "/sss" },
    // Kaldırılan YargıAsistan uygulaması
    { source: "/asistan", destination: "/ai-hukuk" },
    { source: "/asistan/:path*", destination: "/ai-hukuk" },
];

/**
 * Tüm sayfalara eklenen güvenlik başlıkları:
 * - sayfa başka sitelerde çerçeve içinde açılamaz (tıklama tuzağı / clickjacking),
 * - tarayıcı dosya türünü tahmin etmez,
 * - başka sitelere giden bağlantılarda yalnızca alan adı paylaşılır
 *   (ör. yönetim paneli bağlantısındaki anahtar dışarı sızmaz),
 * - kamera, mikrofon ve konum gibi tarayıcı izinleri kapalıdır.
 */
const securityHeaders = [
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
];

const { STATIC_PAGES } = require("./lib/static-pages.js");

/**
 * Sayfa HTML'lerini ISR önbelleği yerine `public/_statik/` kopyalarından sunar
 * (bkz. scripts/statik-html.mjs). Kopyalar `npm run build` ile oluştuğu için
 * geliştirme sunucusunda kapalıdır. Bir sorun çıkarsa Vercel'de STATIK_HTML=0
 * ortam değişkeniyle, koda dokunmadan eski davranışa dönülür.
 *
 * `rsc` başlığı taşıyan istekler (site içi sayfa geçişleri) yönlendirilmez.
 */
const staticHtmlRewrites =
    process.env.NODE_ENV === "production" && process.env.STATIK_HTML !== "0"
        ? STATIC_PAGES.map((source) => ({
              source,
              missing: [{ type: "header", key: "rsc" }],
              destination: `/_statik${source === "/" ? "/index" : source.replace(/\([^)]*\)/g, "")}.html`,
          }))
        : [];

/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        unoptimized: true,
    },
    poweredByHeader: false,
    /**
     * lib/podcast.ts, bölüm listesini çıkarırken ses dosyasının varlığını
     * `public/` altında denetler. Next.js bu yüzden tüm MP3'leri ana sayfa ve
     * blog sayfalarının sunucu fonksiyonlarına da kopyalıyordu: her dağıtıma
     * 3 × ~100 MB fazladan yük bindi ve Vercel'in ücretsiz plandaki 10 GB
     * dağıtım depolama sınırı doldu. Bu sayfalar derleme sırasında statik
     * üretildiği için sesler fonksiyonlarda gerekmez; CDN'den `/podcast/...`
     * adresiyle zaten sunulur. Aynı durum `public/video/` için de geçerlidir.
     */
    outputFileTracingExcludes: {
        "*": ["public/podcast/**", "public/video/**"],
    },
    async headers() {
        // `/_statik/` kopyalarına noindex başlığı bilerek verilmez: yanlışlıkla asıl
        // sayfalara yansırsa site aramadan düşer. Kopyalardaki canonical etiketi yeterlidir.
        const cache = (days) => [{ key: "Cache-Control", value: `public, max-age=${days * 86400}, stale-while-revalidate=86400` }];
        return [
            { source: "/:path*", headers: securityHeaders },
            // `public/` dosyaları varsayılan olarak her ziyarette yeniden doğrulanır. Görsel, ses ve
            // videolar nadiren değişir; değişen bir görsel yeni adla eklenmelidir, yoksa bir hafta eskisi görünür.
            { source: "/:folder(images|brand|video|podcast)/:path*", headers: cache(7) },
            { source: "/og/:path*", headers: cache(1) },
        ];
    },
    async rewrites() {
        return {
            beforeFiles: [
                ...staticHtmlRewrites,
                // Daha önce sosyal medyada paylaşılan, uzantısız kart adresleri çalışmaya devam etsin.
                { source: "/og/blog/:slug([^.]+)", destination: "/og/blog/:slug.jpg" },
            ],
        };
    },
    async redirects() {
        return [
            ...legacyWixRedirects.map((r) => ({ ...r, permanent: true })),
            // Vercel'in varsayılan alan adı asıl sitenin kopyası gibi
            // taranmasın; tüm trafik asıl alan adına toplanır.
            {
                source: "/:path*",
                has: [{ type: "host", value: "asil-hukuk-web.vercel.app" }],
                destination: "https://asilhukuk.net/:path*",
                permanent: true,
            },
        ];
    },
};

module.exports = nextConfig;
