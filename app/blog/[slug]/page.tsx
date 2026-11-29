import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactCTA from "@/components/ContactCTA";
import PodcastPlayer from "@/components/PodcastPlayer";
import type { BlogPost } from "@/data/blogPosts";
import { getAllPosts, getPost } from "@/lib/posts";
import { getEpisodeForPost } from "@/lib/podcast";
import { faqs } from "@/data/faq";
import { services } from "@/data/services";
import {
    Calendar,
    Clock,
    ArrowLeft,
    ArrowRight,
    Share2,
    Linkedin,
    Facebook,
    Twitter,
    Scale,
    BookOpen,
    ExternalLink,
} from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { breadcrumbJsonLd, clipText, DEFAULT_OG_IMAGE, ORGANIZATION_ID, pageMetadata, SITE_URL } from "@/lib/seo";

interface Props {
    params: Promise<{
        slug: string;
    }>;
}

/** Yazılar derlemede üretilir; listede olmayan adresler 404 döner. */
export const dynamicParams = false;

export async function generateStaticParams() {
    return getAllPosts().map((post) => ({
        slug: post.id,
    }));
}

/** Paylaşım ve şema alanlarında kullanılacak mutlak görsel adresi. */
function coverImage(post: BlogPost): string {
    return `https://asilhukuk.net${post.imageUrl ?? "/images/justice-symbol.png"}`;
}

/**
 * Paylaşım kartı görseli. Facebook, LinkedIn ve X önizlemelerinde SVG
 * gösterilmediği için SVG kapaklı yazılarda varsayılan görsel kullanılır.
 */
function socialImage(post: BlogPost) {
    if (!post.imageUrl || post.imageUrl.endsWith(".svg")) return DEFAULT_OG_IMAGE;
    return { url: post.imageUrl, alt: post.title };
}

/** Kararın "E. 2013/11078, K. 2014/3241" biçimindeki künyesi. */
function decisionLabel(decision: NonNullable<BlogPost["decisions"]>[number]): string {
    if (decision.basvuruNo) return `B. No: ${decision.basvuruNo}`;
    return [decision.esas && `E. ${decision.esas}`, decision.karar && `K. ${decision.karar}`]
        .filter(Boolean)
        .join(", ");
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const post = getPost((await params).slug);
    if (!post) return { title: "Yazı Bulunamadı" };

    return pageMetadata({
        title: post.seoTitle ?? post.title,
        description: post.seoDescription ?? clipText(post.excerpt),
        path: `/blog/${post.id}`,
        socialTitle: post.title,
        keywords: post.tags,
        images: [socialImage(post)],
        openGraph: {
            type: "article",
            publishedTime: post.dateISO,
            modifiedTime: post.updatedISO ?? post.dateISO,
            authors: [`${SITE_URL}/hakkimizda`],
            section: post.category,
            tags: post.tags,
        },
    });
}

