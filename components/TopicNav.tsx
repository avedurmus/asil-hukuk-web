import Link from "next/link";
import { blogTopics, topicPath } from "@/lib/categories";
import { getAllPosts } from "@/lib/posts";

/** Konu sayfalarına sunucuda üretilmiş bağlantılar (Blog ve konu sayfalarında). */
export default function TopicNav({
    heading,
    currentSlug,
    className = "",
}: {
    heading: string;
    currentSlug?: string;
    className?: string;
}) {
    const posts = getAllPosts();
    return (
        <nav aria-labelledby="konu-listesi" className={className}>
            <h2 id="konu-listesi" className="font-serif text-2xl font-medium text-slate-900 dark:text-slate-100 md:text-3xl">
                {heading}
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {blogTopics
                    .filter((topic) => topic.slug !== currentSlug)
                    .map((topic) => (
                        <li key={topic.slug}>
                            <Link
                                prefetch={false}
                                href={topicPath(topic)}
                                className="flex h-full items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white px-5 py-4 font-medium text-slate-900 transition-colors hover:border-gold-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-gold-500"
                            >
                                {topic.name}
                                <span className="text-sm text-slate-500 dark:text-slate-400">
                                    {posts.filter((post) => topic.categories.includes(post.category)).length} yazı
                                </span>
                            </Link>
                        </li>
                    ))}
            </ul>
        </nav>
    );
}
