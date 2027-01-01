# Günlük Hukuk Makaleleri

Her sabah **tek** bir kapsamlı makale yayımlanır. Konu, Türkiye'nin o günlerdeki
gündeminde yer alan bir hukuki sorundur. Aynı gün makalenin YouTube videosu da
hazırlanır (`docs/video.md`). Makaleler YargıMCP (Yargı PRO) araçlarıyla bulunan güncel içtihat ve mevzuata
dayanır; ana sayfada, giriş bölümünün hemen altındaki "son eklenenler" şeridinde ve
`/blog` sayfasında görünür.

Bu belge hem büro için açıklama hem de her sabah çalışan otomatik görevin
izlediği **çalışma talimatıdır**. Görevin davranışını değiştirmek için bu
dosyayı düzenlemek yeterlidir.

## Nasıl çalışır?

| Parça | Dosya |
|---|---|
| Makale dosyaları (her biri ayrı) | `content/makaleler/YYYY-MM-DD-<id>.json` |
| Makaleleri blogla birleştiren yükleyici | `lib/posts.ts` |
| Ana sayfadaki son eklenenler şeridi | `components/LatestPostsStrip.tsx` |
| Yayın öncesi denetim | `scripts/makale-dogrula.mjs` (`npm run makale:dogrula`) |
| Makalenin YouTube videosu | `docs/video.md` |
| LinkedIn, X ve Facebook paylaşım metinleri | `docs/sosyal-medya.md` |

Elle yazılan yazılar `data/blogPosts.ts` içinde kalır. Bir günlük makaleyi
yayından kaldırmak için ilgili JSON dosyasını silmek yeterlidir.

---

## Otomatik görev için talimat

Aşağıdaki adımları sırayla uygula. Bir adımda başarısız olursan **yayımlama**;
nedenini 8. adımdaki e-postayla bildir.

### 1. Hazırlık

1. Depo çalışma dizininde yoksa `avedurmus/asil-hukuk-web` deposunu
   (`add_repo`, push erişimiyle) ekleyip klonla.
2. `origin/main`'den `makale/<YYYY-MM-DD>` dalını aç ve `npm ci` çalıştır.
3. Bugünün tarihini İstanbul saatine göre belirle (`TZ=Europe/Istanbul date +%F`).
   Bu tarih için `content/makaleler/` altında zaten bir makale varsa dur:
   görev o gün tamamlanmış demektir.

### 2. Konu seçimi

Günde **bir** konu seç. Konu, Türkiye'de **şu anda gündemde olan** bir hukuki sorun
olmalıdır. Önce gündemi tara:

1. **Resmî Gazete:** YargıMCP `resmi_gazete_fihrist` ile son 3–7 günün sayılarına bak
   (kanun, yönetmelik, tebliğ, Anayasa Mahkemesi kararları).
