import fs from "fs";
import path from "path";
import type { BlogPost, PostVideo } from "@/data/blogPosts";

/**
 * Videosu hazırlanmış ama YouTube kimliği henüz yazıya işlenmemiş günlük yazılar
 * için kapak ve süre bilgisi (`public/video/<yazı-id>.json`). Derlemede okunur.
 */
export function pendingVideo(post: BlogPost): Omit<PostVideo, "youtubeId"> | undefined {
    if (post.video || !post.daily) return undefined;
    try {
        const info = JSON.parse(fs.readFileSync(path.join(process.cwd(), "public", "video", `${post.id}.json`), "utf8"));
        return {
            title: String(info.title).split(" | ")[0],
            poster: `/video/${post.id}.jpg`,
            durationSec: Number(info.durationSec),
            uploadedISO: post.dateISO,
        };
    } catch {
        return undefined;
    }
}
