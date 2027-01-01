import React from 'react';
import Link from 'next/link';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import KentselDonusumClient from '@/components/KentselDonusumClient';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Metadata } from "next";
import { breadcrumbJsonLd, DEFAULT_OG_IMAGE, ORGANIZATION_ID, pageMetadata, SITE_URL } from "@/lib/seo";
import { PHONE_HREF } from "@/lib/contact";
import { faqs } from "@/data/faq";
import { getPost } from "@/lib/posts";

const PATH = "/kentsel-donusum-rehberi";
const TITLE = "Kentsel Dönüşüm Süreci Nasıl İşler? Salt Çoğunluk ve Pay Satışı Rehberi";
const DESCRIPTION =
  "6306 sayılı Kanun'a göre kentsel dönüşüm adım adım: riskli yapı tespiti, salt çoğunlukla karar, tebligat, 15 günlük süre ve pay satışı.";

export const metadata: Metadata = pageMetadata({
    title: "Kentsel Dönüşüm Rehberi: %50+1 ve Pay Satışı",
    description: DESCRIPTION,
    path: PATH,
    openGraph: { type: "article" },
});

const LAW_URL = "https://www.mevzuat.gov.tr/mevzuat?MevzuatNo=6306&MevzuatTur=1&MevzuatTertip=5";

/** Etkileşimli araç yalnızca seçili adımı gösterir; sürecin tamamı burada düz metin olarak da yer alır. */
const STEPS: { title: string; text: string }[] = [
  {
    title: "Riskli yapı tespiti",
    text: "Maliklerden biri, lisanslı bir kuruluşa başvurarak binanın riskli yapı olup olmadığını tespit ettirebilir. Diğer maliklerin onayı gerekmez.",
  },
  {
    title: "Tebligat ve itiraz",
    text: "Tespit binaya asılır, e-Devlet'ten bildirilir ve muhtarlıkta 15 gün ilan edilir. İlanın son günü tebliğ tarihi sayılır; malikler tebliğden itibaren 15 gün içinde itiraz edebilir.",
  },
  {
    title: "Toplantı ve salt çoğunlukla karar",
    text: "Malikler toplantıya çağrılır. Hisseleri oranında paydaşların salt çoğunluğu; yeniden yapım, pay satışı ve kat karşılığı sözleşme konusunda karar alabilir. Karar, bina yıkılmadan önce de alınabilir.",
  },
  {
    title: "Kararın katılmayanlara bildirilmesi",
    text: "Karar ve teklif, katılmayan maliklere noter aracılığıyla veya muhtarlıkta 15 gün ilan edilerek bildirilir. Malikin teklifi kabul etmek için 15 günü vardır.",
  },
  {
    title: "Pay satışı",
    text: "Teklifi kabul etmeyen malikin arsa payı, rayiç değerinden az olmamak üzere anlaşan paydaşlara açık artırmayla satılır. Riskli yapılarda paydaşlar almazsa anlaşmaya uymayı kabul eden üçüncü kişilere de satılabilir ve satış sonuç alınana kadar tekrarlanır.",
  },
  {
    title: "Yıkım, ruhsat ve yeni yapı",
    text: "Bina tahliye edilip yıkılır, yapı ruhsatı alınır ve inşaat başlar. Yapım işinde müteahhitten kaynaklanan uzun gecikmelerde sözleşmenin feshi için de salt çoğunlukla karar alınabilir.",
  },
];

const COMPARISON: [string, string, string][] = [
  ["Karar çoğunluğu", "Hisseleri oranında en az üçte iki", "Hisseleri oranında salt çoğunluk"],
  ["Riskli yapı tespitinin tebliği", "Maliklere ayrı ayrı tebligat", "Binaya asma, e-Devlet bildirimi ve muhtarlıkta 15 gün ilan"],
  ["Karara katılmayana bildirim", "Noter aracılığıyla", "Noter aracılığıyla veya muhtarlıkta 15 gün ilanla"],
];

const RELATED_POSTS = [
  "kentsel-donusumde-imza-atmayan-malikin-payi-satilir-mi-salt-cogunluk-rayic-deger-dava",
  "tasinmaz-hukukunda-son-gelismeler-kentsel-donusum",
];

