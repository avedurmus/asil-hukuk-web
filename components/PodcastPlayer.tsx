import { Headphones, ExternalLink } from "lucide-react";
import { formatDuration, podcastConfig, podcastLinks, type PodcastEpisode } from "@/lib/podcast";

/** Makale sayfasında, yazının anlatıldığı günlük podcast bölümünü çalar. */
export default function PodcastPlayer({ episode }: { episode: PodcastEpisode }) {
    const duration = formatDuration(episode.durationSec);
    const links = podcastLinks();
    return (
        <section
            aria-labelledby="podcast-bolumu"
            className="mb-10 rounded-2xl border border-gold-500/30 bg-ivory-50 dark:bg-slate-950/50 p-5 sm:p-6"
        >
            <h2
                id="podcast-bolumu"
                className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-2 flex items-center gap-2"
            >
                <Headphones className="w-4 h-4" /> Bu yazıyı dinleyin
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 mb-4">
                <span className="font-semibold">{podcastConfig.podcastName}</span> · {episode.title}
                {duration && <span className="text-slate-500 dark:text-slate-400"> · {duration}</span>}
            </p>
            {/* Ses GitHub'dadır; adres yönlendirmeyle oraya gider. Tür açıkça verilir,
                çünkü GitHub dosyayı "application/octet-stream" olarak sunar. */}
            <audio controls preload="none" className="w-full">
                <source src={episode.audio} type="audio/mpeg" />
                Tarayıcınız ses oynatmayı desteklemiyor.{" "}
                <a href={episode.audio}>Bölümü MP3 olarak indirin.</a>
            </audio>
            {links.length > 0 && (
                <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    {links.map((link) => (
                        <span key={link.href}>
                            <a
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-primary-800 dark:text-gold-400 hover:underline font-medium"
                            >
                                {link.label}
                                <ExternalLink className="w-3 h-3" />
                            </a>
                        </span>
                    ))}
                </p>
            )}
        </section>
    );
}