2. **Haber gündemi:** `WebSearch` ile son 7 günün hukuk gündemini ara (ör. "yargı paketi",
   "kira", "asgari ücret", "Anayasa Mahkemesi iptal", "Yargıtay emsal karar", "yeni
   düzenleme yürürlüğe girdi"). En çok 8 arama yap.
3. **Takvim etkisi:** Yılbaşı oran ve tavanları, yürürlüğe giren hükümler, yaklaşan son günler.

Adaylardan şu üç koşulu birlikte sağlayan birini seç: çok sayıda kişiyi ilgilendirir;
okurun kendi durumuna uygulayabileceği somut bir soruya cevap verir; mevzuat ve en az 3
kararla güvenilir biçimde açıklanabilir. Makalenin girişinde gündemdeki gelişmeyi bir-iki
cümleyle, tarihiyle an; ardından hukuki soruna geç.

- **Haber, kaynağı değil konusudur:** Hukuki bilgi yalnızca mevzuat ve tam metni okunmuş
  kararlardan gelir. Haberdeki bir hukuki iddiayı asıl kaynaktan doğrulamadan yazma.
  Henüz yasalaşmamış teklif ve taslakları açıkça öyle nitelendir.
- **Güncel olaylar:** Devam eden soruşturma ve davalardaki kişileri adıyla anma, suçlu ya
  da haklı ilan etme; olayı yalnızca genel hukuki sorunu açıklamak için kullan. Siyasi
  tartışmada taraf tutma, parti veya siyasetçi değerlendirmesi yapma. Mağduru
  tanınabilir kılacak ayrıntı verme.
- **Alan dengesi:** Son 7 günün makalelerine bak; gündem elverdiği ölçüde aynı kategoriyi
  haftada ikiden fazla kullanma.
- **Tür:** Gündemdeki gelişme yeni bir yüksek mahkeme kararıysa karar incelemesi yaz
  (`kind: "ictihat"`); değilse `"makale"`.
- **Uygun gündem konusu yoksa** aşağıdaki arama talebi yüksek kalıplardan, mevsime uygun
  bir soru seç ve bunu e-postada belirt.

Alanların kapsamı `data/services.ts` içindeki hizmet açıklamalarıdır (ör.
Gayrimenkul: kira, tahliye, tapu iptal-tescil, kat mülkiyeti, kentsel
dönüşüm, ortaklığın giderilmesi; Miras: mirasçılık belgesi, mirasın reddi,
muris muvazaası, saklı pay ve tenkis, vasiyetname, miras paylaşımı; Ticaret:
şirketler, ticari sözleşmeler, çek-senet, alacak tahsili; İcra: ödeme emrine
itiraz, itirazın iptali, maaş ve emekli maaşı haczi, meskeniyet, menfi tespit,
ihtiyati haciz, ihalenin feshi).

- Müvekkil adaylarının gerçekten aradığı, somut bir soruya cevap veren dar bir
  konu seç ("Kira artışında yüzde 25 sınırı bitti mi?" gibi). Genel
  "X hukuku nedir" yazıları yazma.
- Tekrarı önle: `content/makaleler/` ve `data/blogPosts.ts` içindeki başlık
  ve etiketlere bak (`grep -h '"title"' content/makaleler/*.json`). Aynı
  konuyu son 90 günde işlediysen başka bir konu seç; ancak aynı konuda yeni ve
  önemli bir karar ya da kanun değişikliği varsa farklı açıdan yazabilirsin.
- Yeni kanun değişiklikleri, Yargıtay Hukuk/Ceza Genel Kurulu ve İçtihadı
  Birleştirme kararları, Anayasa Mahkemesi kararları önceliklidir.
- Tıklanma için arama talebi yüksek soru kalıplarını öncele; başlık ve
  `seoTitle` bu kalıplardan biriyle başlasın (başka bir yazının arama başlığını
  tekrarlama; denetim aynı başlığı reddeder):
  - Aile: boşanma davası ne kadar sürer, anlaşmalı boşanma protokolü,
    nafaka ne kadar / ne zaman biter, velayet kime verilir, mal paylaşımı.
  - İş: kıdem tazminatı kimlere ödenir / nasıl hesaplanır, ihbar süresi,
    işe iade, istifa edince tazminat, fazla mesai, yıllık izin ücreti.
  - Gayrimenkul: kira artış oranı, kiracı nasıl çıkarılır, tahliye
    taahhütnamesi, ev sahibi ihtiyaç nedeniyle tahliye, tapu iptali,
    hisseli tapu satışı, miras kalan evin paylaşımı, aidat.
  - Ceza: ifadeye çağrıldım ne yapmalıyım, HAGB, şikâyetten vazgeçme,
    hakaret, tehdit, dolandırıcılık, adli sicil kaydı silinir mi.
  - Miras: mirası reddetme süresi, veraset ilamı nasıl alınır, miras
    paylaşımı nasıl yapılır, babadan kalan ev, mirastan mal kaçırma,
    vasiyetname iptali, eşin miras payı.
  - Ticaret: senet / çek zamanaşımı, alacak tahsili, şirketten ayrılma.
  - İcra: ödeme emrine itiraz, maaş haczi ne kadar, emekli maaşına haciz,
    evime haciz geldi, borcum yok ama icra geldi, icra dosyası sorgulama.
  - Arabuluculuk: arabuluculuk zorunlu mu, ücreti kim öder, anlaşma
    olmazsa ne olur.
  Rakam ve yıl içeren güncel konularda (tavan, oran, süre) başlığa yılı
  ekle ("Kıdem Tazminatı Tavanı 2026"). Süperlatif ve sonuç vaadi ("en iyi",
  "kesin kazanırsınız") kullanma; avukatlık reklam yasağına aykırıdır.

### 3. Araştırma (YargıMCP)

1. Önce `kullanici_profili_getir` çağır ve çıktısındaki yönergeye uy. Kurulum
   tamamlanmamış görünüyorsa **dur**; makale yazma.
2. `hukuk_skill` ile listeyi al; içtihat araştırması veya makale yazımına uyan
   bir skill varsa tam metnini al ve talimatlarına uy.
3. Makale için:
   - `semantik_ictihat_ara` ve `ictihat_ara` ile Yargıtay, bölge adliye ve
     gerekirse Danıştay kararlarını ara; mümkünse son 3 yılın kararlarını seç.
     Anayasa Mahkemesi için `aym_ictihat_ara` kullan.
   - Dayanacağın en az **3 kararın tam metnini** `ictihat_getir` ile oku. Bir
     kararı yalnızca tam metnini okuduysan ve aktardığın ilke metinde gerçekten
     varsa kullan.
   - İlgili kanun maddelerini `mevzuat_ara` / `mevzuat_getir` ile güncel
     hâliyle doğrula. Madde numarası, süre ve oran gibi bilgileri ezberden
     yazma.
4. Kararın bağlantısı: araç çıktısındaki `source_url`. Yoksa Bedesten kararları
   için `https://mevzuat.adalet.gov.tr/ictihat/<documentId>`. Bağlantısı
   belirlenemeyen kararı `decisions` listesine koyma. URL uydurma.

### 4. Yazım kuralları

- **Dil ve üslup:** Türkçe; açık, sade ve güven veren bir anlatım. Hedef okur
  hukukçu olmayan müvekkil adayıdır; teknik terimleri ilk geçtiği yerde açıkla.
  Büro adına birinci tekil şahısla ("aktarıyorum") ya da tarafsız anlatımla yaz.
- **Uzunluk:** 1.500–2.500 kelime; en az 3, tercihen 5–7 `<h2>` bölümü.
- **Yapı:** Kısa giriş → `<div class="ictihat-ilke"><p><strong>Özetle:</strong> …</p></div>`
  → konu bölümleri → kararların değerlendirmesi → "Uygulamaya dönük
  çıkarımlar" (madde listesi) → bilgilendirme notu.
- **Atıflar metin içinde** hukuk pratiğindeki biçimiyle verilir: "Yargıtay
  3. Hukuk Dairesi'nin 12.03.2025 tarihli, 2024/1234 E., 2025/567 K. sayılı
  kararı"; kanun adı ve madde numarası. Metinde Yargı PRO veya YargıMCP'den
  bahsetme, araştırma aracına bağlantı verme.
- **Meslek kuralları (Avukatlık Kanunu m. 55, TBB Reklam Yasağı
  Yönetmeliği):** sonuç garantisi verme; "en iyi", "uzman", "kesin kazanırsınız"
  gibi reklam niteliğinde ifadeler kullanma; başka avukat veya bürolarla
  kıyaslama yapma; ücret bilgisi verme; okuru doğrudan büroyu aramaya çağırma
  (sayfanın altındaki iletişim bölümü bunu zaten yapar).
- **Kesinlik:** Emin olmadığın bir bilgiyi yazma. Uygulamada tartışmalı
  konularda farklı görüşleri ve dairelerin farklı kararlarını belirt.
- **Son paragraf** daima şu kalıpta olsun:
  `<p><em>Not: Bu yazı bilgilendirme amaçlıdır ve somut dosyanızdaki durumu değerlendirmez. …</em></p>`
- **HTML:** yalnızca `p, h2, h3, ul, ol, li, strong, em, a, blockquote, br,
  table, thead, tbody, tr, th, td` ve `<div class="ictihat-ilke">`. Stil,
  script veya başka öznitelik kullanma; bağlantılar `https://` ya da site içi
  `/` ile başlasın. İlgili hizmet sayfasına (`/calisma-alanlarimiz/<id>`)
  ve varsa ilgili eski yazılara metin içinde bağlantı ver.

### 5. Dosya biçimi

Her makale `content/makaleler/<YYYY-MM-DD>-<id>.json` dosyasıdır:

```json
{
  "id": "konut-kiralarinda-yuzde-25-siniri-bitti-mi",
  "title": "Konut Kiralarında Yüzde 25 Sınırı Bitti mi? Kira Artışında Güncel Durum",
  "seoTitle": "Kira Artışında Yüzde 25 Sınırı Bitti mi?",
  "excerpt": "80–320 karakterlik, blog listesinde görünecek özet.",
  "seoDescription": "110–158 karakterlik, Google sonuçlarında görünecek açıklama.",
  "dateISO": "2026-10-05",
  "category": "Gayrimenkul Hukuku",
  "kind": "makale",
  "tags": ["kira artışı", "TÜFE", "kira tespit davası"],
  "decisions": [
    {
      "court": "Yargıtay 3. Hukuk Dairesi",
      "esas": "2024/1234",
      "karar": "2025/567",
      "date": "12.03.2025",
      "url": "https://…",
      "principle": "Karardan çıkan ilkenin tek cümlelik özeti."
    }
  ],
  "sources": [
    { "label": "6098 sayılı Türk Borçlar Kanunu m. 344", "url": "https://www.mevzuat.gov.tr/…" }
  ],
  "social": {
    "linkedin": "LinkedIn paylaşım metni … https://asilhukuk.net/blog/<id> …",
    "x": "X paylaşım metni … https://asilhukuk.net/blog/<id>",
    "facebook": "Facebook paylaşım metni … https://asilhukuk.net/blog/<id>"
  },
  "content": "<p>…</p>"
}
```

- `id`: başlıktan türetilmiş, Türkçe karaktersiz, küçük harf ve tireli
  (en fazla 90 karakter); dosya adındaki id ile aynı.
- `seoTitle` ve `seoDescription`: Google sonuç sayfasında görünen başlık ve
  açıklamadır. Başlığın sonuna otomatik olarak " | Asil Hukuk" eklenir;
  Google ~60 karakterden sonrasını keser. Bu yüzden:
  - `seoTitle` en fazla **52** karakter; başlık 52 karakteri aşıyorsa
    zorunludur. Okurun arayacağı ana ifadeyle başlasın ("Ziynet Eşyaları
    Boşanmada Kime Kalır?").
  - `seoDescription` **110–158** karakter; özet 158 karakteri aşıyorsa
    zorunludur. Sorunun cevabını vaat eden, aranan ifadeyi içeren tek-iki
    cümle olsun. İkisinde de reklam niteliğinde ifade kullanma.
- `category`: `Aile Hukuku`, `İş Hukuku`, `Ceza Hukuku`, `Gayrimenkul Hukuku`,
  `Miras Hukuku`, `Ticaret Hukuku`, `İcra Hukuku`, `Arabuluculuk` (gerekirse
  `Anayasa Hukuku`, `Genel`). Yeni bir kategori açılırsa `lib/categories.ts` içinde bir
  konu sayfasına bağlanmalıdır.
- `kind`: yazı ağırlıkla kararların incelemesiyse `"ictihat"` (en az 2 karar
  gerekir), değilse `"makale"`.
- `social`: Sosyal medya paylaşım metinleri; zorunludur. Yazım kuralları
  `docs/sosyal-medya.md` dosyasındaki "Otomatik görev için talimat" bölümündedir.
  Metinler doğrudan sosyal medyada yayımlanacağı için meslek kurallarına makale
  metni kadar dikkat et.
- `date`, `readTime`, `daily` yazma; otomatik hesaplanır. Görsel alanı
  koyma; kapak ve paylaşım kartı kategoriye göre otomatik atanır (`lib/covers.ts`).

### 6. Denetim ve yayın

1. `npm run makale:dogrula` hatasız geçmeli; hata varsa düzelt.
2. **Video:** `docs/video.md` dosyasındaki "Otomatik görev için talimat" bölümünü (V0–V4)
   uygula. Video adımındaki bir hata makalenin yayımlanmasını engellemez.
3. `npm run build` başarılı olmalı; ardından `npm run seo:dogrula` **hata** vermemeli
   (uyarılar yayını engellemez).
4. Commit mesajı: `feat(blog): günlük makale (<YYYY-MM-DD>)`, gövdede makale
   başlığı. Video dosyaları (`content/video/`, `public/video/`) aynı
   commit'e girer. Dalı push et, `main`'e PR aç (başlık aynı; gövdede başlık,
   kategori ve dayanılan karar künyeleri) ve Vercel önizlemesi başarılı
   olunca **squash** ile birleştir. Birleştirme canlı yayını başlatır.
5. Birleştirmeden sonra Vercel'de (`asil-hukuk-web` projesi) üretim yayınının
   `READY` olduğunu doğrula.

### 7. Hata durumları

- Denetim veya derleme iki düzeltme denemesinden sonra hâlâ başarısızsa
  birleştirme; PR'ı açık bırak ve e-postada nedenini yaz.
- YargıMCP'ye ulaşılamıyor, profil kurulmamış ya da yeterli karar bulunamıyorsa
  kaynaksız makale **yazma**; yalnızca e-postayla bildir.
- Video üretilemediyse makaleyi videosuz yayımla ve nedenini e-postada belirt.

### 8. E-posta özeti

Gmail ile **av.edurmus@gmail.com** adresine, kendi hesabından şu konuyla gönder:
`Günün makalesi yayında – <5 Ekim 2026>` (hata varsa `… – yayımlanamadı`).
Gövdede makalenin başlığı, kategorisi, seçilme nedeni (gündemdeki gelişme, tek cümle),
`https://asilhukuk.net/blog/<id>` bağlantısı ve dayanılan karar künyeleri yer alsın.
Ardından `docs/video.md` V4'te tarif edilen "Video" bölümünü ekle. Paylaşımı Make yaptığı
için sosyal medya metinlerini e-postaya koyma; "10.00'da LinkedIn, X ve Facebook'ta
otomatik paylaşılır" notu yeterlidir. En alta şu notu ekle:
"Uygun bulmadığınız bir makaleyi kaldırmak için Claude'a 'şu makaleyi
kaldır' demeniz yeterlidir."
