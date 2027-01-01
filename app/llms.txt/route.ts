import { blogTopics, topicPath } from "@/lib/categories";
import { getAllPosts } from "@/lib/posts";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { siteContent } from "@/data/siteContent";

export const dynamic = "force-static";

/** Son yazı sayısı; tüm yazılar konu sayfalarından ve site haritasından bulunur. */
const RECENT = 30;

/**
 * Yapay zekâ araçları için sitenin kısa özeti (llmstxt.org biçimi). Yerleşik bir
 * standart değildir ve arama sıralamasını etkilemez; sitenin ana sayfalarını tek
 * yerde, düz metin olarak toplar. Site verisinden üretildiği için elle güncellenmez.
 */
export function GET() {
    const link = (title: string, path: string, note?: string) => `- [${title}](${SITE_URL}${path})${note ? `: ${note}` : ""}`;
    const body = [
        `# ${SITE_NAME}`,
        "",
        `> ${siteContent.about.description}`,
        "",
        "- Avukat ve arabulucu: Av. Emre Durmuş (İstanbul Barosu; Adalet Bakanlığı'na kayıtlı arabulucu)",
        `- Adres: ${siteContent.contact.address}`,
        `- Telefon: ${siteContent.contact.phone}`,
        `- E-posta: ${siteContent.contact.email}`,
        "- Dil: Türkçe. Yazılar Türk hukukuna ilişkin genel bilgidir, hukuki danışmanlık yerine geçmez.",
        "- Yazılarda yayın ve güncelleme tarihi ile dayanılan kanun maddeleri ve kararlar belirtilir.",
        "",
        "## Büro",
        "",
        link("Hakkımızda", "/hakkimizda", "Av. Emre Durmuş ve çalışma anlayışı"),
        link("İletişim", "/iletisim", "adres, telefon, çalışma saatleri"),
        link("Randevu", "/randevu", "online randevu talebi"),
        "",
        "## Çalışma alanları",
        "",
        ...siteContent.services.map((s) => link(s.title, `/calisma-alanlarimiz/${s.id}`, s.description)),
        "",
        "## Rehberler ve sık sorulan sorular",
        "",
        link("Sıkça Sorulan Sorular", "/sss", "kısa cevap ve kanun maddeleriyle ayrıntısı"),
        link("Kentsel Dönüşüm Rehberi", "/kentsel-donusum-rehberi", "6306 sayılı Kanun'a göre adım adım süreç"),
        "",
        "## Konulara göre hukuk yazıları",
        "",
        ...blogTopics.map((t) => link(t.name, topicPath(t), t.seoDescription)),
        "",
        "## Son yazılar",
        "",
        ...getAllPosts().slice(0, RECENT).map((p) => link(p.title, `/blog/${p.id}`, p.dateISO)),
        "",
        "## Diğer",
        "",
        link("Site haritası", "/sitemap.xml"),
        link("RSS", "/blog/rss.xml"),
        "",
    ].join("\n");
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
