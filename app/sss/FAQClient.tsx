"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Search, X, ArrowRight } from "lucide-react";
import { faqCategories, faqs, type FAQCategoryId } from "@/data/faq";

/** Türkçe karakterleri ve noktalama işaretlerini arama için sadeleştirir. */
function normalize(value: string): string {
    return value
        .toLocaleLowerCase("tr-TR")
        .replaceAll("ı", "i")
        .replaceAll("ğ", "g")
        .replaceAll("ü", "u")
        .replaceAll("ş", "s")
        .replaceAll("ö", "o")
        .replaceAll("ç", "c")
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

/** `postTitles`: ayrıntılı yazı bağlantılarının başlıkları; sunucuda hazırlanır ki yazı metinleri tarayıcıya inmesin. */
export default function FAQClient({ postTitles }: { postTitles: Record<string, string> }) {
    const [query, setQuery] = useState("");
    const [activeCategory, setActiveCategory] = useState<FAQCategoryId | "all">("all");
    // Başka sayfalardan /sss#soru-kimligi ile gelen ziyaretçi, sorunun cevabını açık bulsun.
    const [linkedId, setLinkedId] = useState("");

    useEffect(() => {
        const id = decodeURIComponent(window.location.hash.slice(1));
        if (!id || !faqs.some((faq) => faq.id === id)) return;
        setLinkedId(id);
        document.getElementById(id)?.scrollIntoView({ block: "start" });
    }, []);

    const searchIndex = useMemo(
        () =>
            faqs.map((faq) => ({
                id: faq.id,
                haystack: normalize(
                    [faq.question, faq.shortAnswer ?? "", faq.answer, faq.category, ...(faq.keywords ?? [])].join(" ")
                ),
            })),
        []
    );

    const visible = useMemo(() => {
        const terms = normalize(query).split(" ").filter(Boolean);
        const matchingIds = new Set(
            searchIndex
                .filter((entry) => terms.every((term) => entry.haystack.includes(term)))
                .map((entry) => entry.id)
        );

        return faqs.filter(
            (faq) =>
                matchingIds.has(faq.id) &&
                (activeCategory === "all" || faq.category === activeCategory)
        );
    }, [query, activeCategory, searchIndex]);

    // Arama sonuçlarını kategori başlıkları altında toplar; boş kategoriler düşer.
    const grouped = useMemo(
        () =>
            faqCategories
                .map((category) => ({
                    category,
                    items: visible.filter((faq) => faq.category === category.id),
                }))
                .filter((group) => group.items.length > 0),
        [visible]
    );

    const countFor = (categoryId: FAQCategoryId) =>
        faqs.filter((faq) => faq.category === categoryId).length;

    return (
        <div>
            {/* Arama kutusu */}
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Soru veya anahtar kelime arayın (ör. kıdem tazminatı, tahliye, velayet)"
                    aria-label="Sıkça sorulan sorular içinde ara"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 pl-12 pr-12 text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-gold-500/60 focus:border-transparent transition-colors"
                />
                {query.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Aramayı temizle"
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                )}
            </div>

            {/* Kategori filtreleri */}
            <div className="flex flex-wrap gap-2 mb-10">
                <button
                    type="button"
                    onClick={() => setActiveCategory("all")}
                    aria-pressed={activeCategory === "all"}
                    className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                        activeCategory === "all"
                            ? "bg-primary-900 border-primary-900 text-white shadow-sm dark:bg-gold-500 dark:border-gold-500 dark:text-slate-950"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-gold-500 dark:hover:border-gold-500"
                    }`}
                >
                    Tümü <span className="opacity-80">({faqs.length})</span>
                </button>
                {faqCategories.map((category) => (
                    <button
                        key={category.id}
                        type="button"
                        onClick={() => setActiveCategory(category.id)}
                        aria-pressed={activeCategory === category.id}
                        title={category.description}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                            activeCategory === category.id
                                ? "bg-primary-900 border-primary-900 text-white shadow-sm dark:bg-gold-500 dark:border-gold-500 dark:text-slate-950"
                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-gold-500 dark:hover:border-gold-500"
                        }`}
                    >
                        {category.label} <span className="opacity-80">({countFor(category.id)})</span>
                    </button>
                ))}
            </div>

            {/* Sonuç sayacı */}
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6" aria-live="polite">
                {visible.length} soru listeleniyor
                {query.trim().length > 0 && <> — &ldquo;{query.trim()}&rdquo; için</>}
            </p>

            {grouped.length === 0 ? (
                <div className="text-center bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-12">
                    <h2 className="font-serif text-xl font-medium text-slate-900 dark:text-slate-100 mb-2">
                        Aramanıza uygun bir soru bulunamadı
                    </h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">
                        Farklı bir kelime deneyebilir veya durumunuzu doğrudan bize iletebilirsiniz.
                    </p>
                    <Link prefetch={false}
                        href="/iletisim"
                        className="inline-flex items-center justify-center rounded-full bg-primary-900 px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-800 dark:bg-gold-500 dark:text-slate-950 dark:hover:bg-gold-400"
                    >
                        Avukata Sor
                    </Link>
                </div>
            ) : (
                <div className="space-y-12">
                    {grouped.map(({ category, items }) => (
                        <section key={category.id} aria-labelledby={`kategori-${normalize(category.id).replace(/\s/g, "-")}`}>
                            <div className="mb-4">
                                <h2
                                    id={`kategori-${normalize(category.id).replace(/\s/g, "-")}`}
                                    className="font-serif text-2xl font-medium text-slate-900 dark:text-slate-100 md:text-3xl"
                                >
                                    {category.label}
                                </h2>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                                    {category.description}
                                </p>
                            </div>

                            <div className="space-y-4">
                                {items.map((faq) => {
                                    const relatedTitle = faq.relatedPostId
                                        ? postTitles[faq.relatedPostId]
                                        : undefined;

                                    return (
                                        <div
                                            key={faq.id}
                                            id={faq.id}
                                            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 overflow-hidden scroll-mt-28 transition-colors duration-300 hover:border-gold-500/60"
                                        >
                                            <details className="group" open={query.trim().length > 0 || linkedId === faq.id}>
                                                <summary className="flex justify-between items-start gap-4 cursor-pointer list-none p-6 text-slate-900 dark:text-slate-100 hover:text-primary-800 dark:hover:text-gold-300 transition-colors">
                                                    <h3 className="font-serif text-lg leading-snug sm:text-xl">
                                                        {faq.question}
                                                    </h3>
                                                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-300 text-primary-900 transition-all duration-300 group-open:rotate-180 group-open:border-gold-500 group-open:bg-gold-500 group-open:text-white dark:border-slate-700 dark:text-slate-100">
                                                        <ChevronDown className="h-4 w-4" />
                                                    </span>
                                                </summary>
                                                <div className="px-6 pb-6 border-t border-slate-100 dark:border-slate-800/60">
                                                    {faq.shortAnswer && (
                                                        <p className="mt-4 rounded-lg border-l-4 border-gold-500 bg-ivory-100 px-4 py-3 text-slate-800 dark:bg-slate-800/60 dark:text-slate-200 leading-relaxed">
                                                            <span className="font-semibold">Kısaca: </span>
                                                            {faq.shortAnswer}
                                                        </p>
                                                    )}
                                                    <div className="pt-4 space-y-4 text-slate-600 dark:text-slate-400 leading-relaxed">
                                                        {faq.answer.split("\n\n").map((paragraph, index) => (
                                                            <p key={index}>{paragraph}</p>
                                                        ))}
                                                    </div>

                                                    {relatedTitle && faq.relatedPostId && (
                                                        <Link prefetch={false}
                                                            href={`/blog/${faq.relatedPostId}`}
                                                            className="inline-flex items-center gap-2 mt-5 text-sm font-semibold text-primary-800 dark:text-gold-400 hover:underline underline-offset-4"
                                                        >
                                                            Ayrıntılı yazı: {relatedTitle}
                                                            <ArrowRight className="w-4 h-4" />
                                                        </Link>
                                                    )}
                                                </div>
                                            </details>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}
