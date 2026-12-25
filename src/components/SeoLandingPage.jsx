import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Plus, Minus, BookOpen } from 'lucide-react';
import { SEO_PAGES, SEO_PAGE_LIST } from '../data/seoPages';

export default function SeoLandingPage({ slug, onOpenAudit }) {
  const page = SEO_PAGES[slug] || SEO_PAGE_LIST[0];
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const canonicalUrl = `https://aliasestates.site${page.slug}`;
    document.title = page.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', page.metaDescription);

    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', page.title);

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', page.metaDescription);

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.setAttribute('content', canonicalUrl);

    const scriptId = 'seo-page-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    const ldScript = document.createElement('script');
    ldScript.id = scriptId;
    ldScript.type = 'application/ld+json';
    ldScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Service',
          name: page.badge,
          serviceType: page.badge,
          description: page.metaDescription,
          url: canonicalUrl,
          provider: {
            '@type': 'Organization',
            name: 'ALIAS Estates',
            alternateName: ['ALIAS Foundations', 'ALIAS Foundations Inc.'],
            url: 'https://aliasestates.site/'
          }
        },
        {
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: 'https://aliasestates.site/'
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: page.badge,
              item: canonicalUrl
            }
          ]
        }
      ]
    });
    document.head.appendChild(ldScript);

    window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      const cleanupEl = document.getElementById(scriptId);
      if (cleanupEl) cleanupEl.remove();
    };
  }, [page]);

  const otherPages = SEO_PAGE_LIST.filter((item) => item.slug !== page.slug);

  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] text-[#121316]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            ALIAS Estates Home
          </a>
          <div className="flex items-center gap-3">
            <a
              href="/playbook"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-700 hover:text-[#FF184C] transition"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Free Playbook
            </a>
            <button
              type="button"
              onClick={() => onOpenAudit(page.slug)}
              className="px-4 py-2 rounded-full text-xs font-bold text-white bg-[#FF184C] hover:bg-[#E01442] transition cursor-pointer"
            >
              Book Free Audit
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-14">
        {/* Hero */}
        <section className="text-center max-w-3xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white border border-neutral-200 text-[13px] font-semibold text-neutral-700 shadow-xs">
            <span>{page.badge}</span>
          </div>

          <h1 className="text-[32px] sm:text-[42px] md:text-[50px] font-bold tracking-tight text-neutral-900 leading-[1.15]">
            {page.h1Start}{' '}
            <span className="font-playfair italic font-bold text-[#FF184C]">{page.h1Accent}</span>{' '}
            {page.h1End}
          </h1>

          <p className="text-[16px] sm:text-[18px] text-neutral-600 leading-[1.65] max-w-2xl mx-auto">
            {page.subtitle}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAudit(page.slug)}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[15px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-[0_8px_24px_rgba(255,24,76,0.28)] transition cursor-pointer"
            >
              Get Your Free Business Audit
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="/playbook"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[14px] font-semibold text-neutral-800 bg-white border border-neutral-200 hover:bg-neutral-50 transition"
            >
              <BookOpen className="w-4 h-4 text-[#FF184C]" />
              Download 2027 Playbook
            </a>
          </div>
        </section>

        {/* Overview */}
        <section className="rounded-3xl bg-white border border-neutral-200/90 p-7 sm:p-10 shadow-[0_12px_36px_rgba(0,0,0,0.04)]">
          <h2 className="text-[22px] sm:text-[26px] font-bold text-neutral-900 mb-3">
            {page.overviewTitle}
          </h2>
          <p className="text-[15px] sm:text-[16px] text-neutral-600 leading-[1.7]">
            {page.overviewBody}
          </p>
        </section>

        {/* Deliverables */}
        <section className="space-y-6">
          <h2 className="text-[24px] sm:text-[28px] font-bold text-neutral-900 text-center">
            What&apos;s Included With{' '}
            <span className="font-playfair italic text-[#FF184C]">ALIAS Estates</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {page.deliverables.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-white border border-neutral-200/90 p-6 shadow-xs space-y-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#FF184C] shrink-0" />
                  <h3 className="text-[17px] font-bold text-neutral-900">{item.title}</h3>
                </div>
                <p className="text-[14.5px] text-neutral-600 leading-[1.6]">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-3xl bg-white border border-neutral-200/90 p-7 sm:p-10">
          <h2 className="text-[22px] sm:text-[26px] font-bold text-neutral-900 mb-4">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-neutral-200">
            {page.faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                  >
                    <h3 className="text-[16px] font-semibold text-neutral-900">{faq.q}</h3>
                    <span className="w-7 h-7 rounded-full bg-neutral-100 flex items-center justify-center shrink-0 text-neutral-600">
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 text-[14.5px] text-neutral-600 leading-[1.65] pr-6">
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Cross-links for SEO & Navigation */}
        <section className="space-y-4">
          <h2 className="text-[18px] font-bold text-neutral-900">
            Explore More Real Estate Growth Solutions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {otherPages.map((other) => (
              <a
                key={other.slug}
                href={other.slug}
                className="rounded-2xl bg-white border border-neutral-200/90 p-5 hover:border-[#FF184C]/50 transition group"
              >
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF184C] mb-1.5">
                  {other.badge}
                </div>
                <div className="text-[14px] font-semibold text-neutral-900 group-hover:text-[#FF184C] transition">
                  {other.h1Start} {other.h1Accent} {other.h1End}
                </div>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-neutral-200/80 bg-white py-6 px-4 text-center text-xs text-neutral-500">
        © {new Date().getFullYear()} ALIAS Foundations Inc. • ALIAS Estates •{' '}
        <a href="/" className="underline hover:text-neutral-900">
          aliasestates.site
        </a>
      </footer>
    </div>
  );
}
