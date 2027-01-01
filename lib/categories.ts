import type { FAQCategoryId } from "@/data/faq";

/**
 * Blog konu sayfaları: /blog/kategori/<slug>.
 *
 * Blog listesi yalnızca ilk 24 yazıyı HTML'e basar; kalanlar düğmeyle açılır.
 * Konu sayfaları her yazıya sunucuda üretilmiş gerçek bir bağlantı verir, böylece
 * arama motorları ve yapay zekâ tarayıcıları eski yazılara da ulaşır. Çok az
 * yazısı olan kategoriler tek sayfada birleşir.
 *
 * Yeni bir kategori eklenirse buraya da eklenmelidir; unutulursa
 * `npm run seo:dogrula` bağlantısız kalan yazıları bildirir.
 */
export interface BlogTopic {
    slug: string;
    /** Sayfa başlığında (H1), menülerde ve konum çubuğunda görünen ad. */
    name: string;
    /** Sayfada listelenen `post.category` değerleri. */
    categories: string[];
    /** Arama sonucu başlığı (≤52 karakter; sonuna "| Asil Hukuk" eklenir). */
    seoTitle: string;
    /** Arama sonucu açıklaması (≤158 karakter). */
    seoDescription: string;
    /** Sayfanın başındaki, konuyu doğrudan anlatan kısa metin. */
    intro: string;
    /** İlgili çalışma alanı sayfası (data/services.ts). */
    serviceId?: string;
    faqCategories: FAQCategoryId[];
    /** Başlık alanındaki konu görseli (lib/covers.ts). */
    cover: string;
}

