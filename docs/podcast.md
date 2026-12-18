# Günlük Podcast Bölümü

Her sabah yayımlanan iki makale, aynı gün **tek bir podcast bölümünde** (5–8
dakika) özetlenir ve Av. Emre Durmuş'un ElevenLabs'ta klonlanmış sesiyle
seslendirilir. Bölüm:

- sitede, o günün iki makalesinin başında "Bu yazıyı dinleyin" oynatıcısıyla yayımlanır;
- sabah özet e-postasında bağlantısı, başlığı ve açıklamasıyla birlikte gönderilir;
- **Spotify for Creators** üzerinden Spotify'a elle yüklenir (aşağıda).

Program sayfası (eski bölümler dahil), Spotify'da:
<https://open.spotify.com/show/1SaWQn1KdfmOsT7pBGl2TH>. Sitedeki oynatıcılarda
"Tüm bölümler" bağlantısı bu sayfaya gider (`data/podcast.json` → `showUrl`).
`spotifyShowUrl` doldurulursa ayrıca "Spotify'da dinleyin" bağlantısı görünür;
`showUrl` zaten Spotify'a gittiği için bu alan boş bırakılmıştır (aynı adrese
iki bağlantı olmasın).

Bu belge hem büro için açıklama hem de otomatik görevin podcast adımı için
**çalışma talimatıdır**.

## Nasıl çalışır?

| Parça | Dosya |
|---|---|
| Ayarlar (podcast adı, ses kimliği, yapay zekâ beyanı) | `data/podcast.json` |
| Bölüm dosyaları (konuşma metni, başlık, açıklama) | `content/podcast/YYYY-MM-DD.json` |
| Ses dosyaları | **Vercel Blob** deposu `asil-hukuk-podcast`, dosya adı `podcast/YYYY-MM-DD.mp3` (adres: `data/podcast.json` → `audioStorage.baseUrl`) |
| Sitedeki ses adresi | `https://asilhukuk.net/podcast/YYYY-MM-DD.mp3` → Blob'daki dosyaya yönlendirilir (`next.config.js`) |
| Seslendirme (ElevenLabs) ve Blob'a yükleme | `scripts/podcast-seslendir.mjs` (`npm run podcast:seslendir`) |
| Yalnızca yükleme (yeniden deneme, taşıma) | `scripts/podcast-yukle.mjs` (`npm run podcast:yukle`); ortak kod `scripts/podcast-depo.mjs` |
| Yayın öncesi denetim | `scripts/podcast-dogrula.mjs` (`npm run podcast:dogrula`) |
| Sitedeki oynatıcı | `components/PodcastPlayer.tsx`, `lib/podcast.ts` |

### Ses dosyaları nerede?

Ses dosyaları eskiden `public/podcast/` altındaydı ve her Vercel yayınına
(günde yaklaşık iki yayın) arşivin tamamı giriyordu. Arşiv yılda ~1 GB
büyüdüğü için Vercel'in ücretsiz paketindeki 10 GB'lık yayın depolama sınırı
Aralık 2026'da doldu. Artık ses dosyaları yayına da git deposuna da girmez:

- Her bölüm Vercel Blob deposuna (herkese açık) `podcast/<tarih>.mp3` adıyla
  yüklenir. Blob dosyayı doğru türde (`audio/mpeg`) ve Vercel'in CDN'inden sunar.
- Bölüm dosyasındaki `audio` alanı yine `/podcast/<tarih>.mp3` olarak kalır. Bu
  adres `next.config.js`'teki yönlendirmeyle Blob'daki dosyaya gider. Böylece
  e-postalarla gönderilmiş eski bağlantılar da çalışır.
- Yönlendirme geçicidir (307). Depolama yeri ileride değişirse yalnızca
  `next.config.js`'teki hedef ve `scripts/podcast-depo.mjs` değiştirilir.
- `public/podcast/` altına ses dosyası **konmaz**. `npm run podcast:dogrula`
  orada bir MP3 görürse ya da `audioStorage.baseUrl` boşsa hata verir.

Bir bölümü sitede yayından kaldırmak için bölüm dosyasından (`content/podcast/<tarih>.json`)
`audio` ve `durationSec` alanlarını silin. Blob'daki dosyayı silmek gerekmez.
Silinirse e-postadaki bağlantı da çalışmaz. Oynatıcıyı tamamen kapatmak için
`data/podcast.json` içinde `"showOnSite": false` yapın.

## Kurulum (bir kez)

1. **ElevenLabs hesabı:** <https://elevenlabs.io> üzerinden hesap açın. Profesyonel
   ses klonu (Professional Voice Cloning) için Creator veya üstü bir paket gerekir.
   Bir bölüm yaklaşık 5.000–6.500 karakterdir; ayda ~150–200 bin karakter eder.
   Paketi buna göre seçin.
