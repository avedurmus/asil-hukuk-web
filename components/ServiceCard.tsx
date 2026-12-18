import { LucideIcon, ArrowRight } from "lucide-react";
import Link from "next/link";

interface ServiceCardProps {
    title: string;
    description: string;
    icon: LucideIcon;
    id: string;
}

export default function ServiceCard({ title, description, icon: Icon, id }: ServiceCardProps) {
    return (
        <Link prefetch={false}
            href={`/calisma-alanlarimiz/${id}`}
            className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/70 hover:shadow-card-hover dark:border-slate-800 dark:bg-slate-900 dark:hover:border-gold-500/50"
        >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-gold-500 via-gold-300 to-transparent transition-transform duration-500 group-hover:scale-x-100" />
            <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-900 ring-1 ring-gold-500/30 transition-colors duration-300 group-hover:bg-gold-500 dark:bg-slate-950 dark:group-hover:bg-gold-500">
                    <Icon className="h-5 w-5 text-gold-300 transition-colors duration-300 group-hover:text-primary-950 dark:text-gold-400 dark:group-hover:text-slate-950" strokeWidth={1.5} />
                </span>
                <h3 className="font-serif text-xl font-medium leading-snug text-slate-900 dark:text-slate-100">{title}</h3>
            </div>

            <p className="mt-4 flex-grow leading-relaxed text-slate-600 dark:text-slate-400">{description}</p>

            <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-800 dark:text-gold-400">
                Bilgi alın
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </span>
        </Link>
    );
}
