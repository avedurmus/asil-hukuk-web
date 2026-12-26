import { Metadata } from "next";
import AIHukukClient from "./AIHukukClient";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
    title: "Girişimler İçin Hukuk ve Yapay Zekâ",
    description: "Şirketler ve girişimler için sözleşme, şirketler hukuku, iş hukuku ve KVKK danışmanlığı. Yapay zekâyı hangi işlerde yardımcı araç olarak kullandığımızı açıklıyoruz.",
    path: "/ai-hukuk",
});

const breadcrumbLd = breadcrumbJsonLd([{ name: "Hukuk ve Yapay Zekâ", path: "/ai-hukuk" }]);

export default function AIHukukPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
            <AIHukukClient />
        </>
    );
}