export const blogTopics: BlogTopic[] = [
    {
        slug: "aile-hukuku",
        name: "Aile Hukuku Yazıları",
        categories: ["Aile Hukuku"],
        seoTitle: "Aile Hukuku Yazıları: Boşanma, Nafaka, Velayet",
        seoDescription:
            "Boşanma, nafaka, velayet, mal paylaşımı, ziynet ve tazminat hakkında Yargıtay kararlarına dayanan aile hukuku yazıları ve sık sorulan sorular.",
        intro: "Aile hukuku; boşanma, nafaka, velayet, mal rejiminin tasfiyesi, ziynet eşyası ve soybağı gibi konuları kapsar. Temel kaynağı 4721 sayılı Türk Medeni Kanunu'dur; davalara aile mahkemeleri bakar. Aşağıdaki yazılar, bu konularda en çok sorulan soruları kanun maddeleri ve Yargıtay kararlarıyla cevaplar.",
        serviceId: "bosanma-ve-aile-hukuku",
        faqCategories: ["Aile Hukuku"],
        cover: "aile-1",
    },
    {
        slug: "gayrimenkul-hukuku",
        name: "Gayrimenkul ve Kira Hukuku Yazıları",
        categories: ["Gayrimenkul Hukuku"],
        seoTitle: "Kira, Tahliye ve Tapu: Gayrimenkul Hukuku Yazıları",
        seoDescription:
            "Kira artışı, tahliye, tapu iptali, önalım, kat mülkiyeti ve kentsel dönüşüm hakkında Yargıtay kararlarına dayanan gayrimenkul hukuku yazıları.",
        intro: "Gayrimenkul hukuku; kira ve tahliye, tapu, önalım, ecrimisil, kat mülkiyeti ve kentsel dönüşüm uyuşmazlıklarını kapsar. Kira, ortaklığın giderilmesi, kat mülkiyeti ve komşuluk uyuşmazlıklarında dava açmadan önce arabulucuya başvurmak kural olarak zorunludur. Aşağıdaki yazılar güncel kanun metinlerine ve Yargıtay kararlarına dayanır.",
        serviceId: "gayrimenkul-hukuku",
        faqCategories: ["Gayrimenkul ve Kira Hukuku", "Kentsel Dönüşüm"],
        cover: "gayrimenkul-1",
    },
    {
        slug: "is-hukuku",
        name: "İş Hukuku Yazıları",
        categories: ["İş Hukuku"],
        seoTitle: "İş Hukuku Yazıları: Tazminat, İşe İade, Mesai",
        seoDescription:
            "Kıdem ve ihbar tazminatı, işe iade, fazla mesai, yıllık izin ve iş kazası hakkında Yargıtay kararlarına dayanan iş hukuku yazıları.",
        intro: "İş hukuku; kıdem ve ihbar tazminatı, işe iade, fazla mesai, yıllık izin ve iş kazası gibi işçi ile işveren arasındaki uyuşmazlıkları düzenler. İşçilik alacağı ve işe iade taleplerinde önce arabulucuya başvurmak dava şartıdır. Aşağıdaki yazılar hakların şartlarını, ispat yükünü ve süreleri kararlarla açıklar.",
        serviceId: "is-ve-sosyal-guvenlik-hukuku",
        faqCategories: ["İş Hukuku"],
        cover: "is-1",
    },
    {
        slug: "ceza-hukuku",
        name: "Ceza Hukuku Yazıları",
        categories: ["Ceza Hukuku"],
        seoTitle: "Ceza Hukuku Yazıları: Soruşturma, Dava ve HAGB",
        seoDescription:
            "Dolandırıcılık, tehdit, hakaret, yaralama, uzlaştırma, HAGB ve adli sicil hakkında Yargıtay kararlarına dayanan ceza hukuku yazıları.",
        intro: "Ceza hukuku; suçların unsurlarını ve cezalarını (5237 sayılı TCK) ile soruşturma ve yargılama usulünü (5271 sayılı CMK) kapsar. Şikâyet, itiraz ve istinaf sürelerinin kaçırılması çoğu zaman telafi edilemez. Aşağıdaki yazılar suç tiplerini, uzlaştırma ve etkin pişmanlık gibi kurumları kararlarla anlatır.",
        serviceId: "ceza-hukuku",
        faqCategories: ["Ceza Hukuku"],
        cover: "ceza-3",
    },
    {
        slug: "ticaret-hukuku",
        name: "Ticaret ve Şirketler Hukuku Yazıları",
        categories: ["Ticaret Hukuku"],
        seoTitle: "Ticaret Hukuku Yazıları: Şirket, Çek ve Alacak",
        seoDescription:
            "Limited ve anonim şirket, ortaklıktan çıkma, çek ve senet, ticari satış ve cezai şart hakkında Yargıtay kararlarına dayanan ticaret hukuku yazıları.",
        intro: "Ticaret hukuku; şirketleri, ortaklar arasındaki ilişkileri, kıymetli evrakı, ticari satışı ve haksız rekabeti düzenler. Temel kaynağı 6102 sayılı Türk Ticaret Kanunu'dur. Konusu para alacağı olan ticari davalarda önce arabulucuya başvurmak dava şartıdır (TTK m. 5/A).",
        serviceId: "ticaret-ve-sirketler-hukuku",
        faqCategories: ["İcra ve Ticaret Hukuku"],
        cover: "ticaret-1",
    },
    {
        slug: "icra-hukuku",
        name: "İcra Hukuku Yazıları",
        categories: ["İcra Hukuku"],
        seoTitle: "İcra Hukuku Yazıları: İtiraz, Haciz ve Satış",
        seoDescription:
            "Ödeme emrine itiraz, maaş ve ev haczi, menfi tespit, istirdat ve icra satışı hakkında Yargıtay kararlarına dayanan icra hukuku yazıları.",
        intro: "İcra hukuku, ödenmeyen alacağın devlet eliyle tahsilini ve borçlunun bu takibe karşı haklarını düzenler (2004 sayılı İİK). Süreler kısadır: ilamsız takipte ödeme emrine itiraz süresi yedi gün, kambiyo takibinde beş gündür. Aşağıdaki yazılar itiraz, haciz, satış ve menfi tespit konularını açıklar.",
        serviceId: "icra-hukuku",
        faqCategories: ["İcra ve Ticaret Hukuku"],
        cover: "icra-1",
    },
    {
        slug: "miras-hukuku",
        name: "Miras Hukuku Yazıları",
        categories: ["Miras Hukuku"],
        seoTitle: "Miras Hukuku Yazıları: Saklı Pay, Vasiyet, Ret",
        seoDescription:
            "Miras paylaşımı, saklı pay ve tenkis, muris muvazaası, vasiyetname ve mirasın reddi hakkında Yargıtay kararlarına dayanan miras hukuku yazıları.",
        intro: "Miras hukuku; kimlerin mirasçı olduğunu, mirasın nasıl paylaşılacağını, saklı payı, vasiyetnameyi ve mirasın reddini düzenler (TMK m. 495 ve devamı). Mirasın reddi için süre üç aydır. Aşağıdaki yazılar tenkis, muris muvazaası ve denkleştirme gibi konuları kararlarla açıklar.",
        serviceId: "miras-hukuku",
        faqCategories: ["Miras Hukuku"],
        cover: "miras-2",
    },
    {
        slug: "arabuluculuk",
        name: "Arabuluculuk Yazıları",
        categories: ["Arabuluculuk"],
        seoTitle: "Arabuluculuk Yazıları: Zorunlu Başvuru ve Süreç",
        seoDescription:
            "Zorunlu ve ihtiyari arabuluculuk, son tutanak, toplantıya katılmama, anlaşma belgesi ve süreler hakkında karar ve kanuna dayanan yazılar.",
        intro: "Arabuluculuk, tarafların tarafsız bir arabulucu eşliğinde uyuşmazlığı mahkemeye gitmeden çözmesidir (6325 sayılı Kanun). İş, ticari alacak, tüketici ve kira uyuşmazlıklarının çoğunda dava açmadan önce arabulucuya başvurmak dava şartıdır. Aşağıdaki yazılar başvuruyu, son tutanağı ve anlaşma belgesini anlatır.",
        serviceId: "arabuluculuk",
        faqCategories: [],
        cover: "arabuluculuk-1",
    },
    {
        slug: "genel",
        name: "Anayasa Hukuku ve Genel Konular",
        categories: ["Anayasa Hukuku", "Genel"],
        seoTitle: "Anayasa Hukuku ve Genel Hukuk Yazıları",
        seoDescription:
            "Anayasa Mahkemesi kararları, makul sürede yargılanma, avukatla çalışma ve dava süreci hakkında genel hukuk yazıları.",
        intro: "Bu sayfada Anayasa Mahkemesi'ne bireysel başvuru, makul sürede yargılanma hakkı ve avukatla çalışma gibi tek bir hukuk dalına sığmayan konulardaki yazılar yer alır.",
        faqCategories: ["Genel"],
        cover: "genel-1",
    },
];

export const topicPath = (topic: BlogTopic): string => `/blog/kategori/${topic.slug}`;

/** Yazının kategorisine karşılık gelen konu sayfası. */
export function topicForCategory(category: string): BlogTopic | undefined {
    return blogTopics.find((topic) => topic.categories.includes(category));
}
