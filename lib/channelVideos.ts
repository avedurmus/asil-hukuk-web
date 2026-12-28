import videoConfig from "@/data/video.json";

/**
 * Kanalın son videolarından "yazı kimliği → YouTube kimliği" eşlemesi. Eşleme,
 * video açıklamasındaki yazı bağlantısıyla kurulur; bağlantıyı
 * scripts/video-uret.mjs her açıklamaya ekler (bkz. docs/video.md).
 *
 * Önce herkese açık akış okunur. Akış yanıt vermezse ve YOUTUBE_API_KEY tanımlıysa
 * YouTube Data API kullanılır (istek başına 1 birim; ücretsiz sınır günde 10.000).
 */
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${videoConfig.kanalId}`;

// Kanalın "yüklenenler" listesi: kanal kimliğinin UC öneki UU olur.
const UPLOADS_ID = videoConfig.kanalId.replace(/^UC/, "UU");
const API_URL = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${UPLOADS_ID}`;

interface ChannelVideo {
    youtubeId?: string;
    text: string;
    published: string;
}

/** Aynı yazının videosu yenilendiyse en yenisi kalır. */
function mapByPost(items: ChannelVideo[]): Record<string, string> {
    const videos: Record<string, string> = {};
    for (const { youtubeId, text } of [...items].sort((a, b) => b.published.localeCompare(a.published))) {
        const postId = text.match(/https:\/\/asilhukuk\.net\/blog\/([a-z0-9-]+)/)?.[1];
        if (youtubeId && /^[\w-]{11}$/.test(youtubeId) && postId && !(postId in videos)) videos[postId] = youtubeId;
    }
    return videos;
}

export function parseChannelFeed(xml: string): Record<string, string> {
    return mapByPost(
        [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => ({
            youtubeId: entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1],
            text: entry,
            published: entry.match(/<published>([^<]+)<\/published>/)?.[1] ?? "",
        })),
    );
}

interface PlaylistItems {
    items?: { snippet?: { description?: string; publishedAt?: string; resourceId?: { videoId?: string } } }[];
}

export function parsePlaylistItems(data: PlaylistItems): Record<string, string> {
    return mapByPost(
        (data.items ?? []).map(({ snippet }) => ({
            youtubeId: snippet?.resourceId?.videoId,
            text: snippet?.description ?? "",
            published: snippet?.publishedAt ?? "",
        })),
    );
}

async function fetchFromFeed(): Promise<Record<string, string>> {
    const res = await fetch(FEED_URL, { cache: "no-store", signal: AbortSignal.timeout(4_000) });
    if (!res.ok) throw new Error(`YouTube akışı HTTP ${res.status}`);
    return parseChannelFeed(await res.text());
}

async function fetchFromApi(key: string): Promise<Record<string, string>> {
    // Anahtar adreste değil başlıkta gider; hata kayıtlarına düşmez.
    const res = await fetch(API_URL, { cache: "no-store", headers: { "X-Goog-Api-Key": key }, signal: AbortSignal.timeout(5_000) });
    if (!res.ok) throw new Error(`YouTube API HTTP ${res.status}`);
    return parsePlaylistItems(await res.json());
}

export async function fetchChannelVideos(): Promise<Record<string, string>> {
    try {
        return await fetchFromFeed();
    } catch (error) {
        const key = process.env.YOUTUBE_API_KEY?.trim();
        if (!key) throw error;
        console.warn("[videolar] akış okunamadı, YouTube API kullanılıyor:", error instanceof Error ? error.message : error);
        return fetchFromApi(key);
    }
}
