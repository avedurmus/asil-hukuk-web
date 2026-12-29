import { LucideIcon, ArrowRight } from "lucide-react";
import Link from "next/link";
import { coverSrc, serviceCover } from "@/lib/covers";

interface ServiceCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    id: string;
    /** Kartın üstünde bir h2 yoksa "h2" verilir; başlık sırası atlanmaz. */
    headingAs?: "h2" | "h3";
}

export default function ServiceCard({ title, description, icon: Icon, id, headingAs: Heading = "h3" }: ServiceCardProps) {
    return (
        <Link prefetch={false}
            href={`/calisma-alanlarimiz/${id}`}
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/70 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:hover:border-gold-500/50"
        >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 z-10 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold-500 via-gold-300 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <div className="relative h-36 overflow-hidden bg-primary-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={coverSrc(serviceCover(id))}
                    alt=""
                    width={640}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-right transition-transform duration-700 group-hover:scale-105"
                />
            </div>
            <div className="flex flex-grow flex-col p-6 pt-0">
                <span className="relative -mt-6 mb-4 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-900 ring-1 ring-gold-500/30 transition-colors duration-300 group-hover:bg-gold-500 dark:bg-slate-950 dark:group-hover:bg-gold-500">
                    <Icon className="h-5 w-5 text-gold-300 transition-colors duration-300 group-hover:text-primary-950 dark:text-gold-400 dark:group-hover:text-slate-950" strokeWidth={1.5} />
                </span>
                <Heading className="font-serif text-xl font-medium leading-snug text-slate-900 dark:text-slate-100">{title}</Heading>

                <p className="mt-3 flex-grow leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>

                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-800 dark:text-gold-400">
                    Bilgi alın
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
            </div>
        </Link>
    );
}
