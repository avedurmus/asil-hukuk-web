"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { trackEvent, whatsappHref } from "@/lib/contact";

/**
 * Masaüstünde sağ altta (yuvarlak ve sade), sohbet asistanı düğmesinin üzerinde beliren WhatsApp düğmesi. Mobilde alt gezinme çubuğu
 * aynı işlevi gördüğü için gizlidir.
 */
export default function FloatingWhatsApp() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const onScroll = () => setVisible(window.scrollY > 400);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <a
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("click_whatsapp", "Floating Button - WhatsApp")}
            aria-label="WhatsApp üzerinden yazın"
            title="WhatsApp ile yazın"
            className={`group fixed bottom-28 right-6 z-40 hidden h-14 w-14 items-center justify-center rounded-full bg-[#167c43] text-white shadow-elegant ring-4 ring-white/70 transition-all duration-500 hover:bg-[#12683a] dark:ring-slate-900/70 md:flex ${
                visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
            }`}
        >
            {/* Masaüstünde yer kaplamayan yuvarlak düğme; açıklama üzerine gelince görünür. */}
            <MessageCircle className="h-6 w-6" />
            <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full bg-primary-950 px-3 py-1.5 text-xs font-semibold text-white opacity-0 shadow-card transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                WhatsApp ile yazın
            </span>
        </a>
    );
}
