"use client";

import { useEffect, useRef } from "react";
import { Play } from "lucide-react";
import type { PostVideo } from "@/data/blogPosts";

export const formatVideoDuration = (sec: number) => `${Math.floor(sec / 60)} dk ${sec % 60} sn`;

/**
 * Kapağın ekranda kullanılan adresi. Günlük videoların JPEG kapakları derlemede küçük
 * WebP kopyalara çevrilir (scripts/og-uret.mjs); kopya yalnızca derlenmiş sitede vardır.
 */
export const posterSrc = (poster: string) =>
    process.env.NODE_ENV === "production" ? poster.replace(/^\/video\/(.+)\.jpg$/, "/og/video/$1.webp") : poster;

/**
 * 16:9 YouTube oynatıcısı. Başlatılana kadar yalnızca sitedeki kapak görseli
 * görünür; YouTube'a istek, ziyaretçi oynat düğmesine basınca gider.
 */
export default function YouTubePlayer({
    video,
    started,
    onStart,
    lazy = false,
}: {
    video: PostVideo;
    started: boolean;
    onStart: () => void;
    /** Kapak ekranın altında kalıyorsa görünene kadar indirilmez. */
    lazy?: boolean;
}) {
    const frameRef = useRef<HTMLIFrameElement>(null);

    // Düğme kaybolunca klavye odağı boşa düşmesin.
    useEffect(() => {
        if (started) frameRef.current?.focus({ preventScroll: true });
    }, [started, video.youtubeId]);

    return (
        <div className="relative aspect-video overflow-hidden rounded-xl bg-primary-950 ring-1 ring-gold-500/30">
            {started ? (
                <iframe
                    key={video.youtubeId}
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
                    onClick={onStart}
                    aria-label={`Videoyu oynat: ${video.title} (${formatVideoDuration(video.durationSec)})`}
                    className="group absolute inset-0 focus-visible:outline-offset-[-4px]"
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={posterSrc(video.poster)}
                        alt=""
                        width={1280}
                        height={720}
                        loading={lazy ? "lazy" : undefined}
                        className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 right-3 inline-flex items-center gap-2.5 rounded-full bg-white p-1.5 text-sm font-semibold text-primary-900 transition-colors duration-300 group-hover:bg-gold-100 sm:bottom-4 sm:right-4 sm:pr-4">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-900 text-white">
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                        </span>
                        <span className="hidden sm:inline">{formatVideoDuration(video.durationSec)}</span>
                    </span>
                </button>
            )}
        </div>
    );
}
