import fs from "fs";
import path from "path";
import { ImageResponse } from "next/og";
import { getAllPosts, getPost } from "@/lib/posts";

/**
 * Kendi kapak görseli olmayan yazılar için 1200×630 paylaşım kartı (Open Graph / X).
 * Görseller derleme sırasında üretilir; böylece her yazı sosyal medyada ve arama
 * sonuçlarında aynı genel görsel yerine kendi başlığıyla görünür.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
    return getAllPosts().map((post) => ({ slug: post.id }));
}

const FONT_DIR = path.join(process.cwd(), "assets", "og-fonts");
const font = (file: string) => fs.readFileSync(path.join(FONT_DIR, file));

// Türkçe karakterler (ğ, ş, ı, İ) latin-ext dosyalarında; ikisi birlikte yüklenir.
const fonts = [
    { name: "Playfair", data: font("playfair-display-latin-500-normal.woff"), weight: 500 as const, style: "normal" as const },
    { name: "Playfair", data: font("playfair-display-latin-ext-500-normal.woff"), weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: font("inter-latin-400-normal.woff"), weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: font("inter-latin-ext-400-normal.woff"), weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: font("inter-latin-600-normal.woff"), weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: font("inter-latin-ext-600-normal.woff"), weight: 600 as const, style: "normal" as const },
];

const NAVY = "#0a1529";
const GOLD = "#d2a456";

/** Uzun başlıklarda yazı boyutunu küçültür ki kart taşmasın. */
function titleSize(title: string): number {
    if (title.length > 110) return 46;
    if (title.length > 80) return 54;
    if (title.length > 55) return 62;
    return 70;
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const post = getPost((await params).slug);
    if (!post) return new Response("Bulunamadı", { status: 404 });

    // Türkçe büyük harf (i → İ) için CSS dönüşümü yerine yerel ayarlı dönüşüm kullanılır.
    const label = (post.kind === "ictihat" ? "İçtihat Notu" : post.category).toLocaleUpperCase("tr-TR");

    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: "64px 72px",
                    backgroundColor: NAVY,
                    backgroundImage: "linear-gradient(135deg, #1c3153 0%, #0a1529 55%, #0a1529 100%)",
                    fontFamily: "Inter",
                    color: "#ffffff",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                    <div style={{ width: 56, height: 2, backgroundColor: GOLD }} />
                    <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: 3, color: GOLD }}>
                        {label}
                    </div>
                </div>

                <div
                    style={{
                        display: "flex",
                        fontFamily: "Playfair",
                        fontWeight: 500,
                        fontSize: titleSize(post.title),
                        lineHeight: 1.15,
                        letterSpacing: -0.5,
                        maxWidth: 1040,
                    }}
                >
                    {post.title}
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderTop: "1px solid rgba(210,164,86,0.45)",
                        paddingTop: 28,
                    }}
                >
                    <div style={{ display: "flex", flexDirection: "column" }}>
                        <div style={{ fontFamily: "Playfair", fontSize: 32, fontWeight: 500 }}>Asil Hukuk Bürosu</div>
                        <div style={{ marginTop: 6, fontSize: 22, color: "#c3d0e4" }}>Av. Emre Durmuş · Kartal, İstanbul</div>
                    </div>
                    <div style={{ fontSize: 24, fontWeight: 600, color: GOLD }}>asilhukuk.net</div>
                </div>
            </div>
        ),
        { width: 1200, height: 630, fonts },
    );
}