export default async function BlogPostPage({ params }: Props) {
    const post = getPost((await params).slug);

    if (!post) {
        notFound();
    }

    // Aynı kategorideki diğer yazılar; yetmezse en yeni yazılarla tamamlanır.
    const related = [
        ...getAllPosts().filter((p) => p.id !== post.id && p.category === post.category),
        ...getAllPosts().filter((p) => p.id !== post.id && p.category !== post.category),
    ]
        .sort((a, b) => b.dateISO.localeCompare(a.dateISO))
        .slice(0, 3);

    const episode = getEpisodeForPost(post.id);
    const relatedFaqs = faqs.filter((faq) => faq.relatedPostId === post.id).slice(0, 4);
    // Yazının ait olduğu çalışma alanı sayfası: her yazı, aramada hedeflenen
    // hizmet sayfasına ("Kartal Boşanma Avukatı" vb.) iç bağlantı verir.
    const relatedService = services.find((service) => service.blogCategories.includes(post.category));

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": post.kind === "ictihat" ? "ScholarlyArticle" : "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        image: Array.from(new Set([coverImage(post), `${SITE_URL}${socialImage(post).url}`])),
        datePublished: post.dateISO,
        dateModified: post.updatedISO ?? post.dateISO,
        inLanguage: "tr-TR",
        keywords: post.tags?.join(", "),
        author: {
            "@type": "Person",
            "@id": `${SITE_URL}/hakkimizda#emre-durmus`,
            name: "Av. Emre Durmuş",
            url: "https://asilhukuk.net/hakkimizda",
        },
        publisher: {
            "@type": "Organization",
            "@id": ORGANIZATION_ID,
            name: "Asil Hukuk Bürosu",
            logo: {
                "@type": "ImageObject",
                url: "https://asilhukuk.net/logo.png",
            },
        },
        mainEntityOfPage: {
            "@type": "WebPage",
            "@id": `https://asilhukuk.net/blog/${post.id}`,
        },
        ...(episode
            ? {
                  audio: {
                      "@type": "AudioObject",
                      name: episode.title,
                      contentUrl: `${SITE_URL}${episode.audio}`,
                      encodingFormat: "audio/mpeg",
                      ...(episode.durationSec ? { duration: `PT${episode.durationSec}S` } : {}),
                  },
              }
            : {}),
        ...(post.decisions && post.decisions.length > 0
            ? {
                  citation: post.decisions.map((decision) =>
                      [decision.court, decisionLabel(decision), decision.date]
                          .filter(Boolean)
                          .join(", ")
                  ),
              }
            : {}),
    };

    const breadcrumbLd = breadcrumbJsonLd([
        { name: "Blog", path: "/blog" },
        { name: post.title, path: `/blog/${post.id}` },
    ]);

    const shareUrl = `https://asilhukuk.net/blog/${post.id}`;

    return (
        <div className="min-h-screen bg-ivory-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <Header />
            <main className="flex-grow">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
                />
                <article>
                    {/* Başlık alanı */}
                    <div className="relative isolate overflow-hidden bg-primary-950 px-4 pb-28 pt-32 text-white lg:pt-40">
                        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-noise opacity-[0.08]" />
                        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-hero-glow" />
                        <div className="max-w-3xl mx-auto">
                            <Link
                                href="/blog"
                                className="group inline-flex items-center text-slate-300 hover:text-gold-300 mb-8 transition-colors font-medium text-sm"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:-translate-x-1" />
                                Bloga Dön
                            </Link>

                            <div className="flex flex-wrap items-center gap-2 mb-6">
                                {relatedService ? (
                                    <Link
                                        href={`/calisma-alanlarimiz/${relatedService.id}`}
                                        className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-gold-400/40 transition-colors hover:bg-gold-400/10"
                                    >
                                        {post.category}
                                    </Link>
                                ) : (
                                    <span className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-gold-400/40">
                                        {post.category}
                                    </span>
                                )}
                                {post.kind === "ictihat" && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-gold-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-950">
                                        <Scale className="w-3 h-3" /> İçtihat Notu
                                    </span>
                                )}
                            </div>

                            <h1 className="mb-7 font-serif text-3xl font-medium leading-[1.15] md:text-5xl">
                                {post.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-6 text-sm text-slate-300">
                                <span className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-2 text-gold-400" />
                                    <time dateTime={post.dateISO}>{post.date}</time>
                                    {post.updated && post.updatedISO && (
                                        <span className="ml-2 text-slate-400">
                                            (Güncelleme: <time dateTime={post.updatedISO}>{post.updated}</time>)
                                        </span>
                                    )}
                                </span>
                                <span className="flex items-center">
                                    <Clock className="w-4 h-4 mr-2 text-gold-400" />
                                    {post.readTime}
                                </span>
                                <span className="font-serif italic text-white">Av. Emre Durmuş</span>
                            </div>
                        </div>
                    </div>

                    {/* Gövde */}
                    <div className="max-w-3xl mx-auto px-4 pb-16 -mt-16 relative z-10">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-elegant border border-slate-200/70 dark:border-slate-800 p-6 sm:p-8 md:p-12 transition-colors duration-300">
                            {post.imageUrl && (
                                <div className="mb-10 rounded-xl overflow-hidden shadow-sm bg-slate-100 dark:bg-slate-800">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={post.imageUrl}
                                        alt=""
                                        aria-hidden="true"
                                        className="w-full h-auto object-cover"
                                    />
                                </div>
                            )}

                            {post.source?.platform === "linkedin" && (
                                <p className="mb-8 text-sm text-slate-500 dark:text-slate-400 inline-flex items-center gap-2">
                                    <Linkedin className="w-4 h-4" />
                                    Bu yazı LinkedIn paylaşımından derlenmiştir
                                    {post.source.url && (
                                        <a
                                            href={post.source.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-primary-800 dark:text-gold-400 hover:underline inline-flex items-center gap-1"
                                        >
                                            özgün paylaşım
                                            <ExternalLink className="w-3 h-3" />
                                        </a>
                                    )}
                                </p>
                            )}

                            {episode && <PodcastPlayer episode={episode} />}

                            {/* İncelenen kararlar */}
                            {post.decisions && post.decisions.length > 0 && (
                                <section
                                    aria-labelledby="incelenen-kararlar"
                                    className="mb-10 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-ivory-50 dark:bg-slate-950/50 p-6"
                                >
                                    <h2
                                        id="incelenen-kararlar"
                                        className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-4 flex items-center gap-2"
                                    >
                                        <Scale className="w-4 h-4" /> İncelenen Kararlar
                                    </h2>
                                    <ul className="space-y-4">
                                        {post.decisions.map((decision, index) => (
                                            <li
                                                key={index}
                                                className="border-l-2 border-gold-500 pl-4 text-sm"
                                            >
                                                <p className="font-semibold text-slate-900 dark:text-slate-100">
                                                    {decision.court}
                                                </p>
                                                <p className="text-slate-600 dark:text-slate-400">
                                                    {[decisionLabel(decision), decision.date]
                                                        .filter(Boolean)
                                                        .join(" · ")}
                                                </p>
                                                {decision.principle && (
                                                    <p className="text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                                                        {decision.principle}
                                                    </p>
                                                )}
                                                {decision.url && (
                                                    <a
                                                        href={decision.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 mt-2 text-primary-800 dark:text-gold-400 hover:underline font-medium"
                                                    >
                                                        Karar metni
                                                        <ExternalLink className="w-3 h-3" />
                                                    </a>
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            <div
                                className="article-body"
                                dangerouslySetInnerHTML={{ __html: post.content }}
                            />

                            {/* Kaynaklar */}
                            {post.sources && post.sources.length > 0 && (
                                <section
                                    aria-labelledby="kaynaklar"
                                    className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800"
                                >
                                    <h2
                                        id="kaynaklar"
                                        className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-4 flex items-center gap-2"
                                    >
                                        <BookOpen className="w-4 h-4" /> Mevzuat ve Kaynaklar
                                    </h2>
                                    <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400 list-disc pl-5">
                                        {post.sources.map((source, index) => (
                                            <li key={index}>
                                                {source.url ? (
                                                    <a
                                                        href={source.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-primary-800 dark:text-gold-400 hover:underline"
                                                    >
                                                        {source.label}
                                                    </a>
                                                ) : (
                                                    source.label
                                                )}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Etiketler */}
                            {post.tags && post.tags.length > 0 && (
                                <div className="mt-8 flex flex-wrap gap-2">
                                    {post.tags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="text-xs px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* İlgili çalışma alanı */}
                            {relatedService && (
                                <aside
                                    aria-labelledby="ilgili-calisma-alani"
                                    className="mt-12 rounded-2xl border border-slate-200/80 bg-ivory-50 p-6 dark:border-slate-800 dark:bg-slate-950"
                                >
                                    <h2
                                        id="ilgili-calisma-alani"
                                        className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400"
                                    >
                                        İlgili Çalışma Alanı
                                    </h2>
                                    <Link
                                        href={`/calisma-alanlarimiz/${relatedService.id}`}
                                        className="group mt-3 inline-flex items-center gap-2 font-serif text-xl text-slate-900 hover:text-primary-800 dark:text-slate-100 dark:hover:text-gold-300"
                                    >
                                        {relatedService.heading}: {relatedService.title}
                                        <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1" />
                                    </Link>
                                    <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                        {relatedService.shortDescription}
                                    </p>
                                </aside>
                            )}

                            {/* İlgili SSS */}
                            {relatedFaqs.length > 0 && (
                                <section
                                    aria-labelledby="ilgili-sorular"
                                    className="mt-12 pt-8 border-t border-slate-100 dark:border-slate-800"
                                >
                                    <h2
                                        id="ilgili-sorular"
                                        className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-4"
                                    >
                                        Bu Konudaki Sık Sorulan Sorular
                                    </h2>
                                    <ul className="space-y-2">
                                        {relatedFaqs.map((faq) => (
                                            <li key={faq.id}>
                                                <Link
                                                    href={`/sss#${faq.id}`}
                                                    className="text-primary-800 dark:text-gold-400 hover:underline text-sm inline-flex items-center gap-1.5"
                                                >
                                                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                                                    {faq.question}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* Yazar ve paylaşım */}
                            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 pt-10 border-t border-slate-100 dark:border-slate-800">
                                <div className="md:col-span-2 flex items-start gap-6">
                                    <div className="flex-shrink-0">
                                        <div className="w-16 h-16 rounded-full overflow-hidden relative border border-slate-200 dark:border-slate-800">
                                            <Image
                                                src="/images/emre-durmus-160.webp"
                                                alt="Av. Emre Durmuş"
                                                fill
                                                sizes="64px"
                                                className="object-cover"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <h2 className="font-serif text-xl font-medium text-slate-900 dark:text-slate-100 mb-2">
                                            Av. Emre Durmuş
                                        </h2>
                                        <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-4">
                                            Asil Hukuk Bürosu kurucusu. 20 yılı aşkın tecrübesiyle Aile, Ceza
                                            ve Gayrimenkul hukuku alanlarında müvekkillerine hizmet
                                            vermektedir.
                                        </p>
                                        <Link
                                            href="/hakkimizda"
                                            className="text-primary-800 dark:text-gold-400 font-medium text-sm hover:underline"
                                        >
                                            Detaylı Profil →
                                        </Link>
                                    </div>
                                </div>

                                <div className="md:col-span-1 bg-ivory-50 dark:bg-slate-950 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 transition-colors duration-300">
                                    <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-700 dark:text-gold-400 mb-4 flex items-center">
                                        <Share2 className="w-4 h-4 mr-2" /> Paylaş
                                    </h2>
                                    <div className="flex gap-3 mb-6">
                                        <a
                                            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center hover:border-gold-500 hover:text-primary-900 dark:hover:text-gold-300 transition-colors"
                                            aria-label="LinkedIn'de Paylaş"
                                        >
                                            <Linkedin className="w-5 h-5" />
                                        </a>
                                        <a
                                            href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(post.title)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center hover:border-gold-500 hover:text-primary-900 dark:hover:text-gold-300 transition-colors"
                                            aria-label="X'te Paylaş"
                                        >
                                            <Twitter className="w-5 h-5" />
                                        </a>
                                        <a
                                            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-10 h-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-full flex items-center justify-center hover:border-gold-500 hover:text-primary-900 dark:hover:text-gold-300 transition-colors"
                                            aria-label="Facebook'ta Paylaş"
                                        >
                                            <Facebook className="w-5 h-5" />
                                        </a>
                                    </div>
                                    <Link
                                        href="/randevu"
                                        className="block w-full rounded-full bg-primary-900 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-primary-800 dark:bg-gold-500 dark:text-slate-950 dark:hover:bg-gold-400"
                                    >
                                        Hukuki Destek Al
                                    </Link>
                                </div>
                            </div>
                        </div>

                        {/* İlgili yazılar */}
                        {related.length > 0 && (
                            <section aria-labelledby="ilgili-yazilar" className="mt-16">
                                <h2
                                    id="ilgili-yazilar"
                                    className="text-2xl font-serif font-medium text-slate-900 dark:text-slate-100 mb-6 md:text-3xl"
                                >
                                    İlgili Yazılar
                                </h2>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                                    {related.map((item) => (
                                        <Link
                                            key={item.id}
                                            href={`/blog/${item.id}`}
                                            className="group flex flex-col bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-500/60 hover:shadow-card-hover"
                                        >
                                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-700 dark:text-gold-400">
                                                {item.category}
                                            </span>
                                            <h3 className="mt-2 flex-grow font-serif text-lg text-slate-900 dark:text-slate-100 leading-snug line-clamp-3 group-hover:text-primary-800 dark:group-hover:text-gold-300 transition-colors">
                                                {item.title}
                                            </h3>
                                            <span className="mt-3 block text-xs text-slate-500 dark:text-slate-400">
                                                {item.readTime}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </article>

                <ContactCTA
                    title="Bu konuda aklınıza takılan bir soru mu var?"
                    description="Yazıda anlatılanların sizin durumunuza nasıl uygulanacağını birlikte değerlendirelim."
                />
            </main>
            <Footer />
        </div>
    );
}
