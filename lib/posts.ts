import fs from "fs";
import path from "path";
import { blogPosts, type BlogPost as RawPost } from "@/data/blogPosts";
import { coverFor } from "@/lib/covers";

/** Yazı ve kategorisine göre atanan konu görseli (bkz. lib/covers.ts). */
export type BlogPost = RawPost & { cover: string };

/**
 * Günlük makaleler `content/makaleler/*.json` dosyalarında, her biri ayrı
 * dosyada tutulur (bkz. docs/otomatik-makaleler.md). Elle yazılan yazılar
 * `data/blogPosts.ts` içinde kalır. Bu modül ikisini birleştirir; dosyalar
 * derleme sırasında okunduğu için yalnızca sunucu bileşenlerinden çağrılmalıdır.
 */

const DAILY_DIR = path.join(process.cwd(), "content", "makaleler");
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

/** "2026-10-05" → "5 Ekim 2026" */
export function formatTrDate(iso: string): string {
    const [y, m, d] = iso.split("-").map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** HTML içerikten yaklaşık okuma süresi (dakikada ~200 kelime). */
function readTime(html: string): string {
    const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.round(words / 200))} dk okuma`;
}

function readDailyPosts(): RawPost[] {
    if (!fs.existsSync(DAILY_DIR)) return [];
    const posts: RawPost[] = [];
    for (const file of fs.readdirSync(DAILY_DIR).filter((f) => f.endsWith(".json")).sort()) {
        try {
            const raw = JSON.parse(fs.readFileSync(path.join(DAILY_DIR, file), "utf8")) as Partial<RawPost>;
            if (!raw.id || !raw.title || !raw.excerpt || !raw.dateISO || !raw.category || !raw.content) {
                console.warn(`[posts] ${file}: zorunlu alan eksik, atlandı`);
                continue;
            }
            posts.push({
                ...raw,
                date: raw.date ?? formatTrDate(raw.dateISO),
                readTime: raw.readTime ?? readTime(raw.content),
                daily: true,
            } as RawPost);
        } catch (error) {
            console.warn(`[posts] ${file}: okunamadı, atlandı`, error);
        }
    }
    return posts;
}

let cache: BlogPost[] | null = null;

/** Tüm yazılar, en yeniden eskiye. Aynı kimlik iki yerde varsa elle yazılan kazanır. */
export function getAllPosts(): BlogPost[] {
    if (cache) return cache;
    const ids = new Set(blogPosts.map((p) => p.id));
    const daily = readDailyPosts().filter((p) => !ids.has(p.id));
    // Aynı günün yazıları dosya adı sırasıyla gelir; ters çevirip kararlı sıralayınca
    // o günün son eklenen yazısı üstte kalır.
    const sorted = [...blogPosts, ...daily.reverse()].sort((a, b) => b.dateISO.localeCompare(a.dateISO));

    const perCategory = new Map<string, number>();
    cache = sorted
        .reverse()
        .map((post) => {
            const order = perCategory.get(post.category) ?? 0;
            perCategory.set(post.category, order + 1);
            return { ...post, cover: coverFor(post.category, post.title, order) };
        })
        .reverse();
    return cache;
}

export function getPost(id: string): BlogPost | undefined {
    return getAllPosts().find((p) => p.id === id);
}

const STOP_WORDS = new Set(
    "ve veya ile için bir bu ne nasıl nedir mi mı mu mü midir kaç hangi olur eder edilir alır gibi daha sonra önce kadar var yok tmk tbk ttk iik cmk tck hmk kanun kanunu yargıtay karar kararı kararları madde dava davası davasında hukuku".split(" ")
);

/** Başlık ve etiketlerdeki ayırt edici sözcükler; ekleri elemek için ilk altı harfe indirilir. */
function terms(post: RawPost): Set<string> {
    const words = [post.title, ...(post.tags ?? [])]
        .join(" ")
        .toLocaleLowerCase("tr-TR")
        .split(/[^a-zçğıöşü0-9]+/)
        .filter((word) => word.length > 2 && !/^\d+$/.test(word) && !STOP_WORDS.has(word));
    return new Set(words.map((word) => word.slice(0, 6)));
}

let termIndex: { byId: Map<string, Set<string>>; weight: Map<string, number> } | null = null;

function getTermIndex() {
    if (termIndex) return termIndex;
    const byId = new Map(getAllPosts().map((post) => [post.id, terms(post)]));
    const count = new Map<string, number>();
    byId.forEach((set) => set.forEach((term) => count.set(term, (count.get(term) ?? 0) + 1)));
    // Az yazıda geçen sözcük (ör. "ecrimi") konuyu daha iyi ayırt eder, ağırlığı yüksektir.
    const weight = new Map(Array.from(count, ([term, n]) => [term, Math.log(byId.size / n)]));
    termIndex = { byId, weight };
    return termIndex;
}

/**
 * Konusu en yakın yazılar: ortak ayırt edici sözcükler, aynı kategoriye küçük bir
 * ek puan, eşitlikte yeni olan. Ortak konusu yoksa aynı kategorinin yenileri gelir.
 */
export function getRelatedPosts(post: BlogPost, limit = 4): BlogPost[] {
    const { byId, weight } = getTermIndex();
    const own = byId.get(post.id) ?? terms(post);
    return getAllPosts()
        .filter((other) => other.id !== post.id)
        .map((other) => {
            let score = other.category === post.category ? 4 : 0;
            byId.get(other.id)?.forEach((term) => {
                if (own.has(term)) score += weight.get(term) ?? 0;
            });
            return { other, score };
        })
        .sort((a, b) => b.score - a.score || b.other.dateISO.localeCompare(a.other.dateISO))
        .slice(0, limit)
        .map(({ other }) => other);
}

/**
 * İstemci bileşenlerine gönderilecek yazı özeti: yalnızca kartta görünen ve
 * aramada kullanılan alanlar. Blog listesi her sayfa görüntülemesinde tüm
 * yazıların özetini taşıdığı için burada karar özetleri, kaynaklar ve SEO
 * metinleri gibi kartta görünmeyen alanlar bilerek gönderilmez (Vercel ISR
 * okumaları sayfa boyutuyla birlikte artar).
 */
export interface PostSummary {
    id: string;
    title: string;
    excerpt: string;
    date: string;
    dateISO: string;
    readTime: string;
    category: string;
    kind?: BlogPost["kind"];
    /** Konu görselinin adı (lib/covers.ts). */
    cover: string;
    /** İncelenen karar sayısı (kartta "N karar incelendi"). */
    decisionCount: number;
    /** LinkedIn paylaşımından aktarılan yazı. */
    fromLinkedIn: boolean;
    /** Aramada başlık, özet ve kategoriye ek olarak taranan metin: etiketler ve karar künyeleri. */
    searchText: string;
}

export function toSummary(post: BlogPost): PostSummary {
    const searchText = [
        ...(post.tags ?? []),
        ...(post.decisions ?? []).map((d) => [d.court, d.esas, d.karar, d.basvuruNo].filter(Boolean).join(" ")),
    ].join(" ");
    return {
        id: post.id,
        title: post.title,
        excerpt: post.excerpt,
        date: post.date,
        dateISO: post.dateISO,
        readTime: post.readTime,
        category: post.category,
        ...(post.kind && { kind: post.kind }),
        cover: post.cover,
        decisionCount: post.decisions?.length ?? 0,
        fromLinkedIn: post.source?.platform === "linkedin",
        searchText,
    };
}
