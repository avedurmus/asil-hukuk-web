# Günlük YouTube Videosu

Her gün yayımlanan makale, **Anlatan Avukat** YouTube kanalı için 2–3 dakikalık bir
videoya dönüştürülür. Ses, Av. Emre Durmuş'un ElevenLabs'taki klon sesidir. Görüntü,
kanaldaki mevcut videolarla aynı üsluptadır (fildişi–lacivert–altın, simgeli sahneler).

Bu belge hem büro için açıklama hem de otomatik görevin video adımı için
**çalışma talimatıdır**. Podcast üretimi 26 Aralık 2026'da durdurulmuştur.

## Nasıl çalışır?

| Aşama | Ne zaman | Kim yapar |
|---|---|---|
| Makale yazılır, video üretilir, ikisi siteye konur | 07.15 | Claude'daki günlük görev |
| Makale LinkedIn, X ve Facebook'ta paylaşılır; video siteden alınıp YouTube'a yüklenir | 10.00 | Make: "Integration RSS, LinkedIn" senaryosu |
| Kanaldaki sıradaki video sosyal medyada tanıtılır | 18.00 | Make: "YouTube video tanıtımı" senaryosu |

Görev Make'e **hiç bağlanmaz**; bu yüzden Make araç onayı beklenmez. Aktarım dosya
üzerinden olur: görev `public/video/<makale-id>.mp4`, `.jpg` ve `.json` dosyalarını
siteye koyar. Make, RSS'teki yazının kimliğiyle `https://asilhukuk.net/video/<makale-id>.json`
adresini okur ve videoyu bu bilgilerle yükler. Dosya yoksa (o gün video üretilemediyse)
yalnızca yükleme atlanır; makale paylaşımı etkilenmez.

| Parça | Dosya |
|---|---|
| Ayarlar ve bütçe | `data/video.json` |
| Senaryolar | `content/video/YYYY-MM-DD.json` |
| Seslendirme defteri (kota takibi) | `content/video/kota.json` |
| Denetim | `npm run video:dogrula -- <tarih>` |
| Ses, görüntü ve yükleme dosyaları | `npm run video:uret -- <tarih>` |
| YouTube videosunu yazının başına ekleme | `npm run video:ekle -- <tarih> <youtube-id>` |

**Yazı sayfasındaki oynatıcı:** Yazı sabah videosuz yayımlanır. Video 10.00'da kanala
yüklenince site onu `/api/videolar` üzerinden bulur (kanalın herkese açık akışı, 15 dakika
önbellek) ve oynatıcı yazının başında kendiliğinden görünür. Eşleme, video açıklamasındaki
yazı bağlantısıyla yapılır; bu bağlantıyı YouTube'da silmeyin. Akış yalnızca son 15 videoyu
verdiği için günlük görev ertesi sabah kimliği yazıya kalıcı olarak işler (V0).

**Yedek yol:** YouTube akışı yanıt vermezse site videoları resmî YouTube Data API'den bulur.
Bunun için bir kez anahtar tanımlanır; anahtar yoksa yalnızca akış kullanılır:

