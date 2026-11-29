import { Metadata } from "next";
import AIHukukClient from "./AIHukukClient";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
    title: "Start-up'lar için Yapay Zeka Destekli Hukuk",
    description: "Hızlı büyüyen teknoloji şirketleri için yapay zeka araçlarıyla hazırlanan, Av. Emre Durmuş tarafından denetlenen önleyici hukuk çözümleri ve sözleşme yönetimi.",
    path: "/ai-hukuk",
    images: [{ url: "/ai_justice_scales.png", width: 1024, height: 1024, alt: "Yapay zeka destekli hukuk" }],
});

const breadcrumbLd = breadcrumbJsonLd([{ name: "Yapay Zeka Destekli Hukuk", path: "/ai-hukuk" }]);

export default function AIHukukPage() {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
            <AIHukukClient />
        </>
    );
}
