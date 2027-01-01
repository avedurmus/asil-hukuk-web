# Arama (SEO), cevap motoru (AEO) ve yapay zekâ (GEO) görünürlüğü

1 Ocak 2027'de yapılan 92 maddelik incelemenin sonucu. Kod tarafını her derlemeden sonra
`npm run seo:dogrula` denetler: kırık iç bağlantı, eksik veya yinelenen başlık, açıklama,
H1, başlık sırası, kanonik adres, görsel açıklaması, yapılandırılmış veri, site haritası ve
hiçbir sayfadan bağlantı almayan yazılar.

İşaretler: ✅ hazır · 🔧 bu çalışmada eklendi veya düzeltildi · 👤 büronun yapması gerekir ·
⛔ bilerek uygulanmadı

## SEO

| Madde | Durum | Not |
|---|---|---|
| HTTPS | ✅ | HSTS açık; http → https yönlenir |
| robots.txt | ✅ | Yalnızca `/api/` ve randevu yönetimi kapalı |
| XML site haritası | 🔧 | Konu sayfaları eklendi. Search Console'a gönderilmesi 👤 |
| Kanonik adres | ✅ | Her sayfada; `www` ve `vercel.app` ana alan adına yönlenir |
| URL yapısı | ✅ | Kısa, Türkçe karaktersiz, konu bildiren adresler |
| 301 yönlendirmeleri | ✅ | Eski Wix adresleri `next.config.js` içinde (308, kalıcı) |
| Kırık iç bağlantı | ✅ | Denetimde yok |
| 404 | ✅ | Gerçek 404 kodu, yardımcı bağlantılar |
| Yanlış noindex | ✅ | Yalnızca randevu sorgulama ve yönetimde |
| SSR / SSG | ✅ | Tüm içerik sayfaları hazır HTML |
| Mobil uyum | ✅ | 390 px'te yatay taşma yok |
| Core Web Vitals | ✅ | Yerel ölçümde düzen kayması ≤ 0,003. Gerçek kullanıcı verisi Search Console'da izlenmeli 👤 |
| Sıkıştırma ve önbellek | 🔧 | Brotli vardı; görsel, ses ve videolara önbellek süresi eklendi |
| JS / CSS boyutu | 🔧 | SSS sayfası artık tüm yazı metinlerini indirmiyor |
| Title, description, H1 | 🔧 | İki çift yinelenen başlık ve iki uzun açıklama düzeltildi |
| Başlık hiyerarşisi | 🔧 | Eski yazılar, SSS soruları ve altbilgi düzeltildi |
| Anahtar kelime, arama niyeti | ✅ | Kural `docs/otomatik-makaleler.md` içinde |
| Görsel alt metni | ✅ | |
| WebP / AVIF | 🔧 | Video kapakları da WebP (yaklaşık 145 KB → 41 KB) |
| İç bağlantılar | 🔧 | 9 konu sayfası. Önceden 22 yazıya hiçbir sayfadan bağlantı yoktu. İlgili yazılar konuya göre seçiliyor |
| Açıklayıcı bağlantı metni | ✅ | |
| Breadcrumb | 🔧 | Yazı ve konu sayfalarında görünür; iletişim sayfasına şema |
| JSON-LD | 🔧 | LegalService, Person, ProfilePage, BlogPosting, FAQPage, CollectionPage, Service |
| Open Graph, X kartı, favicon | ✅ | |
| Dış bağlantı kazanma, teknik makale | 👤 | Aşağıya bakın |
| Dizin kayıtları, marka tutarlılığı | 👤 | Aşağıya bakın |
| Gerçek değerlendirmeler | ⛔ | Müvekkil yorumu toplamak ve yayımlamak reklam yasağına takılabilir |
| Kırık dış bağlantı izleme | 👤 | Search Console → Bağlantılar |

## AEO

