"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { coverSrc } from "@/lib/covers";
import { ArrowRight, Clock, ShieldCheck, Zap, Globe, MessageSquare, Briefcase, FileText } from 'lucide-react';

const content = {
  tr: {
    badge: "GELECEĞİN HUKUK BÜROSU",
    title: "Hızlı Büyüyen Şirketler İçin Yapay Zeka Destekli Hukuk Çözümleri",
    subtitle: "Yapay zeka hızıyla çalışır, Av. Emre Durmuş güvencesiyle karara varırız. Start-up ve scale-up'lar için teknoloji odaklı, şeffaf ve çevik hukuk hizmeti.",
    ctaPrimary: "Randevu Al (1 Saat İçinde Dönüş)",
    ctaSecondary: "Nasıl Çalışıyoruz?",
    whyTitle: "Neden Bizi Seçmelisiniz?",
    whyDesc: "Geleneksel hukuk büroları hantal ve öngörülemez maliyetlere sahiptir. Biz, yapay zekayı iş süreçlerimizin merkezine koyarak size zaman kazandırıyoruz.",
    features: [
      {
        icon: <Clock className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "1 Saat İçinde Yanıt",
        desc: "İş dünyası hızlı hareket eder. Sizin hukuk ekibiniz de öyle olmalı. Her talebe 1 saat içinde dönüş yapıyoruz."
      },
      {
        icon: <ShieldCheck className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "Öngörülebilir Fiyatlandırma",
        desc: "Abonelik ve sabit ücretli çalışma modelleriyle, hukuki maliyetlerinizi açık uçlu bir masraf değil, planlanabilir büyüme gideri haline getirin."
      },
      {
        icon: <MessageSquare className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "Sürekli İletişim",
        desc: "Şirketinizin iletişim araçlarına entegre oluyoruz. Bilet sistemi veya portal yok, sadece doğrudan ve şeffaf diyalog."
      },
      {
        icon: <Zap className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "YZ Destekli, Avukat Onaylı",
        desc: "Araştırma ve taslaklarda yapay zeka hızını, son karar ve stratejide Av. Emre Durmuş'un tecrübesini alırsınız."
      }
    ],
    expertiseTitle: "Uzmanlık Alanlarımız",
    expertise: [
      { icon: <FileText className="w-5 h-5" />, title: "Ticari Sözleşmeler", desc: "Gizlilik Sözleşmeleri (NDA), Tedarikçi Sözleşmeleri, Bayilik Anlaşmaları." },
      { icon: <Briefcase className="w-5 h-5" />, title: "Şirketler Hukuku", desc: "Şirket kuruluşları, genel kurul işlemleri, hisse devirleri ve ortaklık zafiyetleri." },
      { icon: <Globe className="w-5 h-5" />, title: "KVKK & Uyumluluk", desc: "Kişisel Verilerin Korunması ve Yapay Zeka uyumluluk süreçleri yönetimi." },
      { icon: <ShieldCheck className="w-5 h-5" />, title: "İş Hukuku", desc: "İşçi-işveren uyuşmazlıkları, sözleşmeler ve fesih süreçlerinin güvenli yönetimi." }
    ],
    faqTitle: "Sıkça Sorulan Sorular",
    faq: [
      { q: "Neden yapay zeka destekli çalışıyorsunuz?", a: "Rutini ve içtihat taramalarını hızlandırmak, böylece size daha kısa sürede, daha uygun maliyetle ama en az bir o kadar da kusursuz hizmet sunabilmek için YZ sistemlerini araç olarak kullanıyoruz." },
      { q: "Hangi dillerde sözleşme hazırlıyorsunuz?", a: "Sözleşmelerinizi başta Türkçe ve İngilizce olmak üzere uluslararası standartlarda hazırlıyor, inceliyor ve revize ediyoruz." },
      { q: "Gizlilik ve verilerimizin güvenliği nasıl sağlanıyor?", a: "Yapay zeka araçlarımızı kapalı devre şirket ağlarında ve anonimleştirilmiş verilerle kullanıyoruz. Müşteri gizliliği bizim için en üst düzey kırmızı çizgidir." }
    ],
    bottomTitle: "İşletmenizi güvenceye alın",
    bottomSubtitle: "Modern, hızlı ve güvenilir hukuk danışmanlığı ile tanışın.",
    langBtn: "English"
  },
  en: {
    badge: "THE LAW FIRM OF THE FUTURE",
    title: "AI-Powered Legal Solutions for Fast-Moving Companies",
    subtitle: "We operate with the speed of AI and conclude with the certainty of Att. Emre Durmuş. Technology-focused, transparent, and agile legal services for start-ups and scale-ups.",
    ctaPrimary: "Book a Call (1 Hour Response)",
    ctaSecondary: "How we work",
    whyTitle: "Why Choose Us?",
    whyDesc: "Traditional law firms are slow and have unpredictable costs. By putting AI at the core of our operations, we save you time and money.",
    features: [
      {
        icon: <Clock className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "1 Hour Response Time",
        desc: "Business moves fast. Your legal team should too. We respond to every request within exactly one hour."
      },
      {
        icon: <ShieldCheck className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "Predictable Pricing",
        desc: "Turn your legal costs into predictable growth expenses through our subscription and fixed-fee billing models."
      },
      {
        icon: <MessageSquare className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "Seamless Communication",
        desc: "We integrate directly with your company's communication tools. No ticket systems or portals, just direct dialogue."
      },
      {
        icon: <Zap className="w-6 h-6 text-gold-700 dark:text-gold-400" />,
        title: "AI-Powered, Lawyer Validated",
        desc: "You get the speed of AI in research, and the vast experience of Att. Emre Durmuş in strategy and final execution."
      }
    ],
    expertiseTitle: "Our Expertise",
    expertise: [
      { icon: <FileText className="w-5 h-5" />, title: "Commercial Contracts", desc: "Non-Disclosure Agreements (NDA), Supplier Agreements, Franchise Agreements." },
      { icon: <Briefcase className="w-5 h-5" />, title: "Corporate Law", desc: "Company formations, general assembly procedures, share transfers, and partnership agreements." },
      { icon: <Globe className="w-5 h-5" />, title: "Data Privacy & Compliance", desc: "GDPR, KVKK compliance, and managing AI regulatory processes within your organization." },
      { icon: <ShieldCheck className="w-5 h-5" />, title: "Employment Law", desc: "Safe management of employee-employer disputes, employment contracts, and termination processes." }
    ],
    faqTitle: "Frequently Asked Questions",
    faq: [
      { q: "Why use AI for legal services?", a: "We use AI to accelerate routine work and case law screening. This allows us to provide faster, more cost-effective, and flawless service." },
      { q: "What languages do you draft contracts in?", a: "We draft, review, and revise your contracts at international standards, primarily in Turkish and English." },
      { q: "How do you ensure data security and privacy?", a: "We use AI tools within closed-loop corporate networks and with completely anonymized data. Client confidentiality is our red line." }
    ],
    bottomTitle: "Secure your business operations",
    bottomSubtitle: "Meet modern, fast, and reliable legal consulting.",
    langBtn: "Türkçe"
  }
};