export default function KentselDonusumRehberi() {
  const guideFaqs = faqs.filter((faq) => faq.category === "Kentsel Dönüşüm");
  const posts = RELATED_POSTS.map((id) => getPost(id)).filter((post) => post !== undefined);

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: TITLE,
    description: DESCRIPTION,
    image: [`${SITE_URL}${DEFAULT_OG_IMAGE.url}`],
    inLanguage: "tr-TR",
    mainEntityOfPage: `${SITE_URL}${PATH}`,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    author: {
      "@type": "Person",
      "@id": `${SITE_URL}/hakkimizda#emre-durmus`,
      name: "Av. Emre Durmuş",
      url: `${SITE_URL}/hakkimizda`,
    },
    publisher: { "@id": ORGANIZATION_ID },
    citation: { "@type": "Legislation", name: "6306 sayılı Afet Riski Altındaki Alanların Dönüştürülmesi Hakkında Kanun", url: LAW_URL },
  };

  return (
    <div className="bg-ivory-100 dark:bg-slate-950 min-h-screen flex flex-col transition-colors duration-300">
      <Header />
      <main className="flex-grow pt-24 pb-20">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(breadcrumbJsonLd([{ name: "Kentsel Dönüşüm Rehberi", path: PATH }])),
          }}
        />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Başlık */}
          <div className="text-center mb-16 pt-8 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-primary-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-800 dark:text-blue-400 text-sm font-semibold tracking-wide mb-6 border border-blue-200/50 dark:border-blue-900/40 shadow-sm">
              <Sparkles className="w-4 h-4 text-gold-500" /> 6306 SAYILI KANUN REHBERİ
            </div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-slate-100 mb-6 leading-tight font-serif">
              {TITLE}
            </h1>
            <p className="text-lg md:text-xl text-slate-700 dark:text-slate-400 leading-relaxed max-w-3xl mx-auto">
              Kentsel dönüşümde yeniden yapım kararı için artık üçte iki değil, <strong className="text-primary-900 dark:text-gold-500">hisseleri oranında paydaşların salt çoğunluğu (%50+1)</strong> yeterlidir. Karara katılmayan malikin payı, bildirimden itibaren 15 gün içinde anlaşma olmazsa rayiç değerinden az olmamak üzere açık artırmayla satılabilir.
            </p>
            <p className="mt-5 text-sm text-slate-600 dark:text-slate-400">
              Hazırlayan: <Link prefetch={false} href="/hakkimizda" rel="author" className="font-semibold text-primary-900 underline underline-offset-4 dark:text-gold-400">Av. Emre Durmuş</Link>
            </p>
          </div>

          {/* Sürecin tamamı: taranabilir, yazdırılabilir düz metin */}
          <section aria-labelledby="adim-adim" className="mb-16">
            <h2 id="adim-adim" className="font-serif text-3xl font-bold text-slate-900 dark:text-slate-100">
              Kentsel dönüşüm adım adım nasıl ilerler?
            </h2>
            <ol className="mt-8 space-y-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-900 font-semibold text-white dark:bg-gold-500 dark:text-slate-950">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-100">{step.title}</h3>
                    <p className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="salt-cogunluk" className="mb-16">
            <h2 id="salt-cogunluk" className="font-serif text-3xl font-bold text-slate-900 dark:text-slate-100">
              Salt çoğunluk nasıl hesaplanır?
            </h2>
            <p className="mt-4 leading-relaxed text-slate-700 dark:text-slate-300">
              Çoğunluk, malik sayısına göre değil <strong>arsa payına göre</strong> hesaplanır. Örneğin arsa payları toplamı 100 olan bir binada, paylarının toplamı 50&apos;yi aşan malikler karar alabilir. On malikten yedisi kabul etse bile bu kişilerin payları toplamı 50&apos;yi aşmıyorsa çoğunluk sağlanmış olmaz.
            </p>
            <div className="mt-8 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900">
              <table className="w-full min-w-[36rem] text-left text-[15px] text-slate-700 dark:text-slate-300">
                <caption className="px-5 pt-5 text-left font-semibold text-slate-900 dark:text-slate-100">
                  7471 sayılı Kanun (9 Kasım 2023) neyi değiştirdi?
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th scope="col" className="px-5 py-3">Konu</th>
                    <th scope="col" className="px-5 py-3">Önceki kural</th>
                    <th scope="col" className="px-5 py-3">Bugünkü kural</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON.map(([topic, before, after]) => (
                    <tr key={topic} className="border-b border-slate-100 last:border-0 dark:border-slate-800">
                      <th scope="row" className="px-5 py-3 font-semibold text-slate-900 dark:text-slate-100">{topic}</th>
                      <td className="px-5 py-3">{before}</td>
                      <td className="px-5 py-3">{after}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              Dayanak: <a href={LAW_URL} target="_blank" rel="noopener noreferrer" className="text-primary-800 underline underline-offset-2 dark:text-gold-400">6306 sayılı Kanun m. 3 ve m. 6</a>
            </p>
          </section>

          {/* Etkileşimli adımlar ve durum analizi */}
          <KentselDonusumClient />

          <section aria-labelledby="kd-sorular" className="mt-16">
            <h2 id="kd-sorular" className="font-serif text-3xl font-bold text-slate-900 dark:text-slate-100">
              Kentsel dönüşümde sık sorulanlar
            </h2>
            <dl className="mt-6 space-y-6">
              {guideFaqs.map((faq) => (
                <div key={faq.id}>
                  <dt className="font-semibold text-lg text-slate-900 dark:text-slate-100">{faq.question}</dt>
                  <dd className="mt-1.5 leading-relaxed text-slate-700 dark:text-slate-300">
                    {faq.shortAnswer ?? faq.answer.split("\n\n")[0]}{" "}
                    <Link prefetch={false} href={`/sss#${faq.id}`} aria-label={`Ayrıntılı cevap: ${faq.question}`} className="font-semibold text-primary-800 hover:underline dark:text-gold-400">
                      Ayrıntılı cevap
                    </Link>
                  </dd>
                </div>
              ))}
            </dl>
            <h2 className="mt-12 font-serif text-2xl font-bold text-slate-900 dark:text-slate-100">Ayrıntılı yazılar</h2>
            <ul className="mt-4 space-y-2">
              {posts.map((post) => (
                <li key={post.id}>
                  <Link prefetch={false} href={`/blog/${post.id}`} className="inline-flex items-start gap-2 text-primary-800 hover:underline dark:text-gold-400">
                    <ArrowRight className="mt-1 h-4 w-4 shrink-0" /> {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* İletişim çağrısı */}
          <div className="mt-16 bg-gradient-to-br from-primary-900 to-slate-900 dark:from-slate-900/80 dark:to-slate-950/80 rounded-3xl p-8 md:p-12 text-center shadow-xl text-white relative overflow-hidden border border-slate-800">
            <div className="absolute inset-0 bg-[radial-gradient(#bf8d3d_1px,transparent_1px)] [background-size:24px_24px] opacity-5" />
            <div className="relative z-10 space-y-6">
              <h2 className="text-3xl font-bold font-serif">Binanızın durumunu birlikte değerlendirelim</h2>
              <p className="text-slate-300 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
                Toplantı çağrısı, 15 günlük süreler ve pay satışı belirli usullere bağlıdır. Elinizdeki tebligatı veya sözleşme taslağını getirerek durumunuzu görüşebilirsiniz.
              </p>
              <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
                <Link prefetch={false} href="/randevu?konu=Gayrimenkul%20Hukuku" className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-600 text-slate-950 px-8 py-4 rounded-xl font-bold text-lg hover:shadow-lg transition-all">
                  Randevu Oluşturun <ArrowRight className="w-5 h-5" />
                </Link>
                <a href={PHONE_HREF} className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-xl font-bold text-lg border border-slate-700 transition-all">
                  Bizi Arayın
                </a>
              </div>
            </div>
          </div>

        </div>
      </main>
      <Footer />
    </div>
  );
}
