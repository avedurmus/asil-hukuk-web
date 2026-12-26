# Vercel kullanımı: ISR neden yükselir, sitede nasıl düşük tutulur?

## Neden yükseliyordu?

Sitede süreyle yenilenen (revalidate) sayfa yok. Buna rağmen Vercel, Next.js App
Router'ın derlemede ürettiği **her** sayfayı ISR önbelleğinden sunar. Okuma 8 KB'lık
birimlerle sayılır ve şu durumlarda yapılır:

- Her yayın (deployment) önbelleği sıfırlar. Günlük makale = her gün sıfırdan okuma.
- Her Vercel bölgesi kendi kopyasını ayrıca okur.
- Botlar (Google, Bing, yapay zekâ tarayıcıları) yayından sonra tüm yazıları gezer.

Yani tüketim **yazı sayısı × sayfa boyutu × yayın sayısı** ile büyür.

## Alınan önlemler

| Önlem | Nerede |
| --- | --- |
| Sayfa HTML'leri `public/_statik/` kopyalarından sunulur; `public/` dosyaları ISR kullanmaz | `scripts/statik-html.mjs`, `lib/static-pages.js`, `next.config.js` |
| Paylaşım kartları sayfa rotası değil, düz JPEG dosyası | `scripts/og-uret.mjs` |
| Var olmayan yazı/çalışma alanı adresleri fonksiyon çalıştırmadan 404 döner | `dynamicParams = false` |
| Altbilgi ve 404 içeriği her sayfanın verisine kopyalanmaz | `components/Footer.tsx`, `components/NotFoundContent.tsx` |
| Bağlantılar önceden yüklenmez | `prefetch={false}` |

## Dikkat edilecekler

- Vercel'de derleme komutu `npm run build` olmalıdır (varsayılan budur). Komut
  yalnızca `next build` yapılırsa `_statik` kopyaları oluşmaz ve sayfalar 404 verir.
- Yeni bir **statik** sayfa eklendiğinde yolu `lib/static-pages.js` listesine yazılır.
  Unutulursa sayfa çalışır, yalnızca eskisi gibi ISR kullanır.
- `revalidate` kullanan ya da istek anında üretilen sayfa bu listeye **eklenmez**.
- Sorun çıkarsa Vercel'de `STATIK_HTML=0` ortam değişkeni eklenip yeniden
  yayımlanır; eski davranışa dönülür.
- Birden çok değişikliği tek yayında birleştirmek okuma sayısını doğrudan düşürür.