2. **Ses klonu:** Voices → Add a new voice → Professional Voice Clone. Podcast'in
   eski bölümlerinden **en az 30 dakika, tercihen 1–2 saat** temiz kayıt yükleyin.
   Müzik, jenerik ve başka konuşmacının olduğu kısımları çıkarın. ElevenLabs'ın
   istediği doğrulama cümlesini kendiniz okuyun. Eğitim birkaç saat sürebilir.
3. **Ses kimliği (Voice ID):** Klon hazır olunca sesin yanındaki menüden
   "Copy voice ID" ile kimliği kopyalayıp Claude'a verin. Kimlik
   `data/podcast.json` → `elevenlabs.voiceId` alanına yazılır. Bu bir parola
   değildir.
4. **API anahtarı:** ElevenLabs → Developers → API Keys → Create. Yetki olarak
   yalnızca "Text to Speech" yeterlidir. Anahtarı **sohbete yazmayın**. Claude
   oturumda güvenli bir form açar, anahtarı oraya girersiniz. Anahtar bulut
   ortamının ağ ayarlarında saklanır ve yalnızca `api.elevenlabs.io` isteklerine eklenir.
5. **Vercel Blob deposu:** Vercel → Storage → Create → Blob. Ad
   `asil-hukuk-podcast`, erişim **Public**, bölge Frankfurt (`fra1`). Depoyu
   projeye bağlamak gerekmez; site dosyaları herkese açık adresten okur.
   Deponun sayfasındaki **Base URL** değeri (ör.
   `https://abc123.public.blob.vercel-storage.com`) `data/podcast.json` →
   `audioStorage.baseUrl` alanına yazılır. Bu bir parola değildir.
6. **Blob anahtarı:** Aynı sayfada `.env.local` sekmesindeki
   `BLOB_READ_WRITE_TOKEN` değeri. Anahtarı **sohbete yazmayın**. Claude oturumda
   güvenli bir form açar (alan adı `vercel.com`, Authorization: Bearer),
   anahtarı oraya girersiniz. Anahtar bulut ortamının ağ ayarlarında saklanır
   ve yalnızca `vercel.com` isteklerine eklenir. Yerel bilgisayarda çalıştırırken
   `BLOB_READ_WRITE_TOKEN` ortam değişkeni kullanılır.
7. **Ses ayarları (isteğe bağlı):** `data/podcast.json` → `elevenlabs.voiceSettings`.
   - `stability` düştükçe tonlama canlanır ama dalgalanabilir.
   - `similarity_boost` yükseldikçe ses size daha çok benzer.
   - `speed` 0,7–1,2 arasıdır.

   İlk bölümleri dinledikten sonra birlikte ayarlarız.

## Spotify'a yükleme (her gün, ~1 dakika)

1. Sabah e-postasındaki **MP3 bağlantısından** dosyayı indirin.
2. Spotify for Creators'a (<https://creators.spotify.com>) giriş yapın →
   **Anlatan Avukat** programı → **Yeni bölüm** (New episode) → dosyayı yükleyin.
3. E-postadaki **başlığı** ve **açıklamayı** olduğu gibi yapıştırın ve bölümü
   hemen yayımlayın.

Bölüm Spotify'da genellikle birkaç dakika içinde görünür. Bölümü aynı programa
başka bir yerden (ör. RSS.com) **ayrıca yüklemeyin**; aksi hâlde aynı bölüm
Spotify'da iki kez görünebilir.

Bölüm sizin sesinizle yayımlandığı için bu adım aynı zamanda son kontroldür:
beğenmediğiniz bölümü yüklemeyin ve Claude'a "şu günün podcast'ini kaldır"
deyin.

---

## Otomatik görev için talimat

Bu adım `docs/otomatik-makaleler.md`'deki 6. adımın içinde, makaleler
denetlendikten **sonra** ve commit'ten **önce** uygulanır. Podcast adımındaki
bir hata makalelerin yayımlanmasını **engellemez**.

### P1. Konuşma metnini yaz

Bugünün tüm makalelerini (`content/makaleler/<tarih>-*.json`) baştan sona oku ve
`content/podcast/<YYYY-MM-DD>.json` dosyasını yaz:

```json
{
  "dateISO": "2026-11-08",
  "title": "Nafaka Ne Zaman Biter? İcra Dosyası Ne Zaman Düşer?",
  "description": "Spotify bölüm açıklaması (düz metin)…",
  "articles": ["<1. makalenin id'si>", "<2. makalenin id'si>"],
  "script": "Seslendirilecek konuşma metni…"
}
```

