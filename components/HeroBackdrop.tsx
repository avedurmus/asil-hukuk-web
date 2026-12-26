import { coverSrc } from "@/lib/covers";

/**
 * Koyu sayfa başlıklarının arka planı: konu görseli ve üzerindeki metnin her
 * ekranda okunmasını sağlayan lacivert geçiş. Üst öğe `relative isolate
 * overflow-hidden bg-primary-950` olmalıdır.
 */
export default function HeroBackdrop({ cover, centered = false }: { cover: string; centered?: boolean }) {
    return (
        <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src={coverSrc(cover, 1280)}
                srcSet={`${coverSrc(cover, 640)} 640w, ${coverSrc(cover, 1280)} 1280w`}
                sizes="100vw"
                alt=""
                width={1280}
                height={720}
                fetchPriority="high"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-right"
            />
            <div
                aria-hidden="true"
                className={`absolute inset-0 -z-10 ${
                    centered
                        ? "bg-primary-950/75"
                        : "bg-primary-950/80 lg:bg-transparent lg:bg-gradient-to-r lg:from-primary-950 lg:via-primary-950/85 lg:to-primary-950/25"
                }`}
            />
        </>
    );
}