1. [Google Cloud Console](https://console.cloud.google.com/) içinde bir proje seçin veya oluşturun.
2. "APIs & Services → Library" altında **YouTube Data API v3**'ü etkinleştirin.
3. "Credentials → Create credentials → API key" ile anahtar oluşturun. "API restrictions"
   altında yalnızca YouTube Data API v3'ü seçin; "Application restrictions" **None** kalsın
   (istek siteden değil sunucudan gider).
4. Vercel → Proje → Settings → Environment Variables altında `YOUTUBE_API_KEY` adıyla,
   Production ortamına ekleyin ve siteyi yeniden dağıtın. Anahtarı sohbete yazmayın.

Ücretsiz sınır günde 10.000 birimdir; her sorgu 1 birim harcar.

**Ana sayfadaki video bölümü:** "Son eklenenler" şeridinin altında son 5 video gösterilir
(`components/VideoStrip.tsx`, `lib/videos.ts`). Liste yazılardaki `video` alanından oluşur;
günün videosu kanala yüklenince aynı yolla kendiliğinden başa gelir. Sayı `app/page.tsx`
içindeki `VIDEO_COUNT` ile değişir.

Videoların kanala **gizli** yüklenmesi için `data/video.json` içinde `"gizlilik": "private"` yazın.

## Aylık kullanım planı

İki hizmetin kotası da her ayın **8'inde** yenilenir (26 Aralık 2026 itibarıyla).

| Hizmet | Aylık sınır | Plan (31 gün) | Kalan pay |
|---|---|---|---|
| ElevenLabs (Creator) | ~142.000 kredi | günde 1 seslendirme, en çok 2.600 karakter → ~75.000 karakter; döngü tavanı 85.000 | en az ~57.000 |
| Make (Free) – işlem | 1.000 kredi | sabah 9 + akşam 6 = günde 15 → ~465 | ~535 |
| Make (Free) – veri | 512 MB | video ≤ 4,9 MB, indirme + yükleme → ~310 MB | ~200 MB |
| Make (Free) – etkin senaryo | 2 | 2 | 0 |
| Make (Free) – dosya boyutu | 5 MB | en çok 4,9 MB | – |

- ElevenLabs hesabı en kötü durum içindir: 1 karakter = 1 kredi. `eleven_v4` genellikle daha az harcar.
- `video:uret` bütçeyi kendisi korur: günde en çok 2 seslendirme, döngüde en çok 85.000
  karakter. Tavan aşılacaksa ses üretmez, durur.
- ElevenLabs'ta yalnızca seslendirme kullanılır; müzik, görsel ve video üretimi kullanılmaz.
- Make'te **üçüncü bir senaryo etkinleştirilemez**. Yeni bir iş gerekirse var olan iki
  senaryodan birine eklenmelidir.
- Sitede yalnızca son 3 videonun MP4'ü tutulur; eskiler YouTube'da kalır (Vercel depolama sınırı).

---

## Otomatik görev için talimat

Bu adım, makale denetlendikten **sonra**, commit'ten **önce** uygulanır. Videodaki bir
hata makalenin yayımlanmasını **engellemez**; nedeni e-postada bildirilir.

### V0. Önceki videoları yazılarına işle

1. `content/video/*.json` içinde olup makale dosyasında `video` alanı **bulunmayan** önceki
   günleri belirle. Yoksa bu adımı atla.
2. `https://asilhukuk.net/api/videolar` adresini oku (`curl -s`; ağ izin vermezse Vercel
   aracı `web_fetch_vercel_url`). Yanıt: `{ "<yazı-id>": "<youtube-id>" }`.
3. Listede bulunan her gün için `npm run video:ekle -- <tarih> <youtube-id>` çalıştır.
   Değişen makale dosyaları günün commit'ine girer.
4. Listede olmayan video için kimlik uydurma. Yayımlandığı günün ertesinde hâlâ yoksa
   e-postada "YouTube'da görünmüyor" diye bildir. Adres okunamıyorsa adımı atla.

### V1. Senaryoyu yaz

Günün makalesini baştan sona oku ve `content/video/<YYYY-MM-DD>.json` dosyasını yaz:

```json
{
    "dateISO": "2026-12-27",
    "articleId": "<makalenin id'si>",
    "title": "Komşu ve Hissedar Davalarında Arabuluculuk Zorunlu mu? | 6325 s. K. 18/B",
    "intro": "İzleyicinin sorusu, bir-iki cümle.\n\nBu videoda … anlatıyorum.",
    "mevzuat": "6325 sayılı Kanun m. 18/A ve 18/B; Türk Medeni Kanunu m. 747",
    "tags": ["arabuluculuk", "geçit hakkı", "ortaklığın giderilmesi"],
    "cover": {
        "title": "Komşunuza hemen dava açabilir misiniz?",
        "tag": "Önce arabulucu",
        "line1": "Arabuluculuk dava şartı",
        "line2": "6325 sayılı Kanun m. 18/B"
    },
    "scenes": [
        {
            "type": "simge",
            "tag": "Soru",
            "chapter": "Soru: Hemen dava açılır mı?",
            "text": "Komşunuzun kazısı duvarınızı çatlattı. Apartmanda alınan bir karara itiraz etmek istiyorsunuz. Hemen dava açabilir misiniz?",
            "items": [
                { "title": "Çatlayan duvar", "icon": "brick-wall", "cue": "Komşunuzun" },
                { "title": "Apartman kararı", "icon": "building-2", "cue": "Apartmanda" }
            ]
        },
        { "type": "tanitim", "text": "Merhaba, ben Avukat Emre Durmuş. Bu videoda, … anlatacağım." },
        {
            "type": "liste",
            "tag": "Kısa cevap",
            "chapter": "Kısa cevap: önce arabulucu",
            "heading": "Önce arabulucu: dört uyuşmazlık",
            "source": "6325 sayılı Kanun m. 18/B",
            "text": "Kısa cevap şu: … Kira uyuşmazlıkları. Ortaklığın giderilmesi.",
            "items": [
                { "title": "Kira uyuşmazlıkları", "cue": "Kira" },
                { "title": "Ortaklığın giderilmesi", "note": "Paylaştırma dahil", "cue": "Ortaklığın" }
            ]
        }
    ]
}
```

**Sahne sırası (6–11 sahne):** `simge` (soru) → `tanitim` → konu sahneleri → `ozet` → `kapanis`.
İlk konu sahnesi soruya **kısa ve net cevabı** verir.

| `type` | Görüntü | Öğe |
|---|---|---|
| `simge` | yan yana simgeler | 1–3, `icon` zorunlu |
| `tanitim` | ad ve fotoğraf (hazır) | yok |
| `liste` | numaralı liste | 1–4, `note` isteğe bağlı |
| `akis` | oklarla bağlı adımlar | 2–3, `icon` zorunlu |
| `vurgu` | büyük tek kelime veya sayı ("Durur", "3 hafta") + `note` | 1–2 |
| `karsilastirma` | iki sütun, `title` + `note` | 2 |
| `ozet` | onay işaretli liste | 2–4 |
| `kapanis` | logo ve blog adresi (hazır) | yok |

- `cue`: öğenin ekrana geleceği an; sahnenin `text` metninde **birebir ve sırayla** geçen
  kısa bir ifade.
- `icon`: lucide simge adı (`node_modules/lucide-react/dist/esm/icons/<ad>.js`).
- `chapter`: YouTube bölüm başlığı; `tanitim` ve `kapanis` dışındaki sahnelere yaz.
- `source`: ekranın altında görünen dayanak; yalnızca makaledeki karar ve maddeler.
- Bölüm zamanları, makale bağlantısı ve karar künyeleri açıklamaya otomatik eklenir;
  `intro` içine yazma.

**`text` (seslendirme) kuralları:**

- Toplam **2.000–2.400 karakter** (en az 1.500, en çok 2.600).
- Konuşur gibi, kısa cümleler; dinleyiciye "siz" de. Virgülleri nefes yeri olarak kullan.
- **Rakam yok:** "iki bin yirmi altı", "yüzde yirmi beş". **Kısaltma yok:** "Türk Borçlar
  Kanunu". Parantez ve Markdown yok. Karar künyesi okuma; daireyi ve yılı söyle.
- `kapanis` metni şu bilgileri içersin: yazının tamamı ve künyeler asilhukuk.net'te;
  "Bu video bilgilendirme amaçlıdır."; her dosya ayrıca değerlendirilir; teşekkür.
- Makalede olmayan hukuki bilgi ekleme. Makaledeki meslek kuralları burada da geçerlidir:
  sonuç vaadi, reklam dili, ücret bilgisi ve "bizi arayın" çağrısı yok.

### V2. Denetle ve sessiz dene

```bash
npm run video:dogrula -- <YYYY-MM-DD>
npm run video:uret -- <YYYY-MM-DD> --taslak
```

Taslak ses üretmez, **kota harcamaz**; çıktısı `/tmp/video-taslak/` altındadır. Videodan
birkaç kare ve kapağı aç, gerçekten bak. Taşan, boş kalan veya yanlış olan sahneyi düzelt.
Metin kesinleşmeden V3'e geçme.

### V3. Üret

```bash
npm run video:uret -- <YYYY-MM-DD>
```

- Aynı metin için ses yalnızca bir kez üretilir; betiği yeniden çalıştırmak kota harcamaz.
- Hata "ElevenLabs hatası 401" veya bağlantı/ağ hatasıysa **yeniden deneme**; videosuz devam et.
- Bütçe veya günlük hak uyarısında sınırı **değiştirme**; videosuz devam et ve e-postada bildir.
- Süre 1:50–3:00 aralığında olmalı. Dışındaysa bile sırf bunun için yeniden seslendirme yapma.

### V4. Commit ve e-posta

- Şu dosyalar makaleyle **aynı commit'e** girer: `content/video/<tarih>.json`,
  `content/video/kota.json`, `public/video/<makale-id>.{mp4,jpg,json}` ve betiğin sildiği eski MP4'ler.
  Video üretilemese de `kota.json` değiştiyse commit'e ekle.
- `public/video/<makale-id>.json` ancak MP4 de hazırsa bulunmalıdır.
- YouTube'a yüklemeyi **sen yapma**; Make saat 10.00'da kendisi yükler.
- E-postaya "Video" bölümü ekle: başlık, süre, `https://asilhukuk.net/video/<makale-id>.mp4`
  ön izleme bağlantısı, "10.00'dan sonra Anlatan Avukat kanalında yayımlanır" notu ve
  `video:dogrula` çıktısındaki kota satırı. Üretilemediyse nedenini yaz.
