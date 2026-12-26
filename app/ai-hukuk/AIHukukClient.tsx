"use client";

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { OFFICE_HOURS } from "@/lib/contact";
import { coverSrc } from "@/lib/covers";
import { ArrowRight, ShieldCheck, Search, Globe, MessageSquare, Briefcase, FileText } from 'lucide-react';

/**
 * Metinler TBB Reklam Yasağı Yönetmeliği'ne göre yazılmıştır (özellikle m. 7/d ve
 * m. 11): uzmanlık iddiası, başka bürolarla kıyaslama, süre/ücret vaadi ve
 * üstünlük bildiren ifade eklemeyin.
 */
const content = {
  tr: {
    badge: "HUKUK VE TEKNOLOJİ",
    subtitle: "Şirketlerin ve girişimlerin sözleşme, ortaklık, iş hukuku ve kişisel veri konularında hukuki danışmanlık veriyoruz. Yapay zekâdan araştırma ve taslak aşamasında yardımcı araç olarak yararlanıyoruz.",
    ctaPrimary: "Randevu Al",
    ctaSecondary: "Nasıl Çalışıyoruz?",
    whyTitle: "Nasıl Çalışıyoruz?",
    whyDesc: "Yapay zekâ hazırlık aşamasında kullanılan bir araçtır. Hukuki değerlendirmeyi avukat yapar, son kararı avukat verir.",
    features: [
      { icon: <Search className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Araştırma", desc: "Mevzuat ve içtihat taramasında yapay zekâdan yararlanıyoruz. Sonuçları Av. Emre Durmuş değerlendirir." },
      { icon: <FileText className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Taslak ve inceleme", desc: "Sözleşme taslaklarının hazırlığında yapay zekâ kullanılabilir. Metne son hâlini avukat verir." },
      { icon: <ShieldCheck className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Önleyici danışmanlık", desc: "Sözleşmeler ve şirket işlemleri imzalanmadan önce incelenir; olası riskler ve seçenekler size açıklanır." },
      { icon: <MessageSquare className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Görüşme ve iletişim", desc: `Görüşmeler randevuyla yapılır (${OFFICE_HOURS}). Randevuyu bu siteden, telefonla veya WhatsApp üzerinden alabilirsiniz.` },
    ],
    expertiseTitle: "Şirketlere Yönelik Çalışma Alanları",
    expertise: [
      { icon: <FileText className="w-5 h-5" />, title: "Ticari Sözleşmeler", desc: "Gizlilik sözleşmeleri (NDA), tedarik ve bayilik sözleşmeleri." },
      { icon: <Briefcase className="w-5 h-5" />, title: "Şirketler Hukuku", desc: "Şirket kuruluşu, genel kurul işlemleri, pay devri ve ortaklar arasındaki uyuşmazlıklar." },
      { icon: <Globe className="w-5 h-5" />, title: "KVKK ve Uyum", desc: "Kişisel verilerin korunması ve yapay zekâ kullanımına ilişkin uyum süreçleri." },
      { icon: <ShieldCheck className="w-5 h-5" />, title: "İş Hukuku", desc: "İş sözleşmeleri, fesih süreçleri ve işçi-işveren uyuşmazlıkları." },
    ],
    faqTitle: "Sıkça Sorulan Sorular",
    faq: [
      { q: "Yapay zekâyı hangi işlerde kullanıyorsunuz?", a: "Mevzuat ve içtihat taraması ile taslak hazırlığı gibi işlerde yardımcı araç olarak kullanıyoruz. Yapay zekânın ürettiği metin hukuki görüş yerine geçmez; değerlendirmeyi avukat yapar." },
      { q: "Hangi dillerde sözleşme hazırlıyorsunuz?", a: "Türkçe ve İngilizce sözleşmeler hazırlıyor, inceliyor ve revize ediyoruz." },
      { q: "Bilgilerimin gizliliği nasıl korunuyor?", a: "Avukatın sır saklama yükümlülüğü, yapay zekâdan yararlanılan işlerde de geçerlidir. Sitedeki sohbet asistanına yazdıklarınız yanıt üretilmesi için yapay zekâ hizmet sağlayıcısına iletilir; kişisel verilerin kimlere aktarıldığını KVKK ve Gizlilik sayfasında açıklıyoruz." },
    ],
    bottomTitle: "Görüşme Randevusu",
    bottomSubtitle: "Şirketinizin hukuki sorularını görüşmek için randevu alabilirsiniz.",
    breakTitle: "Araç yapay zekâ, karar avukatın",
    langBtn: "English",
  },
  en: {
    badge: "LAW AND TECHNOLOGY",
    subtitle: "We advise companies and start-ups on contracts, corporate matters, employment law and data protection. We use AI as a supporting tool for research and drafting.",
    ctaPrimary: "Book an Appointment",
    ctaSecondary: "How We Work",
    whyTitle: "How We Work",
    whyDesc: "AI is a tool we use at the preparation stage. The legal assessment and the final decision are made by a lawyer.",
    features: [
      { icon: <Search className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Research", desc: "We use AI when searching legislation and case law. Attorney Emre Durmuş evaluates the results." },
      { icon: <FileText className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Drafting and review", desc: "AI may be used when preparing contract drafts. A lawyer gives the text its final form." },
      { icon: <ShieldCheck className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Preventive advice", desc: "Contracts and corporate transactions are reviewed before signing, and possible risks and options are explained to you." },
      { icon: <MessageSquare className="w-6 h-6 text-gold-700 dark:text-gold-400" />, title: "Meetings and contact", desc: "Meetings are held by appointment on weekdays, 09:00–18:00. You can book through this website, by phone or via WhatsApp." },
    ],
    expertiseTitle: "Practice Areas for Companies",
    expertise: [
      { icon: <FileText className="w-5 h-5" />, title: "Commercial Contracts", desc: "Non-disclosure agreements (NDA), supply and dealership agreements." },
      { icon: <Briefcase className="w-5 h-5" />, title: "Corporate Law", desc: "Company formation, general assembly procedures, share transfers and shareholder disputes." },
      { icon: <Globe className="w-5 h-5" />, title: "Data Protection and Compliance", desc: "Personal data protection (KVKK) and compliance matters related to the use of AI." },
      { icon: <ShieldCheck className="w-5 h-5" />, title: "Employment Law", desc: "Employment contracts, termination procedures and employer-employee disputes." },
    ],
    faqTitle: "Frequently Asked Questions",
    faq: [
      { q: "What do you use AI for?", a: "We use it as a supporting tool for searching legislation and case law and for preparing drafts. AI-generated text does not replace legal advice; the assessment is made by a lawyer." },
      { q: "In which languages do you draft contracts?", a: "We draft, review and revise contracts in Turkish and English." },
      { q: "How is my information kept confidential?", a: "A lawyer's duty of confidentiality also applies to work in which AI is used. What you write to the chat assistant on this website is sent to an AI service provider to generate a reply; our KVKK and Privacy page (in Turkish) explains with whom personal data is shared." },
    ],
    bottomTitle: "Book a Meeting",
    bottomSubtitle: "You can make an appointment to discuss your company's legal questions.",
    breakTitle: "AI is the tool, the lawyer decides",
    langBtn: "Türkçe",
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
                <>Girişimler İçin <br/><span className="italic text-gold-700 dark:text-gold-400">Hukuk ve Yapay Zekâ</span></>
              ) : (
                <><span className="italic text-gold-700 dark:text-gold-400">Law and AI</span> <br/>for Start-ups</>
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
                  {t.breakTitle}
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
