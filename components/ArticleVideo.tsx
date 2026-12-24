"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Play } from "lucide-react";
import type { PostVideo } from "@/data/blogPosts";

const formatDuration = (sec: number) => `${Math.floor(sec / 60)} dk ${sec % 60} sn`;

/**
 * Yazının video anlatımı. Sayfa açılışında yalnızca sitedeki kapak görseli
 * yüklenir; YouTube'a istek, ziyaretçi oynat düğmesine basınca gider.
 */
export default function ArticleVideo({ video }: { video: PostVideo }) {
    const [started, setStarted] = useState(false);
    const frameRef = useRef<HTMLIFrameElement>(null);

    // Düğme kaybolunca klavye odağı boşa düşmesin.
    useEffect(() => {
        if (started) frameRef.current?.focus({ preventScroll: true });
    }, [started]);

    return (
        <section aria-labelledby="yazinin-videosu" className="mb-10">
            <h2
                id="yazinin-videosu"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-3 flex items-center gap-2"
            >
                <Play className="w-4 h-4" /> Bu yazıyı izleyin
            </h2>
            <div className="relative aspect-video overflow-hidden rounded-xl bg-primary-950 ring-1 ring-gold-500/30">
                {started ? (
                    <iframe
                        ref={frameRef}
                        className="absolute inset-0 h-full w-full"
                        src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0&hl=tr`}
                        title={video.title}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                    />
                ) : (
                    <button
                        type="button"
                        onClick={() => setStarted(true)}
                        aria-label={`Videoyu oynat: ${video.title} (${formatDuration(video.durationSec)})`}
                        className="group absolute inset-0 focus-visible:outline-offset-[-4px]"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={video.poster} alt="" width={1280} height={720} className="h-full w-full object-cover" />
                        <span className="absolute bottom-3 right-3 inline-flex items-center gap-2.5 rounded-full bg-white p-1.5 text-sm font-semibold text-primary-900 transition-colors duration-300 group-hover:bg-gold-100 sm:bottom-4 sm:right-4 sm:pr-4">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-900 text-white">
                                <Play className="ml-0.5 h-4 w-4 fill-current" />
                            </span>
                            <span className="hidden sm:inline">{formatDuration(video.durationSec)}</span>
                        </span>
                    </button>
                )}
            </div>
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
                <span>Video, oynatınca YouTube&apos;dan yüklenir. Seslendirme, Av. Emre Durmuş&apos;un kendi sesi kullanılarak yapay zekâ ile oluşturulmuştur.</span>
            </p>
        </section>
    );
}
