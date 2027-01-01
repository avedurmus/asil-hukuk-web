import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ContactCTA from "@/components/ContactCTA";
import ArticleVideo from "@/components/ArticleVideo";
import PendingArticleVideo from "@/components/PendingArticleVideo";
import PodcastPlayer from "@/components/PodcastPlayer";
import ShareButtons from "@/components/ShareButtons";
import HeroBackdrop from "@/components/HeroBackdrop";
import Breadcrumbs from "@/components/Breadcrumbs";
import { getAllPosts, getPost, getRelatedPosts, type BlogPost } from "@/lib/posts";
import { htmlToText, summaryText, withHeadingIds } from "@/lib/articleHtml";
import { topicForCategory, topicPath } from "@/lib/categories";
import { pendingVideo } from "@/lib/pendingVideo";
import { getEpisodeForPost } from "@/lib/podcast";
import { faqs } from "@/data/faq";
import {
    Calendar,
    Clock,
    ArrowRight,
    Share2,
    Linkedin,
    Scale,
    BookOpen,
    List,
    ExternalLink,
} from "lucide-react";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import Image from "next/image";
import { clipText, DEFAULT_OG_IMAGE, ORGANIZATION_ID, pageMetadata, SITE_URL } from "@/lib/seo";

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

/**
 * Paylaşım kartı: yazının başlığı ve konu görseliyle derlemeden önce üretilen
 * 1200×630 JPEG (bkz. scripts/og-uret.mjs).
 */
function socialImage(post: BlogPost) {
    return { ...DEFAULT_OG_IMAGE, url: `/og/blog/${post.id}.jpg`, alt: post.title };
}

