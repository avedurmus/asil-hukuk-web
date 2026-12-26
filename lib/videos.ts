import type { PostVideo } from "@/data/blogPosts";
import { getAllPosts } from "@/lib/posts";
import { pendingVideo } from "@/lib/pendingVideo";

/** Ana sayfadaki video bölümünün bir öğesi. */
export interface HomeVideo extends Omit<PostVideo, "youtubeId"> {
    postId: string;
    category: string;
    /** Video hazır ama kimliği yazıya henüz işlenmediyse yoktur; tarayıcıda /api/videolar'dan tamamlanır. */
    youtubeId?: string;
}

/**
 * Videosu olan yazılar, en yeniden eskiye. `count` yayımlanmış videoları sayar;
 * bekleyen günün videosu bunlara eklenir. Yalnızca sunucu bileşenlerinden çağrılmalıdır.
 */
export function getHomeVideos(count: number): HomeVideo[] {
    const videos: HomeVideo[] = [];
    let published = 0;
    for (const post of getAllPosts()) {
        const video: (Omit<PostVideo, "youtubeId"> & { youtubeId?: string }) | undefined = post.video ?? pendingVideo(post);
        if (!video) continue;
        videos.push({ ...video, postId: post.id, category: post.category });
        if (video.youtubeId && ++published === count) break;
    }
    return videos;
}