`audio` ve `durationSec` alanlarını yazma; seslendirme betiği ekler.

**`title`:** İki makalenin sorularını birleştiren kısa başlık. Reklam dili kullanma.

**`description`** (düz metin, en fazla 4.000 karakter):

- Bir cümlelik giriş.
- Her makale için iki-üç cümlelik özet ve `Yazının tamamı: https://asilhukuk.net/blog/<id>` satırı.
- "Bu bölüm bilgilendirme amaçlıdır ve somut durumunuzu değerlendirmez." cümlesi.
- En sonda `data/podcast.json` → `aiDisclosure` metni, **birebir**.

**`script`**, konuşma metnidir:

- **Uzunluk:** 700–950 kelime. Türkçe seslendirmede bu 5–8 dakika eder; denetim
  650–1.050 dışını reddeder.
- **Yapı:**
  1. Açılış: "Merhaba, ben Avukat Emre Durmuş. <podcastName>'a hoş geldiniz."
     Ardından günün iki sorusu tek cümlede.
  2. Birinci makale, yaklaşık yarı süre.
  3. Doğal bir geçiş cümlesi ("Şimdi ikinci konumuza geçelim…").
  4. İkinci makale.
  5. Kapanış: yazıların tamamının asilhukuk.net blogunda olduğu, ardından
     "Bu bölüm bilgilendirme amaçlıdır ve sizin somut durumunuzu değerlendirmez…"
     notu ve teşekkür.
- **Konuşur gibi yaz:** Birinci tekil şahıs, kısa cümleler. Dinleyiciye "siz"
  diye hitap et. Her makalede ana soruya net cevap ver, en önemli bir-iki karardan
  çıkan ilkeyi anlat, iki-üç pratik uyarı ver. Her şeyi anlatmaya çalışma;
  ayrıntı için yazıya yönlendir.
- **Seslendirme kuralları** (denetim kontrol eder):
  - **Rakam yok.** Sayıları yazıyla yaz: "iki bin yirmi altı", "yüzde yirmi beş",
    "yüz yetmiş altıncı madde".
  - **Kısaltma yok.** "TMK m. 176" yerine "Türk Medeni Kanunu'nun yüz yetmiş
    altıncı maddesi"; "İİK" yerine "İcra ve İflas Kanunu". "m.", "E.", "K.",
    "vb." kullanma.
  - **Künye okuma yok.** Esas/karar numarası verme. Kararı daire ve zamanla
    an: "Yargıtay İkinci Hukuk Dairesi'nin iki bin yirmi altı yılı eylül ayında
    verdiği bir kararda…". "Bu yıl" gibi zamanla eskiyen ifadeler yerine yılı söyle.
  - **Yazı işareti yok.** HTML, Markdown, madde işareti, tablo kullanma; parantezden
    kaçın. Paragrafları boş satırla ayır.
- **Meslek kuralları:** Makalelerdeki kurallar burada da geçerlidir. Sonuç
  garantisi verme, reklam niteliğinde ifade kullanma, ücret bilgisi verme,
  "bizi arayın" deme. Makalede olmayan bir hukuki bilgi ekleme; metin yalnızca
  makalelerin özetidir.

### P2. Denetle

```bash
npm run podcast:dogrula -- content/podcast/<YYYY-MM-DD>.json
```

Hata varsa düzelt. Uyarılar (`!`) engel değildir, ama bak.

### P3. Seslendir

`data/podcast.json` içinde `elevenlabs.voiceId` boşsa bu adımı atla. E-postada
"podcast kurulumu tamamlanmadı" de.

```bash
npm run podcast:seslendir -- <YYYY-MM-DD>
```

- Betik sesi `.podcast/<tarih>.mp3` dosyasına (git dışı, yerel kopya) üretir,
  Vercel Blob'a (`podcast/<tarih>.mp3`) yükler ve ancak
  yükleme başarılı olunca bölüm dosyasına `audio` ve `durationSec` alanlarını yazar.
- Yükleme başarısız olursa ElevenLabs'ı yeniden **çağırma**. Sesi yeniden
  üretmeden yalnızca yüklemeyi bir kez daha dene:

  ```bash
  npm run podcast:yukle -- <YYYY-MM-DD>
  ```

  Yine olmazsa bölüm dosyasını sessiz olarak (audio alanı olmadan) commit'e
  ekle ve hatayı e-postada bildir. "Blob anahtarı eksik veya geçersiz" hatası
  anahtarın kaydedilmediğini, "ağ vekili" hatası ağ ayarlarında `vercel.com`
  izninin olmadığını gösterir.
