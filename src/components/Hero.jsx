import React from 'react';
import { Sparkles, TrendingUp, CheckCircle2, Clock, Share2 } from 'lucide-react';
import { InstagramIcon, FacebookIcon, LinkedinIcon, GoogleIcon } from './BrandIcons';

function StepBrandIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="8.5" stroke="white" strokeWidth="1.75" strokeOpacity="0.35" />
      <circle cx="12" cy="12" r="4.5" fill="#FF184C" />
      <path d="M12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function StepStudioIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <rect x="3.5" y="5" width="17" height="14" rx="4" fill="white" fillOpacity="0.18" stroke="white" strokeWidth="1.75" />
      <path d="M10 9.5L15.5 12L10 14.5V9.5Z" fill="white" />
    </svg>
  );
}

function StepLeadsIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
      <path d="M4 16.5L9.5 11L13 14.5L20 7.5" stroke="#111827" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.5 7.5H20V12" stroke="#FF184C" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="20" cy="7.5" r="2" fill="#FF184C" />
    </svg>
  );
}

export default function Hero({ onOpenAudit }) {
  const pillars = [
    {
      step: '01',
      icon: StepBrandIcon,
      accent: 'bg-gradient-to-br from-[#18181B] to-[#111827] border border-white/10 shadow-[0_8px_18px_-4px_rgba(17,24,39,0.35),inset_0_1px_0_rgba(255,255,255,0.22)]',
      title: 'Brand & Market Sync',
      desc: 'We lock in your brokerage colors, fonts, voice, and local market comps so every piece feels 100% yours.'
    },
    {
      step: '02',
      icon: StepStudioIcon,
      accent: 'bg-gradient-to-br from-[#FF184C] to-[#E01442] border border-white/20 shadow-[0_8px_20px_-4px_rgba(255,24,76,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]',
      title: 'Studio-Grade Production',
      desc: 'Our team writes, designs, and edits 30 days of carousels, Reels, and market breakdowns for you.'
    },
    {
      step: '03',
      icon: StepLeadsIcon,
      accent: 'bg-white border border-neutral-200/90 shadow-[0_6px_16px_rgba(17,24,39,0.08),inset_0_1px_0_rgba(255,255,255,1)]',
      title: 'Auto-Publish & Inbound Leads',
      desc: 'Approve in 2 minutes. ALIAS publishes everywhere and turns views into buyer & seller DMs.'
    }
  ];

  return (
    <section className="relative md:min-h-[100dvh] flex flex-col justify-start md:justify-center pt-24 pb-12 md:pt-28 md:pb-16 overflow-hidden">
      {/* Background soft ambient gradient blobs */}
      <div className="md:hidden absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,24,76,0.08),transparent_55%),radial-gradient(circle_at_top_right,rgba(16,185,129,0.06),transparent_50%)] pointer-events-none -z-10" />
      <div className="hidden md:block absolute top-0 left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-rose-200/40 via-emerald-100/30 to-rose-100/20 blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
      <div className="hidden md:block absolute top-10 right-[-10%] w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-rose-200/30 via-emerald-200/25 to-amber-100/20 blur-3xl pointer-events-none -z-10 animate-pulse-glow" />

      <div className="max-w-6xl mx-auto px-4 text-center relative">
        {/* Floating Animated Social Icons & Sparkles (Desktop / Tablet) */}
        <div className="hidden md:block pointer-events-none">
          {/* Top-Left: Instagram */}
          <div
            style={{ '--rot': '-8deg', animationDelay: '0s' }}
            className="animate-float-hero absolute left-6 lg:left-14 top-8 w-12 h-12 rounded-2xl bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex items-center justify-center"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white">
              <InstagramIcon size={17} />
            </div>
          </div>

          {/* Bottom-Left: Facebook + Sparkle */}
          <div
            style={{ '--rot': '6deg', animationDelay: '1.2s' }}
            className="animate-float-hero absolute left-10 lg:left-24 top-52 w-11 h-11 rounded-2xl bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex items-center justify-center"
          >
            <div className="w-7 h-7 rounded-xl bg-[#1877F2] flex items-center justify-center text-white">
              <FacebookIcon size={15} />
            </div>
          </div>
          <Sparkles className="absolute left-28 lg:left-40 top-28 w-4 h-4 text-[#FF184C]/50 animate-pulse" />

          {/* Top-Right: LinkedIn + Sparkle */}
          <div
            style={{ '--rot': '8deg', animationDelay: '0.7s' }}
            className="animate-float-hero absolute right-6 lg:right-14 top-6 w-12 h-12 rounded-2xl bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex items-center justify-center"
          >
            <div className="w-8 h-8 rounded-xl bg-[#0A66C2] flex items-center justify-center text-white">
              <LinkedinIcon size={16} />
            </div>
          </div>

          {/* Bottom-Right: Google + Sparkle */}
          <div
            style={{ '--rot': '-6deg', animationDelay: '1.8s' }}
            className="animate-float-hero absolute right-10 lg:right-24 top-48 w-11 h-11 rounded-2xl bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_12px_30px_rgba(0,0,0,0.06)] flex items-center justify-center"
          >
            <div className="w-7 h-7 rounded-xl bg-white border border-neutral-100 flex items-center justify-center">
              <GoogleIcon size={16} />
            </div>
          </div>
          <Sparkles className="absolute right-28 lg:right-40 top-32 w-4 h-4 text-amber-400/70 animate-pulse" />
        </div>

        {/* Catchy Eyebrow Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_2px_10px_rgba(0,0,0,0.04)] mb-6">
          <span className="w-2 h-2 rounded-full bg-[#FF184C] animate-pulse" />
          <span className="text-[13px] leading-[1.4] font-semibold tracking-tight text-neutral-700">
            Where Top Agents Become Brands
          </span>
        </div>

        {/* Hero Title (H1 max: 36px mobile, 48px tablet, 64px desktop, line-height 1.2x) */}
        <h1 className="text-[36px] md:text-[48px] lg:text-[64px] font-bold tracking-tight text-neutral-900 leading-[1.2] mb-4 sm:mb-6 max-w-5xl mx-auto px-1">
          Your ambition. Our expertise. <br />
          <span className="bg-gradient-to-r from-[#FF184C] via-[#FF3366] to-[#E11D48] bg-clip-text text-transparent">
            Real estate, reimagined.
          </span>
        </h1>

        {/* Subtitle (Body Text max: 16px mobile/tablet, 18px desktop, line-height 1.6x) */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-2xl mx-auto mb-7 sm:mb-9 leading-[1.6] font-normal px-2">
          ALIAS Estates (by ALIAS Foundations) is your dedicated real estate marketing agency &amp; digital growth partner—building bespoke brokerage brands, 30-day content calendars, edited Reels, and inbound lead systems.
        </p>

        {/* CTA Button */}
        <div className="flex flex-col items-center gap-3 mb-10 sm:mb-16">
          <button
            onClick={() => document.getElementById('calendly')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
            className="px-7 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#FF184C] hover:bg-[#E01442] text-white font-bold text-[16px] lg:text-[18px] leading-[1.4] shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Let's Build Together
          </button>
          <div className="text-[14px] leading-[1.4] text-neutral-400 flex flex-wrap justify-center items-center gap-1.5 sm:gap-2">
            <span>Free business audit when you book a call</span>
            <span>•</span>
            <span>Custom CRM &amp; systems</span>
            <span>•</span>
            <span>Built for real estate</span>
          </div>
        </div>

        {/* Big Showcase Card */}
        <div className="relative max-w-6xl mx-auto rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-neutral-200/80 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.07)] p-6 sm:p-10 md:p-12 transition-all overflow-hidden">
          {/* Card header */}
          <div className="text-center mb-6 sm:mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              <img
                src="/assets/alias-logo.png"
                alt="ALIAS Estates — Real Estate Marketing Agency"
                className="h-6 sm:h-8 w-auto object-contain mx-auto"
              />
            </div>
            <p className="text-[16px] md:text-[18px] leading-[1.6] font-medium text-neutral-600">
              Your complete real estate content engine — built to win listings.
            </p>
          </div>

          {/* 3-Step Studio Engine Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 text-left">
            {pillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl bg-[#fafafa] border border-neutral-200/80 p-5 sm:p-6 flex flex-col justify-between hover:border-neutral-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center ${item.accent}`}
                      >
                        <Icon />
                      </div>
                      <span className="text-[12px] font-bold tracking-wider text-neutral-400">
                        STEP {item.step}
                      </span>
                    </div>

                    <div className="text-[18px] font-bold text-neutral-900 leading-snug mb-2">
                      {item.title}
                    </div>
                    <p className="text-[14px] text-neutral-600 leading-[1.55] font-normal">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Metrics Strip */}
          <div className="mt-6 pt-5 border-t border-neutral-100 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="flex items-center justify-center gap-2 text-[13px] font-semibold text-neutral-700">
              <Clock size={15} className="text-[#FF184C] shrink-0" />
              <span>30 hrs/mo saved</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[13px] font-semibold text-neutral-700">
              <Share2 size={15} className="text-[#FF184C] shrink-0" />
              <span>4 platforms synced</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[13px] font-semibold text-neutral-700">
              <CheckCircle2 size={15} className="text-[#FF184C] shrink-0" />
              <span>2-min weekly approval</span>
            </div>
            <div className="flex items-center justify-center gap-2 text-[13px] font-semibold text-neutral-700">
              <TrendingUp size={15} className="text-[#FF184C] shrink-0" />
              <span>Avg. +420% reach</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
