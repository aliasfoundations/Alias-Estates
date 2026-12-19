import React, { useState } from 'react';
import { ArrowRight, Check, Sparkles, Sliders, Send } from 'lucide-react';

export default function HowItWorksSection({ onOpenAudit }) {
  const [activeStep, setActiveStep] = useState(1);

  return (
    <section id="how-it-works" className="relative py-14 md:py-28 overflow-hidden bg-white">
      <div className="max-w-6xl mx-auto px-4 text-center">
        {/* Pill Badge matching screenshot 5 */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-6">
          <span>How it works</span>
        </div>

        {/* Section Heading */}
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 max-w-2xl mx-auto mb-2.5 sm:mb-5 leading-[1.3] px-1">
          From zero to a full content <br />
          calendar in <span className="font-playfair italic font-bold text-[#FF184C]">3 steps</span>
        </h2>

        {/* Subhead */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto mb-6 sm:mb-8 font-normal leading-[1.6] px-2">
          No design skills, no prompts, no content strategy needed. ALIAS does the work behind the scenes.
        </p>

        {/* CTA Button */}
        <div className="flex flex-col items-center gap-2.5 sm:gap-3 mb-8 sm:mb-16">
          <button
            onClick={() => onOpenAudit('how-it-works')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-[16px] lg:text-[18px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-md shadow-[#FF184C]/25 hover:shadow-lg hover:shadow-[#FF184C]/35 transition-all cursor-pointer group"
          >
            <span>Get started</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform text-white">
              →
            </span>
          </button>
          <div className="text-[14px] leading-[1.4] text-neutral-400 flex flex-wrap justify-center items-center gap-1.5 sm:gap-2">
            <span>Free business audit when you book a call</span>
            <span>•</span>
            <span>Custom CRM &amp; systems</span>
            <span>•</span>
            <span>Built for real estate</span>
          </div>
        </div>

        {/* Step Tab Buttons */}
        <div className="flex items-center justify-center gap-1 sm:gap-4 max-w-md mx-auto mb-6 sm:mb-12 px-2">
          {[
            { num: 1, label: 'Profile Setup' },
            { num: 2, label: 'AI Strategy' },
            { num: 3, label: 'Auto-Publish' }
          ].map((s) => (
            <button
              key={s.num}
              onClick={() => setActiveStep(s.num)}
              className={`flex-1 py-1.5 sm:py-2 px-2 sm:px-3 rounded-full text-[14px] leading-[1.4] font-semibold transition-all cursor-pointer ${
                activeStep === s.num
                  ? 'bg-neutral-900 text-[#FF184C] font-bold shadow-sm'
                  : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
              }`}
            >
              Step {s.num}
            </button>
          ))}
        </div>

        {/* Step Content Container matching screenshot 5 */}
        <div className="max-w-5xl mx-auto rounded-2xl sm:rounded-3xl bg-neutral-50/70 border border-neutral-200/80 p-4 sm:p-10 text-left grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center shadow-sm">
          {/* Left Text Column */}
          <div className="lg:col-span-5 space-y-3 sm:space-y-4">
            {activeStep === 1 && (
              <>
                <div className="text-[14px] leading-[1.4] font-bold text-[#FF184C] uppercase tracking-wider">
                  Step 1
                </div>
                <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold text-neutral-900 leading-[1.3]">
                  ALIAS learns who you are
                </h2>
                <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] font-normal">
                  Add your website or fill out your profile in a few minutes. ALIAS learns your business, your market and the way you talk, and pulls in your logo, colors and visuals.
                </p>
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Extracts your brand colors & fonts</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Maps your target neighborhoods & price point</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Syncs your past listings and photography</span>
                  </div>
                </div>
              </>
            )}

            {activeStep === 2 && (
              <>
                <div className="text-[14px] leading-[1.4] font-bold text-[#FF184C] uppercase tracking-wider">
                  Step 2
                </div>
                <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold text-neutral-900 leading-[1.3]">
                  We build your custom month of content
                </h2>
                <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] font-normal">
                  Our system generates 30 days of high-converting carousels, video reel scripts, neighborhood breakdowns, and listing highlights tailored to your local audience.
                </p>
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>30 distinct, tailored content formats</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Captions written in your natural tone</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Automated local market statistics</span>
                  </div>
                </div>
              </>
            )}

            {activeStep === 3 && (
              <>
                <div className="text-[14px] leading-[1.4] font-bold text-[#FF184C] uppercase tracking-wider">
                  Step 3
                </div>
                <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold text-neutral-900 leading-[1.3]">
                  One click to approve, we post on schedule
                </h2>
                <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] font-normal">
                  Review your calendar in 2 minutes. Keep what you love, make quick tweaks if desired, and hit approve. ALIAS auto-publishes to Instagram, Facebook, LinkedIn, and Google.
                </p>
                <div className="pt-2 space-y-2">
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Direct API auto-publishing</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Cross-platform formatting</span>
                  </div>
                  <div className="flex items-center gap-2 text-[14px] leading-[1.4] text-neutral-700">
                    <span className="w-4 h-4 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Check size={10} />
                    </span>
                    <span>Full control: edit or pause anytime</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Right Column: Desktop Mockup matching screenshot 5 */}
          <div className="lg:col-span-7">
            {activeStep === 1 && (
              <div className="rounded-2xl bg-white border border-neutral-200/90 shadow-xl overflow-hidden flex flex-col sm:flex-row">
                {/* Sidebar */}
                <div className="w-full sm:w-44 bg-neutral-900 text-white p-4 text-[14px] leading-[1.4] flex flex-col justify-between">
                  <div>
                    <div className="mb-6 flex items-center gap-1.5">
                      <img
                        src="/assets/alias-logo.png"
                        alt="ALIAS"
                        className="h-5 w-auto brightness-0 invert"
                      />
                    </div>
                    <div className="space-y-2 font-medium">
                      <div className="p-1.5 rounded-lg bg-white/10 text-white">My profile</div>
                      <div className="p-1.5 text-neutral-400">Post ideas</div>
                      <div className="p-1.5 text-neutral-400">Calendar</div>
                      <div className="p-1.5 text-neutral-400">My accounts</div>
                    </div>
                  </div>
                  <div className="text-[14px] leading-[1.4] text-neutral-500 pt-4 border-t border-white/10">
                    Sarah Mitchell
                  </div>
                </div>

                {/* Profile Form Details matching screenshot 5 */}
                <div className="flex-1 p-5 text-neutral-900 text-[14px] leading-[1.4]">
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100 mb-4">
                    <h2 className="font-bold text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] text-neutral-900">My profile</h2>
                    <span className="px-2 py-0.5 rounded-full text-[14px] leading-[1.4] font-semibold bg-rose-50 text-[#FF184C] border border-emerald-200">
                      ✓ Profile complete
                    </span>
                  </div>

                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80"
                      alt="Sarah"
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-neutral-200"
                    />
                    <div>
                      <div className="font-bold text-neutral-900 text-[16px] lg:text-[18px] leading-[1.6]">Sarah Mitchell</div>
                      <div className="text-[14px] leading-[1.4] text-neutral-500">Apex Realty Austin</div>
                    </div>
                  </div>

                  {/* Form Attributes */}
                  <div className="space-y-2.5">
                    <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                      <div className="text-[14px] leading-[1.4] text-neutral-400 uppercase font-semibold">Specialties</div>
                      <div className="font-medium text-neutral-800 text-[14px] leading-[1.4]">Luxury, first-time buyers, single-family</div>
                    </div>

                    <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100">
                      <div className="text-[14px] leading-[1.4] text-neutral-400 uppercase font-semibold">Tone & Voice</div>
                      <div className="font-medium text-neutral-800 text-[14px] leading-[1.4]">Warm, approachable, market-savvy</div>
                    </div>

                    {/* Brand Colors */}
                    <div className="bg-neutral-50 p-2 rounded-lg border border-neutral-100 flex items-center justify-between">
                      <span className="text-[14px] leading-[1.4] text-neutral-400 uppercase font-semibold">Brand Colors</span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-4 h-4 rounded-full bg-[#1b2533] border border-neutral-300" />
                        <span className="w-4 h-4 rounded-full bg-[#d4af37] border border-neutral-300" />
                        <span className="w-4 h-4 rounded-full bg-[#f4ebd9] border border-neutral-300" />
                        <span className="w-4 h-4 rounded-full bg-[#3b414f] border border-neutral-300" />
                      </div>
                    </div>

                    {/* Visual Media library */}
                    <div>
                      <div className="text-[14px] leading-[1.4] text-neutral-400 uppercase font-semibold mb-1">Synced Photos (14)</div>
                      <div className="grid grid-cols-4 gap-1.5">
                        <img
                          src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=150&q=80"
                          alt="h1"
                          className="aspect-square rounded object-cover"
                        />
                        <img
                          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=150&q=80"
                          alt="h2"
                          className="aspect-square rounded object-cover"
                        />
                        <img
                          src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=150&q=80"
                          alt="h3"
                          className="aspect-square rounded object-cover"
                        />
                        <img
                          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=150&q=80"
                          alt="h4"
                          className="aspect-square rounded object-cover"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 2 && (
              <div className="rounded-3xl bg-[#0e1017] border border-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.28)] p-6 text-white relative overflow-hidden">
                <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#FF184C]/20 blur-3xl" />

                <div className="relative flex items-center justify-between gap-3 pb-4 border-b border-white/10 mb-5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#FF184C]/15 border border-[#FF184C]/30 flex items-center justify-center shrink-0">
                      <Sparkles size={16} className="text-[#FF184C]" />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        ALIAS Content Engine
                      </div>
                      <div className="text-base sm:text-lg font-bold text-white leading-tight">
                        30-Day Strategy Generated
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25 shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Ready for Review
                  </span>
                </div>

                <div className="relative grid grid-cols-3 gap-3 mb-5">
                  <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-[#FF184C] leading-none">
                      12
                    </div>
                    <div className="text-xs text-neutral-300 mt-1.5 font-medium">
                      Carousel Guides
                    </div>
                    <div className="mt-2.5 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-4/5 rounded-full bg-[#FF184C]" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-white leading-none">
                      8
                    </div>
                    <div className="text-xs text-neutral-300 mt-1.5 font-medium">
                      Reels &amp; Videos
                    </div>
                    <div className="mt-2.5 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-3/5 rounded-full bg-emerald-400" />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-white/[0.05] border border-white/10 text-center">
                    <div className="text-2xl sm:text-3xl font-bold text-white leading-none">
                      10
                    </div>
                    <div className="text-xs text-neutral-300 mt-1.5 font-medium">
                      Market Intel &amp; Proof
                    </div>
                    <div className="mt-2.5 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full w-3/4 rounded-full bg-amber-400" />
                    </div>
                  </div>
                </div>

                <div className="relative p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 text-xs sm:text-[13px] leading-relaxed text-neutral-200 flex items-start gap-2.5">
                  <span className="text-[#FF184C] font-bold">⚡</span>
                  <span>
                    All posts are formatted with proven hooks, custom captions, regional hashtags,
                    and your exact brand color palette.
                  </span>
                </div>
              </div>
            )}

            {activeStep === 3 && (
              <div className="rounded-2xl bg-white border border-neutral-200/90 shadow-xl p-5 text-neutral-900 text-[14px] leading-[1.4] text-center">
                <div className="w-12 h-12 rounded-full bg-rose-100 text-[#FF184C] flex items-center justify-center mx-auto mb-3">
                  <Check size={24} />
                </div>
                <h2 className="font-bold text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] mb-1">Calendar Approved & Active!</h2>
                <p className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] text-neutral-500 mb-5 max-w-xs mx-auto">
                  October content is queued and auto-publishing to Instagram, Facebook, LinkedIn and Google Business Profile.
                </p>
                <div className="flex items-center justify-center gap-3">
                  <span className="px-3 py-1 rounded-full bg-neutral-100 text-neutral-700 font-medium text-[14px] leading-[1.4]">
                    Auto-publish: ON
                  </span>
                  <span className="px-3 py-1 rounded-full bg-rose-50 text-emerald-700 font-medium text-[14px] leading-[1.4]">
                    Status: Active
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
