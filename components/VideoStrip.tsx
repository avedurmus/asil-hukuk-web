"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import YouTubePlayer, { formatVideoDuration, posterSrc } from "@/components/YouTubePlayer";
import type { HomeVideo } from "@/lib/videos";

type ReadyVideo = HomeVideo & { youtubeId: string };

/**
 * Ana sayfada, son eklenen yazıların altında yayınlanan videolar: büyük oynatıcı
 * ve yanında son videoların listesi. Listeden seçilen video oynatıcıda başlar.
 * Günün videosu kanala yüklenince (bkz. docs/video.md) yeni dağıtım yapılmadan
 * listenin başına gelir.
 */
export default function VideoStrip({ videos, count, channelUrl }: { videos: HomeVideo[]; count: number; channelUrl: string }) {
    const [found, setFound] = useState<Record<string, string>>({});
    const [playing, setPlaying] = useState<string>();
    const waiting = videos.some((video) => !video.youtubeId);

    useEffect(() => {
        if (!waiting) return;
        const controller = new AbortController();
        fetch("/api/videolar", { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : {}))
            .then(setFound)
            .catch(() => undefined);
        return () => controller.abort();
    }, [waiting]);

    const ready = videos
        .map((video) => ({ ...video, youtubeId: video.youtubeId ?? found[video.postId] }))
        .filter((video): video is ReadyVideo => Boolean(video.youtubeId))
        .slice(0, count);
    if (ready.length === 0) return null;
    const current = ready.find((video) => video.postId === playing) ?? ready[0];

    return (
        <section aria-labelledby="videolar" className="bg-ivory-100 pb-14 pt-2 dark:bg-slate-950 lg:pb-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-center justify-between gap-4">
                    <h2 id="videolar" className="eyebrow">
                        Hukuk videoları
                    </h2>
                    <a
                        href={channelUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary-900 hover:text-gold-700 dark:text-slate-100 dark:hover:text-gold-400"
                    >
                        Tüm videolar
                        <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                </div>

                <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                    <div className="min-w-0 lg:col-span-7">
                        <YouTubePlayer
                            video={current}
                            started={playing === current.postId}
                            onStart={() => setPlaying(current.postId)}
                            lazy
                        />
                        <p className="mt-4 font-serif text-xl leading-snug text-slate-900 dark:text-slate-100">{current.title}</p>
                        <Link prefetch={false}
                            href={`/blog/${current.postId}`}
                            className="group mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-800 hover:text-gold-700 dark:text-gold-400 dark:hover:text-gold-300"
                        >
                            Yazının tamamını okuyun
                            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Link>
                    </div>

                    <ul className="min-w-0 divide-y divide-slate-200/80 dark:divide-slate-800 lg:col-span-5">
                        {ready.map((video) => {
                            const active = video.postId === current.postId;
                            return (
                                <li key={video.postId} className="py-3 first:pt-0 last:pb-0">
                                    <button
                                        type="button"
                                        onClick={() => setPlaying(video.postId)}
                                        aria-current={active ? "true" : undefined}
                                        aria-label={`Videoyu oynat: ${video.title} (${formatVideoDuration(video.durationSec)})`}
                                        className="group flex w-full items-center gap-4 text-left"
                                    >
                                        <span className={`block aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-primary-950 sm:w-32 ${active ? "ring-2 ring-gold-500" : ""}`}>
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={posterSrc(video.poster)} alt="" width={1280} height={720} loading="lazy" decoding="async" className="h-full w-full object-cover" />
                                        </span>
                                        <span className="min-w-0">
                                            <span className={`line-clamp-2 text-[15px] font-semibold leading-snug transition-colors group-hover:text-gold-700 dark:group-hover:text-gold-300 ${active ? "text-gold-700 dark:text-gold-400" : "text-slate-900 dark:text-slate-100"}`}>
                                                {video.title}
                                            </span>
                                            <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                                                {video.category} · {formatVideoDuration(video.durationSec)}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
