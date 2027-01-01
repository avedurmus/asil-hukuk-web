import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ContactCTA from "@/components/ContactCTA";
import HeroBackdrop from "@/components/HeroBackdrop";
import TopicNav from "@/components/TopicNav";
import { faqs } from "@/data/faq";
import { services } from "@/data/services";
import { blogTopics, topicPath } from "@/lib/categories";
import { getAllPosts } from "@/lib/posts";
import { ORGANIZATION_ID, pageMetadata, SITE_URL } from "@/lib/seo";

interface Props {
    params: Promise<{ slug: string }>;
}

/** Konu sayfaları derlemede üretilir; listede olmayan adresler 404 döner. */
export const dynamicParams = false;

export async function generateStaticParams() {
    return blogTopics.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params;
    const topic = blogTopics.find((t) => t.slug === slug);
    if (!topic) return { title: "Sayfa Bulunamadı" };
    return pageMetadata({ title: topic.seoTitle, description: topic.seoDescription, path: topicPath(topic) });
}

export default async function BlogTopicPage({ params }: Props) {
    const { slug } = await params;
    const topic = blogTopics.find((t) => t.slug === slug);
    if (!topic) notFound();

    const posts = getAllPosts().filter((post) => topic.categories.includes(post.category));
    const service = services.find((s) => s.id === topic.serviceId);
    const topicFaqs = faqs
        .filter((faq) => topic.faqCategories.includes(faq.category) || service?.faqIds?.includes(faq.id))
        .slice(0, 10);

    const collectionLd = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        name: topic.name,
        description: topic.seoDescription,
        url: `${SITE_URL}${topicPath(topic)}`,
        inLanguage: "tr-TR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": ORGANIZATION_ID },
        mainEntity: {
            "@type": "ItemList",
            numberOfItems: posts.length,
            itemListElement: posts.map((post, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: `${SITE_URL}/blog/${post.id}`,
                name: post.title,
            })),
        },
    };

    return (
        <div className="flex min-h-screen flex-col bg-ivory-100 transition-colors duration-300 dark:bg-slate-950">
            <Header />
            <main className="flex-grow">
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionLd) }}
                />

                <section className="relative isolate overflow-hidden bg-primary-950 pb-16 pt-32 text-white lg:pb-20 lg:pt-40">
                    <HeroBackdrop cover={topic.cover} />
                    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
                        <Breadcrumbs
                            items={[
                                { name: "Blog", path: "/blog" },
                                { name: topic.name, path: topicPath(topic) },
                            ]}
                        />
                        <h1 className="mt-6 max-w-3xl font-serif text-4xl font-medium leading-tight md:text-5xl">
                            {topic.name}
                        </h1>
                        <p className="mt-6 max-w-3xl text-lg font-light leading-relaxed text-slate-200">{topic.intro}</p>
                        {service && (
                            <Link
                                prefetch={false}
                                href={`/calisma-alanlarimiz/${service.id}`}
                                className="mt-7 inline-flex items-center gap-2 border-b border-gold-500 pb-0.5 font-semibold text-white transition-colors hover:text-gold-300"
                            >
                                Çalışma alanı: {service.title} <ArrowRight className="h-4 w-4" />
                            </Link>
                        )}
                    </div>
                </section>

                <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
                    <h2 className="font-serif text-2xl font-medium text-slate-900 dark:text-slate-100 md:text-3xl">
                        Tüm yazılar <span className="text-slate-500 dark:text-slate-400">({posts.length})</span>
                    </h2>
                    <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                        {posts.map((post) => (
                            <li key={post.id} className="py-5">
                                <h3 className="font-serif text-xl leading-snug">
                                    <Link
                                        prefetch={false}
                                        href={`/blog/${post.id}`}
                                        className="text-slate-900 transition-colors hover:text-primary-800 dark:text-slate-100 dark:hover:text-gold-300"
                                    >
                                        {post.title}
                                    </Link>
                                </h3>
                                <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">{post.excerpt}</p>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    <time dateTime={post.dateISO}>{post.date}</time> · {post.readTime}
                                </p>
                            </li>
                        ))}
                    </ul>

                    {topicFaqs.length > 0 && (
                        <section aria-labelledby="konu-sorulari" className="mt-16">
                            <h2
                                id="konu-sorulari"
                                className="font-serif text-2xl font-medium text-slate-900 dark:text-slate-100 md:text-3xl"
                            >
                                Sık sorulan sorular
                            </h2>
                            <ul className="mt-6 grid gap-x-8 gap-y-3 md:grid-cols-2">
                                {topicFaqs.map((faq) => (
                                    <li key={faq.id}>
                                        <Link
                                            prefetch={false}
                                            href={`/sss#${faq.id}`}
                                            className="inline-flex items-start gap-2 text-primary-800 hover:underline dark:text-gold-400"
                                        >
                                            <ArrowRight className="mt-1 h-4 w-4 shrink-0" />
                                            {faq.question}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    <TopicNav className="mt-16" currentSlug={topic.slug} heading="Diğer konular" />
                </div>

                <ContactCTA
                    title="Bu konuda aklınıza takılan bir soru mu var?"
                    description="Yazılarda anlatılanların sizin durumunuza nasıl uygulanacağını birlikte değerlendirelim."
                />
            </main>
            <Footer />
        </div>
    );
}
