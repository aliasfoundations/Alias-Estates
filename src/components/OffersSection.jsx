import React from 'react';
import {
  Calendar,
  Share2,
  Sparkles,
  Video,
  Palette,
  TrendingUp,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';

const OFFERS = [
  {
    id: 'calendar',
    icon: Calendar,
    badge: 'CORE STUDIO',
    accentBg: 'bg-rose-50',
    accentText: 'text-[#FF184C]',
    title: '30-Day Custom Content Calendar',
    desc: 'A full month of high-converting carousels, market breakdowns, and listing posts tailored to your city and niche.',
    bullets: ['Pre-written hooks & captions', 'Local neighborhood stats', '1-click monthly approval']
  },
  {
    id: 'autopost',
    icon: Share2,
    badge: 'DISTRIBUTION',
    accentBg: 'bg-blue-50',
    accentText: 'text-blue-600',
    title: 'Multi-Platform Auto-Posting',
    desc: 'We format and publish automatically across Instagram, Facebook, LinkedIn, and your Google Business Profile.',
    bullets: ['Optimal posting times', 'Platform-native sizing', 'Zero manual scheduling']
  },
  {
    id: 'editing',
    icon: Video,
    badge: 'PRODUCTION',
    accentBg: 'bg-purple-50',
    accentText: 'text-purple-600',
    title: 'Reel & Listing Photo Editing',
    desc: 'Send raw walkthrough clips or listing photos—we turn them into scroll-stopping Reels and twilight-graded visuals.',
    bullets: ['Dynamic captions & pacing', 'Trending real estate audio', 'Sky & color enhancement']
  },
  {
    id: 'brand',
    icon: Palette,
    badge: 'IDENTITY',
    accentBg: 'bg-amber-50',
    accentText: 'text-amber-600',
    title: 'Bespoke Brokerage Brand Kit',
    desc: 'Every post uses your exact logo, typography, and color palette so your feed looks unmistakably yours—never Canva-generic.',
    bullets: ['Custom design system', 'Tone-of-voice matching', 'Consistent grid aesthetic']
  },
  {
    id: 'scripts',
    icon: Sparkles,
    badge: 'IDEATION',
    accentBg: 'bg-emerald-50',
    accentText: 'text-emerald-600',
    title: 'Weekly Viral Hooks & Scripts',
    desc: 'Never stare at a blank screen. Get curated talking-head scripts and local market angles built around what buyers ask.',
    bullets: ['60-second reel scripts', 'Buyer & seller FAQ hooks', 'Market update talking points']
  },
  {
    id: 'leads',
    icon: TrendingUp,
    badge: 'CONVERSION',
    accentBg: 'bg-rose-50',
    accentText: 'text-[#FF184C]',
    title: 'Lead-Capture Guides & DM Funnels',
    desc: 'Turn profile visitors into real buyer and seller conversations with custom lead magnets and story call-to-actions.',
    bullets: ['Buyer & seller checklists', 'DM trigger prompts', 'Tracked link-in-bio flow']
  }
];

export default function OffersSection({ onOpenAudit }) {
  return (
    <section id="offers" className="relative py-24 md:py-28 bg-[#fafafa] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 md:mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-5 shadow-xs">
            <span>Things we offer</span>
          </div>

          <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3] mb-3 sm:mb-4">
            Everything your real estate brand needs to{' '}
            <span className="font-playfair italic font-bold text-[#FF184C]">stand out</span>
          </h2>

          <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] font-normal max-w-2xl mx-auto">
            Book a call with us for a free audit of your business — plus custom brand systems, content, and publishing built for busy agents and brokerages.
          </p>
        </div>

        {/* 6-Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {OFFERS.map((offer) => {
            const Icon = offer.icon;
            return (
              <div
                key={offer.id}
                className="group rounded-3xl bg-white border border-neutral-200/90 p-6 sm:p-7 text-left shadow-[0_10px_30px_rgba(0,0,0,0.03)] hover:shadow-[0_18px_45px_rgba(0,0,0,0.07)] hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <div
                      className={`w-11 h-11 rounded-2xl ${offer.accentBg} ${offer.accentText} flex items-center justify-center shrink-0`}
                    >
                      <Icon size={20} />
                    </div>
                    <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-600">
                      {offer.badge}
                    </span>
                  </div>

                  <h3 className="text-[20px] md:text-[22px] font-bold text-neutral-900 leading-[1.3] mb-2">
                    {offer.title}
                  </h3>

                  <p className="text-[14px] sm:text-[15px] text-neutral-600 leading-[1.6] font-normal mb-5">
                    {offer.desc}
                  </p>
                </div>

                <ul className="space-y-2 pt-4 border-t border-neutral-100">
                  {offer.bullets.map((bullet, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2 text-[13px] font-medium text-neutral-700"
                    >
                      <CheckCircle2 size={14} className="text-[#FF184C] shrink-0" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <div className="mt-12 text-center flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => onOpenAudit('offers')}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full text-[16px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer group"
          >
            <span>Get started</span>
            <ArrowRight size={17} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
          <a
            href="#connect"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-[15px] font-semibold text-neutral-800 bg-white hover:bg-neutral-100 border border-neutral-200 transition-all"
          >
            <span>Book a discovery call</span>
          </a>
        </div>
      </div>
    </section>
  );
}
