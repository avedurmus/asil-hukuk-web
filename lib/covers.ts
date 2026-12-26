/**
 * Konu görselleri: `public/images/konu/<ad>-1280.webp` ve `<ad>-640.webp`.
 * Hepsi aynı lacivert–altın üslupta, insan ve yazı içermeyen görsellerdir; ana konu
 * sağda, solda metin için koyu boşluk vardır. Yazılara, çalışma alanlarına ve
 * paylaşım kartlarına (scripts/og-uret.mjs) buradan dağıtılır.
 */

/** Kategoriye göre dönüşümlü kullanılan görseller. */
const CATEGORY_COVERS: Record<string, string[]> = {
    "Aile Hukuku": ["aile-1", "aile-2", "aile-3"],
    "İş Hukuku": ["is-1", "is-2", "is-3"],
    "Ceza Hukuku": ["ceza-3", "ceza-1", "ceza-2"],
    "Gayrimenkul Hukuku": ["gayrimenkul-1", "gayrimenkul-2", "gayrimenkul-3"],
    "Ticaret Hukuku": ["ticaret-1", "ticaret-2", "ticaret-3"],
    "Miras Hukuku": ["miras-1", "miras-2", "miras-3"],
    "İcra Hukuku": ["icra-1", "icra-2", "icra-3"],
    Arabuluculuk: ["arabuluculuk-1", "arabuluculuk-2", "arabuluculuk-3"],
    "Anayasa Hukuku": ["anayasa-1"],
    Genel: ["genel-1"],
};

/** Başlığı belirgin bir konuya işaret eden yazılarda sıra yerine konuya uyan görsel seçilir. */
const TITLE_COVERS: Record<string, [RegExp, string][]> = {
    "Aile Hukuku": [
        [/mal kaç|devret/i, "mal-kacirma"],
        [/velayet|çocu|iştirak/i, "aile-2"],
        [/anlaşmalı|protokol/i, "aile-3"],
    ],
    "İş Hukuku": [
        [/işe iade|işten (çık|at)|istifa|fesih|kod 29/i, "is-2"],
        [/fazla mesai|süre|yıllık izin|zamanaşımı|iş günü/i, "is-3"],
        [/iş kazası|meslek hastalığı|taşeron/i, "is-1"],
    ],
    "Gayrimenkul Hukuku": [[/kira|tahliye|ev sahibi/i, "gayrimenkul-3"]],
    "Miras Hukuku": [[/vasiyet/i, "miras-1"]],
};

/** `order`, yazının kendi kategorisindeki (eskiden yeniye) sırasıdır; yeni yazı eklenince eskilerin görseli değişmez. */
export function coverFor(category: string, title: string, order: number): string {
    const byTitle = TITLE_COVERS[category]?.find(([pattern]) => pattern.test(title));
    // Aynı konuda art arda gelen yazılar tek görsele sıkışmasın: konu eşleşmesi her üç yazıdan ikisinde uygulanır.
    if (byTitle && order % 3 !== 2) return byTitle[1];
    const covers = CATEGORY_COVERS[category] ?? CATEGORY_COVERS.Genel;
    return covers[order % covers.length];
}

/** Çalışma alanı sayfaları ve kartları (data/services.ts kimlikleri). */
const SERVICE_COVERS: Record<string, string> = {
    "bosanma-ve-aile-hukuku": "aile-1",
    "ceza-hukuku": "ceza-3",
    "ticaret-ve-sirketler-hukuku": "ticaret-1",
    "icra-hukuku": "icra-1",
    "gayrimenkul-hukuku": "gayrimenkul-1",
    "miras-hukuku": "miras-2",
    "is-ve-sosyal-guvenlik-hukuku": "is-1",
    arabuluculuk: "arabuluculuk-1",
};

export const serviceCover = (serviceId: string): string => SERVICE_COVERS[serviceId] ?? "genel-1";

export const coverSrc = (cover: string, width: 640 | 1280 = 640): string => `/images/konu/${cover}-${width}.webp`;