/** Şema (JSON-LD) alanında kullanılacak mutlak görsel adresi. */
function coverImage(post: BlogPost): string {
    return `${SITE_URL}${socialImage(post).url}`;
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

    const related = getRelatedPosts(post);
    const topic = topicForCategory(post.category);
    const body = withHeadingIds(post.content);
    const summary = summaryText(post.content);

    const episode = getEpisodeForPost(post.id);
    const awaitedVideo = pendingVideo(post);
    const relatedFaqs = faqs.filter((faq) => faq.relatedPostId === post.id).slice(0, 4);

    // Dayanılan kararlar ve mevzuat; bağlantısı olanlar adresiyle birlikte verilir.
    const citations = [
        ...(post.decisions ?? []).map((decision) => ({
            "@type": "CreativeWork",
            name: [decision.court, decisionLabel(decision), decision.date].filter(Boolean).join(", "),
            ...(decision.url ? { url: decision.url } : {}),
        })),
        ...(post.sources ?? []).map((source) => ({
            "@type": source.url?.includes("mevzuat.gov.tr") ? "Legislation" : "CreativeWork",
            name: source.label,
            ...(source.url ? { url: source.url } : {}),
        })),
    ];

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": post.kind === "ictihat" ? "ScholarlyArticle" : "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        ...(summary ? { abstract: summary } : {}),
        articleSection: post.category,
        wordCount: htmlToText(post.content).split(" ").length,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        image: [coverImage(post)],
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
        ...(post.video
            ? {
                  video: {
                      "@type": "VideoObject",
                      name: post.video.title,
                      description: post.excerpt,
                      thumbnailUrl: [`${SITE_URL}${post.video.poster}`],
                      uploadDate: `${post.video.uploadedISO}T08:00:00+03:00`,
                      duration: `PT${post.video.durationSec}S`,
                      embedUrl: `https://www.youtube-nocookie.com/embed/${post.video.youtubeId}`,
                      url: `https://www.youtube.com/watch?v=${post.video.youtubeId}`,
                      inLanguage: "tr-TR",
                  },
              }
            : {}),
        ...(citations.length > 0 ? { citation: citations } : {}),
    };

    const shareUrl = `https://asilhukuk.net/blog/${post.id}`;

    return (
        <div className="min-h-screen bg-ivory-100 dark:bg-slate-950 flex flex-col transition-colors duration-300">
            <Header />
            <main className="flex-grow">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
                <article>
                    {/* Başlık alanı */}
                    <div className="relative isolate overflow-hidden bg-primary-950 px-4 pb-28 pt-32 text-white lg:pt-40">
                        <HeroBackdrop cover={post.cover} />
                        <div className="max-w-3xl mx-auto">
                            <Breadcrumbs
                                className="mb-8"
                                hideCurrent
                                items={[
                                    { name: "Blog", path: "/blog" },
                                    ...(topic ? [{ name: topic.name, path: topicPath(topic) }] : []),
                                    { name: post.title, path: `/blog/${post.id}` },
                                ]}
                            />

                            <div className="flex flex-wrap items-center gap-2 mb-6">
                                <span className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-300 ring-1 ring-gold-400/40">
                                    {post.category}
                                </span>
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
                                <Link
                                    prefetch={false}
                                    href="/hakkimizda"
                                    rel="author"
                                    className="font-serif italic text-white underline-offset-4 transition-colors hover:text-gold-300 hover:underline"
                                >
                                    Av. Emre Durmuş
                                </Link>
                            </div>
                        </div>
                    </div>

                    {/* Gövde */}
                    <div className="max-w-3xl mx-auto px-4 pb-16 -mt-16 relative z-10">
                        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-elegant border border-slate-200/70 dark:border-slate-800 p-6 sm:p-8 md:p-12 transition-colors duration-300">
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

                            {post.video && <ArticleVideo video={post.video} />}
                            {awaitedVideo && <PendingArticleVideo postId={post.id} video={awaitedVideo} />}

                            {episode && <PodcastPlayer episode={episode} />}

                            {/* Uzun yazılarda başlıklara doğrudan gidilebilsin; kapalı gelir ki özet kutusu aşağı itilmesin. */}
                            {body.headings.length >= 4 && (
                                <details className="group mb-8 rounded-2xl border border-slate-200/80 bg-ivory-50 dark:border-slate-800 dark:bg-slate-950/50">
                                    <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-sm font-semibold text-slate-800 dark:text-slate-200 [&::-webkit-details-marker]:hidden">
                                        <List className="h-4 w-4 text-gold-700 dark:text-gold-400" /> Bu yazıda
                                        <span className="ml-auto font-normal text-slate-500 dark:text-slate-400">
                                            {body.headings.length} başlık
                                        </span>
                                    </summary>
                                    <nav aria-label="Yazının başlıkları" className="px-5 pb-5">
                                        <ol className="space-y-2 text-[15px]">
                                            {body.headings.map((heading) => (
                                                <li key={heading.id}>
                                                    <a
                                                        href={`#${heading.id}`}
                                                        className="text-primary-800 hover:underline dark:text-gold-400"
                                                    >
                                                        {heading.text}
                                                    </a>
                                                </li>
                                            ))}
                                        </ol>
                                    </nav>
                                </details>
                            )}

                            <div
                                className="article-body"
                                dangerouslySetInnerHTML={{ __html: body.html }}
                            />

                            {/* İncelenen kararlar */}
                            {post.decisions && post.decisions.length > 0 && (
                                <section
                                    aria-labelledby="incelenen-kararlar"
                                    className="mt-12 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-ivory-50 dark:bg-slate-950/50 p-6"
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
                                                <Link prefetch={false}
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
                                        <Link prefetch={false}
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
                                    <ShareButtons url={shareUrl} title={post.title} />
                                    <Link prefetch={false}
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
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                    {related.map((item) => (
                                        <Link prefetch={false}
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
                                {topic && (
                                    <Link
                                        prefetch={false}
                                        href={topicPath(topic)}
                                        className="mt-7 inline-flex items-center gap-2 border-b border-gold-500 pb-0.5 font-semibold text-primary-900 dark:text-slate-100"
                                    >
                                        Konudaki tüm yazılar: {topic.name} <ArrowRight className="h-4 w-4" />
                                    </Link>
                                )}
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