export default function AIHukukClient() {
  const [lang, setLang] = useState<'tr' | 'en'>('tr');
  const t = content[lang];

  const toggleLanguage = () => {
    setLang(prev => prev === 'tr' ? 'en' : 'tr');
  };

  return (
    <div className="bg-ivory-100 dark:bg-slate-950 text-slate-900 dark:text-white min-h-screen font-sans flex flex-col transition-colors duration-300">
      <Header />
      
      {/* Navbar overlay for language toggle */}
      <div className="fixed top-24 right-4 md:right-8 z-50">
        <button 
          onClick={toggleLanguage}
          className="bg-white/90 hover:bg-white dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-white backdrop-blur-md border border-slate-300 dark:border-white/10 px-4 py-2 rounded-full text-sm font-medium transition-all shadow-xl flex items-center gap-2"
        >
          <Globe className="w-4 h-4" />
          {t.langBtn}
        </button>
      </div>

      <main className="flex-grow pt-20">
        {/* Hero Section */}
        <section className="relative pt-20 pb-20 md:pt-32 md:pb-32 overflow-hidden">
                    
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <div className="inline-block px-4 py-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 text-gold-700 dark:text-gold-300 text-xs font-semibold tracking-wider mb-6">
              {t.badge}
            </div>
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-medium mb-8 leading-tight text-slate-900 dark:text-white">
              {lang === 'tr' ? (
                <>Hızlı Büyüyen Şirketler İçin <br/><span className="italic text-gold-700 dark:text-gold-400">Yapay Zeka Destekli</span> Hukuk</>
              ) : (
                <><span className="italic text-gold-700 dark:text-gold-400">AI-Powered</span> Legal Solutions <br/>for Fast-Moving Companies</>
              )}
            </h1>
            <p className="text-slate-600 dark:text-slate-300 text-lg md:text-xl max-w-3xl mx-auto mb-10 leading-relaxed">
              {t.subtitle}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link prefetch={false} href="/randevu" className="w-full sm:w-auto px-8 py-4 bg-primary-950 hover:bg-primary-800 dark:bg-gold-500 dark:hover:bg-gold-400 text-white dark:text-slate-950 rounded-lg font-medium transition-all flex items-center justify-center">
                {t.ctaPrimary}
                <ArrowRight className="ml-2 w-5 h-5" />
              </Link>
              <a href="#nasil-calisiyoruz" className="w-full sm:w-auto px-8 py-4 bg-white dark:bg-white/5 text-slate-900 dark:text-white border border-slate-200 dark:border-white/10 rounded-lg font-medium transition-all text-center">
                {t.ctaSecondary}
              </a>
            </div>
          </div>

          {/* Hero Image */}
          <div className="mt-20 max-w-6xl mx-auto px-4 sm:px-6 relative">
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-2xl">
              <Image 
                src={coverSrc("ai-terazi", 1280)}
                alt=""
                width={1280}
                height={720}
                className="w-full object-cover max-h-[500px]"
                priority
              />
            </div>
          </div>
        </section>

        {/* Why Us / Features Section */}
        <section id="nasil-calisiyoruz" className="py-24 relative border-t border-slate-200 dark:border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6 text-slate-900 dark:text-white">{t.whyTitle}</h2>
              <p className="text-slate-600 dark:text-slate-400 text-lg">{t.whyDesc}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {t.features.map((feature, idx) => (
                <div key={idx} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl p-8 hover:bg-slate-100/50 dark:hover:bg-white/10 transition-colors duration-300">
                  <div className="w-12 h-12 rounded-lg bg-gold-500/10 flex items-center justify-center mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Mid Image Break */}
        <section className="py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-3xl overflow-hidden relative h-[400px] border border-slate-200 dark:border-white/10">
              <Image 
                src={coverSrc("ai-ag", 1280)}
                alt=""
                fill
                className="object-cover"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-primary-950/60">
                <h2 className="font-serif text-3xl md:text-5xl font-medium text-center px-4 leading-tight text-white">
                  {lang === 'tr' ? 'Hukuku Teknolojinin Hızıyla Buluşturuyoruz' : 'Uniting Law with the Speed of Technology'}
                </h2>
              </div>
            </div>
          </div>
        </section>

        {/* Expertise Section */}
        <section className="py-24 border-t border-slate-200 dark:border-white/5 bg-gradient-to-b from-transparent to-ivory-200/40 dark:to-primary-950/40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl md:text-4xl font-medium text-slate-900 dark:text-white">{t.expertiseTitle}</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.expertise.map((item, idx) => (
                <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-white/5 hover:border-gold-500/60 transition-all group">
                  <div className="text-gold-700 dark:text-gold-400 mb-4 group-hover:scale-110 transition-transform">{item.icon}</div>
                  <h3 className="text-lg font-bold mb-2 text-slate-900 dark:text-white/90">{item.title}</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="py-24 border-t border-slate-200 dark:border-white/5">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-center mb-12 text-slate-900 dark:text-white">{t.faqTitle}</h2>
            <div className="space-y-6">
              {t.faq.map((item, idx) => (
                <div key={idx} className="bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg p-6">
                  <h3 className="text-xl font-medium mb-3 text-slate-900 dark:text-white">{item.q}</h3>
                  <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Bottom */}
        <section className="py-24 relative overflow-hidden border-t border-slate-200 dark:border-white/5 bg-slate-100 dark:bg-primary-950/60">
          <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6 text-slate-900 dark:text-white">{t.bottomTitle}</h2>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-10">{t.bottomSubtitle}</p>
            <Link prefetch={false} href="/randevu" className="inline-flex px-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg font-bold text-lg transition-all items-center shadow-xl">
              {t.ctaPrimary}
              <ArrowRight className="ml-2 w-5 h-5" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