| Madde | Durum | Not |
|---|---|---|
| Sık sorular, soru biçiminde başlıklar | ✅ | 57 soru; yazı başlıkları soru kalıbında |
| Doğrudan, kısa cevap | 🔧 | Soruların tümünde ayrıntıdan önce sade bir kısa cevap var |
| Sayfa başında özet | 🔧 | Eski yazılarda "Özetle" kutusu başa alındı |
| Terim tanımı, doğal dil, örnek | ✅ | |
| Bağımsız modüller | 🔧 | Uzun yazılarda "Bu yazıda" içindekiler listesi ve bölüm bağlantıları |
| Adım adım, karşılaştırma tablosu, liste | 🔧 | Kentsel dönüşüm rehberi yeniden yazıldı |
| SSS bölümü | 🔧 | Konu sayfalarına ve rehbere de eklendi |
| Gereksiz girişler | ✅ | |
| Doğruluk | 🔧 | Güncelliğini yitiren bilgiler düzeltildi; liste aşağıda |
| Anlamsal HTML, taranabilir cevap | ✅ | Kapalı akordeonların cevabı da HTML'de |
| Schema doğrulama | 🔧 | `seo:dogrula`; yayından sonra Google Zengin Sonuçlar testi 👤 |
| nosnippet, max-snippet | ✅ | Kısıtlama yok |
| People Also Ask | 👤 | Search Console sorguları ayda bir incelenip yeni sorular eklenmeli |

Google, SSS zengin sonuçlarını yalnızca sınırlı sayıda siteye gösterir. FAQPage şeması
içeriği makinelere açık anlatmak için duruyor; sonuç sayfasında akordeon beklenmemeli.

## GEO

| Madde | Durum | Not |
|---|---|---|
| Yapay zekâ tarayıcıları, Googlebot, OAI-SearchBot | ✅ | Canlı sitede hepsi 200 alıyor |
| CDN / güvenlik duvarı | 👤 | Tarayıcılar engellenmiyor; Vercel → Firewall ayarları panelden bir kez kontrol edilmeli |
| Okunabilir metin, girişsiz erişim | ✅ | |
| Kanonik alan adı, güncel site haritası | ✅ | |
| `/llms.txt` | 🔧 | Yerleşik standart değildir, etkisi kanıtlanmamıştır |
| IndexNow | 🔧 | Her canlı yayından sonra Bing ve Yandex'e bildirim (`scripts/indexnow.mjs`) |
| Tarayıcı kayıtları | 👤 | Vercel → Observability; ücretsiz planda kayıt süresi kısadır |
| Hakkımızda, iletişim | ✅ | |
| Yazar adı, özgeçmiş, yazar bağlantısı | 🔧 | Yazılar Hakkımızda'ya bağlı; ruhsat ve arabuluculuk kaydı şemada. Mezuniyet, baro ve arabuluculuk sicil numarası eklenebilir 👤 |
| Yayın ve güncelleme tarihi | ✅ | |
| Kaynak atıfları | 🔧 | Kaynağı eksik 5 eski yazıya mevzuat bağlantısı eklendi |
| Özgün araştırma, deneyim | 👤 | Anonim uygulama gözlemleri, kendi içtihat derlemeleriniz |
| Müşteri örnekleri, başarı kanıtı | ⛔ | Reklam yasağı ve sır saklama yükümlülüğü |
| Marka bilgisi tutarlılığı | 🔧 | Rehberdeki örnek telefon numarası gerçek numarayla değişti; YouTube kanalı şemaya eklendi |
| Üçüncü taraf bahisleri | 👤 | |
| Ne, kim için, hangi sorun; hizmetler, kullanım alanları | ✅ | Çalışma alanı sayfaları |
| Ücret sayfası | ⛔ | Ücret ilanı uygun değil. SSS'de ücretin nasıl belirlendiği anlatılıyor |
| Rakip karşılaştırması | ⛔ | Başka avukat veya bürolarla kıyaslama yapılamaz |
| Docs, eğitim | ✅ | SSS, rehber, yazı, video ve podcast |
| Changelog, ürün şeması | ⛔ | Yazılım ürünü yok; karşılığı yazılardaki güncelleme tarihi ve Service şeması |