- Süre 5–8 dakikanın dışındaysa konuşma metnini düzeltip `--force` ile **bir kez**
  yeniden üret. ElevenLabs kotasını boşa harcamamak için en fazla iki deneme yap.
- 401 hatası anahtarın eksik veya geçersiz olduğu anlamına gelir. 403 veya bağlantı
  hatası ağ izninin olmadığını gösterir. Bu durumlarda yeniden deneme. Bölüm
  dosyasını sessiz olarak (audio alanı olmadan) commit'e ekle, hatayı e-postada bildir.
- Ses dosyası yalnızca bir kez üretilir. Var olan sesi `--force` olmadan ezmez.
- Yükleme bitince sesin Blob'da olduğunu doğrula:

  ```bash
  npm run podcast:dogrula -- content/podcast/<YYYY-MM-DD>.json --uzak
  ```

- `.mp3` dosyasını **depoya ekleme**; `public/podcast/` altına kopyalama.

### P4. Commit ve e-posta

- `content/podcast/<tarih>.json` makalelerle **aynı commit'e ve aynı PR'a** girer.
  Ses dosyası commit'e girmez; Vercel Blob'dadır. PR gövdesine bölüm başlığını,
  süresini ve Blob'daki dosyanın bağlantısını (`<audioStorage.baseUrl>/podcast/<tarih>.mp3`) ekle.
- Özet e-postasına **"Podcast bölümü"** başlıklı bir bölüm ekle:
  - bölüm başlığı ve süresi;
  - MP3 bağlantısı `https://asilhukuk.net/podcast/<tarih>.mp3`. Bağlantı
    Blob'daki dosyaya yönlendirir. E-postayı yine yayın `READY` olduktan sonra gönder;
  - Spotify'a yapıştırılacak açıklama metni (olduğu gibi);
  - "Spotify for Creators → Anlatan Avukat → Yeni bölüm → dosyayı yükle → başlık ve açıklamayı yapıştır → Yayımla" hatırlatması.
- Seslendirme yapılamadıysa nedenini yaz.

## Notlar

- **Boyut:** 64 kbps tek kanallı MP3 ile bölüm başına ~3 MB, yılda ~1 GB eder.
  Bu büyüme artık ne Vercel yayınlarına ne de git deposuna yansır; yalnızca
  Blob deposunda birikir.
- **Blob'un ücretsiz paket sınırları (Hobby):** depolama ~1 GB, aylık veri
  aktarımı ~10 GB, aylık 2.000 "gelişmiş" işlem (her yükleme bir işlemdir) ve
  10.000 "basit" işlem (önbellekte olmayan okumalar). Sınır aşılırsa Blob
  **30 gün kullanılamaz** ve bu süre boyunca hiçbir bölüm çalmaz. Güncel
  rakamlar ve kullanım: Vercel → Usage → Blob.
  - Arşiv Aralık 2026'da ~106 MB'tır ve günde ~3 MB büyür; **1 GB'a yaklaşık
    Ekim–Kasım 2027'de** ulaşır. Kullanım **800 MB'ı geçince** iki yoldan biri
    seçilmelidir: Pro pakete geçmek (5 GB dahil) ya da bir yıldan eski bölümleri
    Blob'dan silip yalnızca Spotify'da bırakmak (eski bağlantılar için
    `next.config.js`'te ayrı yönlendirme gerekir).
  - Aylık 10 GB aktarım ~3.500 tam dinlemeye denk gelir. Dinlenme artarsa
    Usage sayfasından izleyin.
- **Neden GitHub sürümleri değil:** GitHub sürümlerinde sınır yoktur, ancak
  Claude'un bulut oturumları sürüm oluşturamaz ve dosya yükleyemez ("not
  permitted for this session type"). Günlük görev bulut oturumunda çalıştığı
  için bu yol kullanılamadı.
- **2026 Aralık taşıması:** `public/podcast/` altındaki eski 41 bölüm (8
  Kasım–18 Aralık 2026) depodan çıkarıldı. Blob'a bir kez şu komutla yüklenir:

  ```bash
  npm run podcast:yukle -- --tasi
  ```

  Dosyalar çalışma dizininde yoksa git geçmişinden okunur. Komut tekrar
  çalıştırılabilir; zaten yüklenmiş dosyaları atlar. Bu taşıma, `public/podcast/`
  dosyalarını silen değişiklik birleştirilmeden **önce** yapılmalıdır. Aksi
  hâlde eski bağlantılar taşıma bitene kadar 404 verir.
- **Yükleme neden elle:** Spotify for Creators'ın bölüm yüklemek için herkese
  açık bir API'si yok; bu yüzden görev MP3'ü Spotify'a kendisi yükleyemez ve
  günlük yükleme adımı elle yapılır.
