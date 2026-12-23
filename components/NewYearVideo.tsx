"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

const VIDEO = "/video/hos-geldin-2027";

/**
 * Ana sayfada, Hero'nun altında yeni yıl videosu. Dönemsel bir bölümdür:
 * `until` anından sonra gösterilmez. Sayfa statik üretildiği için süre hem
 * derlemede (app/page.tsx) hem de burada, ziyaretçinin tarayıcısında denetlenir;
 * böylece o tarihten sonra yeni dağıtım yapılmasa da bölüm kendiliğinden kalkar.
 *
 * Video yalnızca oynatma düğmesine basılınca indirilir (preload="none");
 * sayfa açılışında sadece kapak görseli yüklenir.
 */
export default function NewYearVideo({ until }: { until: string }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [started, setStarted] = useState(false);
    const [expired, setExpired] = useState(false);

    useEffect(() => {
        setExpired(Date.now() >= Date.parse(until));
    }, [until]);

    if (expired) return null;

    const play = () => {
        const video = videoRef.current;
        if (!video) return;
        setStarted(true);
        // Düğme kaybolunca klavye odağı boşa düşmesin.
        video.focus({ preventScroll: true });
        // Tarayıcı oynatmayı reddederse görünür hâle gelen denetimlerden başlatılabilir.
        video.play().catch(() => undefined);
    };

    return (
        <section aria-labelledby="yeni-yil-videosu" className="border-t border-slate-200/70 bg-ivory-100 py-10 dark:border-slate-800 dark:bg-slate-950">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid overflow-hidden rounded-2xl bg-primary-950 shadow-elegant ring-1 ring-gold-500/30 lg:grid-cols-12 lg:items-center">
                    <div className="relative aspect-video bg-primary-950 lg:col-span-8">
                        <video
                            ref={videoRef}
                            className="h-full w-full focus-visible:outline-offset-[-2px]"
                            poster={`${VIDEO}.webp`}
                            preload="none"
                            playsInline
                            controls={started}
                            tabIndex={started ? 0 : -1}
                            aria-label="Asil Hukuk Bürosu 2027 yeni yıl videosu"
                        >
                            <source src={`${VIDEO}.mp4`} type="video/mp4" />
                            <track kind="captions" src={`${VIDEO}.vtt`} srcLang="tr" label="Türkçe" />
                            Tarayıcınız video oynatmayı desteklemiyor.
                        </video>
                        {!started && (
                            <button
                                type="button"
                                onClick={play}
                                aria-label="Yeni yıl videosunu oynat (58 saniye, sesli)"
                                className="group absolute inset-0 flex items-end p-3 focus-visible:outline-offset-[-4px] sm:p-5"
                            >
                                <span className="inline-flex items-center gap-2.5 rounded-full bg-white p-1.5 text-sm font-semibold text-primary-900 transition-colors duration-300 group-hover:bg-gold-100 sm:pr-4">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-900 text-white">
                                        <Play className="ml-0.5 h-4 w-4 fill-current" />
                                    </span>
                                    {/* Dar ekranda yazı kapaktaki "2027"yi örtmesin diye yalnızca simge kalır. */}
                                    <span className="hidden sm:inline">İzleyin · 58 sn</span>
                                </span>
                            </button>
                        )}
                    </div>

                    <div className="p-6 sm:p-8 lg:col-span-4">
                        <h2 id="yeni-yil-videosu" className="font-serif text-3xl font-medium leading-tight text-white lg:text-4xl">
                            Yeni yılınız kutlu olsun
                        </h2>
                        <p className="mt-3 text-lg leading-relaxed text-slate-300">
                            Sağlığın, huzurun ve adaletin eksik olmadığı bir yıl dileriz.
                        </p>
                        <p className="mt-5 text-xs leading-relaxed text-slate-400">
                            Seslendirme, Av. Emre Durmuş&apos;un kendi sesi kullanılarak yapay zekâ ile oluşturulmuştur.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
