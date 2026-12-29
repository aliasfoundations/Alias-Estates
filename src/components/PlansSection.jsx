import React, { useState } from 'react';
import { Check, Sparkles, ArrowRight } from 'lucide-react';

const COMMON_DELIVERABLES = [
  'Private Vantage Client CRM Access',
  'IG, Facebook & LinkedIn Bio Optimization',
  'Monthly Content Calendar & 1-Click Approvals',
  'Custom Hooks, Captions & Hashtag Strategy',
  'Live Reels Performance Analytics',
  'Centralized Docs & Billing',
  'Digitals (Banners, WhatsApp Flyers, Posters)',
];

const PLANS = [
  {
    id: 'foundation',
    name: 'Foundation',
    badge: 'Starter',
    monthlyPrice: '$800',
    quarterlyPrice: '$2,160',
    quarterlyMonthly: '$720/mo',
    weekly: '5 Reels/wk · 6 Posts/wk',
    featured: false,
    features: [
      '25 Posts / month (18 Carousels + 7 Static)',
      '22 Reel scripts with different hooks',
      '20 edited Reels / month (3 Normal + 2 Trial)',
      'Weekly Audit & Advisory',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    badge: 'Core · Most Popular',
    monthlyPrice: '$1,500',
    quarterlyPrice: '$4,050',
    quarterlyMonthly: '$1,350/mo',
    weekly: '8 Reels/wk · 12 Posts/wk',
    featured: true,
    features: [
      '50 Posts / month (35 Carousels + 15 Static)',
      '34 Reel scripts with different hooks',
      '32 edited Reels / month (5 Normal + 3 Trial)',
      'DM Openers, Follow Up & Tactical Insights',
      'Weekly Audit & Market Trends Research',
      'Meta/IG Ads management (ad spend separate) & bi-weekly strategy reviews',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    badge: 'Maximum Volume',
    monthlyPrice: '$2,800',
    quarterlyPrice: '$7,500',
    quarterlyMonthly: '$2,500/mo',
    weekly: '15 Reels/wk · 21 Posts/wk',
    featured: false,
    features: [
      '85 Posts / month (60 Carousels + 25 Static)',
      '65 Reel scripts + scripts for all content',
      '60 edited Reels / month (10 Normal + 5 Trial)',
      '5 Additional Trial Reels / month FREE',
      'DM Openers, Follow Up & Tactical Insights',
      'Competitor Analysis & Market Trends Research',
      'Meta/IG Ads management (ad spend separate) & bi-weekly strategy reviews',
    ],
  },
];

export default function PlansSection({ onOpenAudit }) {
  const [billing, setBilling] = useState('monthly'); // 'monthly' | 'quarterly'

  return (
    <section id="plans" className="py-20 sm:py-28 bg-[#FAFAFA] border-t border-neutral-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-[#FF184C] border border-rose-100">
            <Sparkles className="w-3.5 h-3.5" />
            Packages &amp; Deliverables
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-950">
            Choose Your <span className="font-serif italic text-[#FF184C]">Growth</span> Engine
          </h2>
          <p className="text-sm sm:text-base text-neutral-600">
            Every plan includes full access to our private Vantage Client App for content approvals, analytics, and docs.
          </p>

          {/* Monthly / Quarterly Toggle */}
          <div className="pt-2 flex justify-center">
            <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white border border-neutral-200 shadow-xs">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-neutral-950 text-white'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('quarterly')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                  billing === 'quarterly'
                    ? 'bg-[#FF184C] text-white'
                    : 'text-neutral-600 hover:text-neutral-950'
                }`}
              >
                Quarterly
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    billing === 'quarterly'
                      ? 'bg-white/20 text-white'
                      : 'bg-rose-50 text-[#FF184C]'
                  }`}
                >
                  ~10% off
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Plan Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-3xl p-6 sm:p-8 flex flex-col justify-between transition ${
                plan.featured
                  ? 'bg-[#111827] text-white border border-neutral-800 shadow-2xl lg:-translate-y-2'
                  : 'bg-white text-neutral-900 border border-neutral-200/90 shadow-sm'
              }`}
            >
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xl font-bold tracking-tight">{plan.name}</h3>
                  <span
                    className={`text-[11px] font-semibold px-3 py-1 rounded-full ${
                      plan.featured
                        ? 'bg-[#FF184C] text-white'
                        : 'bg-neutral-100 text-neutral-700'
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl sm:text-4xl font-bold tracking-tight">
                      {billing === 'monthly' ? plan.monthlyPrice : plan.quarterlyPrice}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        plan.featured ? 'text-neutral-400' : 'text-neutral-500'
                      }`}
                    >
                      {billing === 'monthly' ? '/ month' : '/ quarter'}
                    </span>
                  </div>
                  <div
                    className={`text-xs mt-1 font-medium ${
                      plan.featured ? 'text-rose-300' : 'text-[#FF184C]'
                    }`}
                  >
                    {billing === 'quarterly'
                      ? `${plan.quarterlyMonthly} · ~10% quarterly savings`
                      : plan.weekly}
                  </div>
                  {billing === 'quarterly' && (
                    <div
                      className={`text-[11px] mt-0.5 ${
                        plan.featured ? 'text-neutral-400' : 'text-neutral-500'
                      }`}
                    >
                      {plan.weekly}
                    </div>
                  )}
                </div>

                <ul className="space-y-2.5 pt-4 border-t border-current/10">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs sm:text-[13px] leading-relaxed">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.featured ? 'text-[#FF184C]' : 'text-[#FF184C]'
                        }`}
                      />
                      <span className={plan.featured ? 'text-neutral-200' : 'text-neutral-700'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenAudit?.(`plan_${plan.id}_${billing}`)}
                className={`mt-8 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-xs font-bold transition cursor-pointer ${
                  plan.featured
                    ? 'bg-[#FF184C] hover:bg-[#E01442] text-white shadow-lg shadow-[#FF184C]/25'
                    : 'bg-neutral-950 hover:bg-[#FF184C] text-white'
                }`}
              >
                Get Started with {plan.name}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Common Deliverables */}
        <div className="rounded-3xl bg-white border border-neutral-200/90 p-6 sm:p-7">
          <div className="text-xs font-bold uppercase tracking-wider text-neutral-400 mb-4 text-center">
            Included in All Plans · Powered by Vantage App
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {COMMON_DELIVERABLES.map((item) => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium bg-neutral-50 border border-neutral-200/80 text-neutral-700"
              >
                <Check className="w-3.5 h-3.5 text-[#FF184C]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
