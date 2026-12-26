import videoConfig from "@/data/video.json";

/**
 * Kanalın herkese açık video akışından (son 15 video) "yazı kimliği → YouTube
 * kimliği" eşlemesi. Eşleme, video açıklamasındaki yazı bağlantısıyla kurulur;
 * bağlantıyı scripts/video-uret.mjs her açıklamaya ekler (bkz. docs/video.md).
 */
const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${videoConfig.kanalId}`;

export function parseChannelFeed(xml: string): Record<string, string> {
    const videos: Record<string, string> = {};
    for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
        const youtubeId = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
        const postId = entry.match(/https:\/\/asilhukuk\.net\/blog\/([a-z0-9-]+)/)?.[1];
        // Akış yeniden eskiye sıralıdır; aynı yazının videosu yenilendiyse en yenisi kalır.
        if (youtubeId && postId && !(postId in videos)) videos[postId] = youtubeId;
    }
    return videos;
}

export async function fetchChannelVideos(): Promise<Record<string, string>> {
    const res = await fetch(FEED_URL, { cache: "no-store", signal: AbortSignal.timeout(6_000) });
    if (!res.ok) throw new Error(`YouTube akışı HTTP ${res.status}`);
    return parseChannelFeed(await res.text());
}
