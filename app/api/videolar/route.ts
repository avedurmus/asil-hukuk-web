import { fetchChannelVideos } from "@/lib/channelVideos";

export const dynamic = "force-dynamic";

/**
 * Yeni yazıların YouTube videolarını verir: { "<yazı-id>": "<youtube-id>" }.
 * Yanıt CDN'de 15 dakika tutulur; YouTube'a ziyaretçi sayısı kadar istek gitmez.
 */
export async function GET() {
    try {
        return Response.json(await fetchChannelVideos(), {
            headers: { "Cache-Control": "public, max-age=0, s-maxage=900, stale-while-revalidate=86400" },
        });
    } catch (error) {
        console.error("[videolar]", error);
        return Response.json({}, { status: 503, headers: { "Cache-Control": "public, max-age=0, s-maxage=60" } });
    }
}
