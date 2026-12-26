"use client";

import { useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import YouTubePlayer from "@/components/YouTubePlayer";
import type { PostVideo } from "@/data/blogPosts";

/** Yazının video anlatımı; yazı sayfasının başında gösterilir. */
export default function ArticleVideo({ video }: { video: PostVideo }) {
    const [started, setStarted] = useState(false);

    return (
        <section aria-labelledby="yazinin-videosu" className="mb-10">
            <h2
                id="yazinin-videosu"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-3 flex items-center gap-2"
            >
                <Play className="w-4 h-4" /> Bu yazıyı izleyin
            </h2>
            <YouTubePlayer video={video} started={started} onStart={() => setStarted(true)} />
            <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <a
                    href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary-800 dark:text-gold-400 hover:underline font-medium"
                >
                    YouTube&apos;da izleyin
                    <ExternalLink className="w-3 h-3" />
                </a>
                <span>Video, oynatınca YouTube&apos;dan yüklenir.</span>
            </p>
        </section>
    );
}
