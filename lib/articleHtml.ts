/** Yazı gövdesindeki (HTML metin) başlıklardan içindekiler listesi ve özet üretir. */

export interface ArticleHeading {
    id: string;
    text: string;
}

const TR: Record<string, string> = { ı: "i", ğ: "g", ü: "u", ş: "s", ö: "o", ç: "c", â: "a", î: "i", û: "u" };

function slugify(text: string): string {
    return text
        .toLocaleLowerCase("tr-TR")
        .replace(/[ığüşöçâîû]/g, (ch) => TR[ch])
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 70)
        .replace(/-+$/, "");
}

/** HTML etiketlerini ve sık kullanılan karakter kodlarını kaldırıp düz metin döndürür. */
export function htmlToText(html: string): string {
    return html
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .replace(/ ([.,;:!?)])/g, "$1")
        .trim();
}

/**
 * Ara başlıklara (H2) bağlantı verilebilir kimlik ekler. "b-" öneki, sayfadaki
 * `kaynaklar`, `ilgili-yazilar` gibi sabit kimliklerle çakışmayı önler.
 */
export function withHeadingIds(html: string): { html: string; headings: ArticleHeading[] } {
    const headings: ArticleHeading[] = [];
    const used = new Set<string>();
    const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (match, attrs: string | undefined, inner: string) => {
        const text = htmlToText(inner);
        if (!text) return match;
        const existing = attrs?.match(/\sid="([^"]+)"/)?.[1];
        let id = existing ?? `b-${slugify(text)}`;
        for (let n = 2; !existing && used.has(id); n++) id = `b-${slugify(text)}-${n}`;
        used.add(id);
        headings.push({ id, text });
        return existing ? match : `<h2${attrs ?? ""} id="${id}">${inner}</h2>`;
    });
    return { html: out, headings };
}

/** Yazının başındaki "Özetle" kutusunun düz metni; kutu yoksa undefined. */
export function summaryText(html: string): string | undefined {
    const box = html.match(/<div class="ictihat-ilke">([\s\S]*?)<\/div>/)?.[1];
    if (!box) return undefined;
    const text = htmlToText(box);
    return /^(Özetle|Kısaca|Özet)\s*:?/i.test(text) ? text.replace(/^(Özetle|Kısaca|Özet)\s*:?\s*/i, "") : undefined;
}
