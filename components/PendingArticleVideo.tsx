"use client";

import { useEffect, useState } from "react";
import ArticleVideo from "@/components/ArticleVideo";
import type { PostVideo } from "@/data/blogPosts";

/**
 * Yazı sabah, videosu 10.00'da yayımlanır. Bu bileşen videoyu kanalda bulunca
 * oynatıcıyı gösterir; bulunana kadar (veya bulunamazsa) hiçbir şey çizmez.
 */
export default function PendingArticleVideo({ postId, video }: { postId: string; video: Omit<PostVideo, "youtubeId"> }) {
    const [youtubeId, setYoutubeId] = useState<string>();

    useEffect(() => {
        const controller = new AbortController();
        fetch("/api/videolar", { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : {}))
            .then((videos: Record<string, string>) => setYoutubeId(videos[postId]))
            .catch(() => undefined);
        return () => controller.abort();
    }, [postId]);

    return youtubeId ? <ArticleVideo video={{ ...video, youtubeId }} /> : null;
}