## Düzeltilen hukuki bilgiler

Büronun gözden geçirmesi için (`data/faq.ts`, `data/services.ts`, `data/blogPosts.ts`, kentsel
dönüşüm rehberi):

| Konu | Eski metin | Yeni metin | Dayanak |
|---|---|---|---|
| Önalım süresi | Her hâlde 2 yıl | Her hâlde 1 yıl | TMK m. 733 (7571 s. K.) |
| Önalım bedeli | Tapudaki satış bedeli | Hâkimin belirleyeceği rayiç bedel | TMK m. 734 |
| Kentsel dönüşüm çoğunluğu | Üçte iki | Arsa payına göre salt çoğunluk | 6306 s. K. m. 6 |
| Satılamayan pay | Hazine adına tescil | Riskli yapıda anlaşmayı kabul eden üçüncü kişilere satış | 6306 s. K. m. 6 |
| Yürütmenin durdurulması | Karar verilemez | İstenebilir; yasak iptal edildi | AYM, E. 2012/87, K. 2014/41 |
| Riskli yapı teknik heyeti | 4 öğretim üyesi + 2 görevli | 4 öğretim üyesi + 3 görevli | 6306 s. K. |
| Uzlaştırma | Hakaret kapsamda | Hakaret ve ısrarlı takip kapsam dışı | CMK m. 253/3 |
| Yoksulluk nafakası | Süresiz | Aynı; iptal kararının 30.06.2027'de yürürlüğe gireceği eklendi | AYM, E. 2025/156, K. 2026/131 |
| Tutuklamaya itiraz | 7 gün | 2 hafta | CMK m. 268 |
| 6284 tedbirinde onay | 24 saatte hâkime sunulur | İlk iş günü sunulur, 24 saatte onaylanmazsa kalkar | 6284 s. K. m. 5/2 |
| Mal kaçırmada değer | Tasfiye tarihi | Devir tarihi | TMK m. 235/2 |

## Büronun yapacakları

1. **Google Search Console:** `https://asilhukuk.net/sitemap.xml` gönderilsin. Ayda bir "Sayfalar",
   "Önemli Web Verileri" ve "Bağlantılar" raporlarına bakılsın.
2. **Bing Webmaster Tools:** Site Search Console'dan içe aktarılabilir. ChatGPT araması Bing
   dizininden de yararlanır.
3. **IndexNow ilk gönderim:** Değişiklik yayına girdikten sonra GitHub → Actions → IndexNow → Run
   workflow → "Tüm adresleri gönder" işaretlenerek bir kez çalıştırılsın.
4. **Google İşletme Profili:** Ad, adres, telefon ve saatler sitedekiyle birebir aynı olsun.
5. **Dizin ve profiller:** Baro levhası, arabulucu sicili, LinkedIn, Facebook, Instagram, X ve YouTube'da
   aynı ad, adres, telefon ve web adresi kullanılsın.
6. **Dış bağlantı:** Baro dergisi, hukuk portalı, üniversite veya meslek örgütü yayınlarında imzalı
   makale. Ücretli bağlantı satın alınmamalı.
7. **Yazıların kontrolü:** Günlük yazılar otomatik hazırlanıp avukat imzasıyla yayımlanıyor. Yayından
   önce veya aynı gün avukatın okuması hem meslekî sorumluluk hem de güvenilirlik için önemlidir.

## Yeni sayfa eklerken

- Yeni yazı kategorisi → `lib/categories.ts`
- Yeni statik sayfa → `lib/static-pages.js` ve `app/sitemap.ts`
- Değişen görsel → yeni dosya adı (eskisi ziyaretçide bir hafta önbellekte kalır)
- Sonra `npm run build && npm run seo:dogrula`
