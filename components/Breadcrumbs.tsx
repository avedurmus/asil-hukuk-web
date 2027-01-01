import Link from "next/link";
import { breadcrumbJsonLd } from "@/lib/seo";

interface Crumb {
    name: string;
    path: string;
}

/**
 * Koyu başlık alanındaki görünür konum çubuğu ve onunla birebir aynı
 * BreadcrumbList şeması. Son öğe bulunulan sayfadır; `hideCurrent` verilirse
 * yalnızca şemada yer alır (başlık zaten hemen altında yazıyorsa).
 */
export default function Breadcrumbs({
    items,
    hideCurrent = false,
    className = "",
}: {
    items: Crumb[];
    hideCurrent?: boolean;
    className?: string;
}) {
    const visible = [{ name: "Ana Sayfa", path: "/" }, ...items].slice(0, hideCurrent ? -1 : undefined);

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(items)) }}
            />
            <nav aria-label="Sayfa konumu" className={className}>
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
                    {visible.map((crumb, index) => {
                        const current = !hideCurrent && index === visible.length - 1;
                        return (
                            <li key={crumb.path} className="flex items-center gap-2">
                                {index > 0 && <span aria-hidden="true" className="text-slate-500">/</span>}
                                {current ? (
                                    <span aria-current="page" className="text-slate-100">{crumb.name}</span>
                                ) : (
                                    <Link prefetch={false} href={crumb.path} className="transition-colors hover:text-gold-300">
                                        {crumb.name}
                                    </Link>
                                )}
                            </li>
                        );
                    })}
                </ol>
            </nav>
        </>
    );
}
