import React, { useState } from 'react';
import { ArrowRight, RotateCcw, Check, Sparkles } from 'lucide-react';

export default function ComparisonSection({ onOpenAudit }) {
  const [mode, setMode] = useState('multiple'); // 'multiple' | 'alias'

  const manualSteps = [
    'Find an idea',
    'Write the prompt',
    'Rewrite the copy',
    'Create the design',
    'Match your colors',
    'Find photos',
    'Write the caption',
    'Export',
    'Schedule'
  ];

  return (
    <section className="relative py-28 bg-[#fafafa] overflow-hidden">
      <div className="max-w-5xl mx-auto px-4 text-center">
        {/* Main Heading matching screenshot 6 */}
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 mb-2.5 sm:mb-3 leading-[1.3] px-1">
          You don't need another tool. <br />
          <span className="bg-gradient-to-r from-[#FF184C] via-[#FF3366] to-[#E11D48] bg-clip-text text-transparent">
            You need it done
          </span>
        </h2>

        {/* Subhead */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-2xl mx-auto mb-8 sm:mb-10 leading-[1.6] font-normal px-2">
          ChatGPT helps you write, Canva helps you design, Meta Business Suite helps you schedule.
          But you still have to put it all together.
        </p>

        {/* Segmented Toggle matching screenshot 6 */}
        <div className="inline-flex p-1 rounded-full bg-neutral-200/80 mb-8 sm:mb-12 shadow-inner">
          <button
            onClick={() => setMode('multiple')}
            className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[14px] leading-[1.4] font-semibold transition-all cursor-pointer ${
              mode === 'multiple'
                ? 'bg-neutral-900 text-white shadow-md'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            Multiple tools
          </button>
          <button
            onClick={() => setMode('alias')}
            className={`px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full text-[14px] leading-[1.4] font-semibold transition-all cursor-pointer ${
              mode === 'alias'
                ? 'bg-neutral-900 text-white shadow-md'
                : 'text-neutral-600 hover:text-black'
            }`}
          >
            With ALIAS
          </button>
        </div>

        {/* Comparison Showcase Container */}
        <div className="max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-neutral-100/70 border border-neutral-200/90 p-4 sm:p-12 shadow-sm transition-all duration-300">
          {mode === 'multiple' ? (
            /* WITH MULTIPLE TOOLS VIEW matching screenshot 6 */
            <div>
              <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold text-neutral-900 leading-[1.3] mb-5 sm:mb-8">
                With multiple tools
              </h2>

              {/* The Three Disconnected Apps */}
              <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-4 mb-6 sm:mb-10">
                <div className="px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-neutral-200 shadow-sm text-center">
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900">ChatGPT</h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">to write</div>
                </div>

                <span className="text-neutral-400 font-bold text-[16px]">+</span>

                <div className="px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-neutral-200 shadow-sm text-center">
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900">Canva</h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">to design</div>
                </div>

                <span className="text-neutral-400 font-bold text-[16px]">+</span>

                <div className="px-3.5 sm:px-5 py-2 sm:py-3 rounded-xl sm:rounded-2xl bg-white border border-neutral-200 shadow-sm text-center">
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900">Meta Business Suite</h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">to schedule</div>
                </div>
              </div>

              {/* FOR EVERY POST subhead */}
              <div className="text-[14px] leading-[1.4] font-bold tracking-widest uppercase text-neutral-400 mb-4 sm:mb-5">
                FOR EVERY POST
              </div>

              {/* Step pills flow with arrows */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 max-w-2xl mx-auto mb-6">
                {manualSteps.map((step, idx) => (
                  <React.Fragment key={step}>
                    <span className="px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white border border-neutral-200 text-neutral-700 text-[14px] leading-[1.4] font-medium shadow-xs">
                      {step}
                    </span>
                    {idx < manualSteps.length - 1 && (
                      <span className="text-neutral-400 text-[14px] leading-[1.4]">→</span>
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Red Loop Start Over Pill matching screenshot 6 */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-600 text-[14px] leading-[1.4] font-semibold mb-8">
                <RotateCcw size={12} />
                <span>Start over</span>
              </div>

              <div className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] font-medium text-neutral-500">
                And it's on you to put it all together
              </div>
            </div>
          ) : (
            /* WITH ALIAS VIEW */
            <div>
              <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold text-neutral-900 leading-[1.3] mb-8">
                With ALIAS
              </h2>

              {/* Unified Brand Hub */}
              <div className="inline-flex items-center gap-3 px-6 py-3.5 rounded-2xl bg-neutral-900 text-white shadow-md mb-8">
                <img
                  src="/assets/alias-logo-light.png"
                  alt="ALIAS"
                  className="h-6 w-auto"
                />
                <span className="text-[14px] leading-[1.4] text-neutral-300 font-medium">
                  End-to-end automated real estate content engine
                </span>
              </div>

              {/* FOR YOUR ENTIRE MONTH subhead */}
              <div className="text-[14px] leading-[1.4] font-bold tracking-widest uppercase text-[#FF184C] mb-6">
                FOR YOUR ENTIRE MONTH
              </div>

              {/* Seamless 3-step solution */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto mb-8 text-left">
                <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-[#9F1239] font-bold text-[14px] leading-[1.4] flex items-center justify-center mb-2">
                    1
                  </div>
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-1">
                    Everything Built
                  </h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">
                    30 days of custom designs, local market facts, and captions ready in your inbox.
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-[#9F1239] font-bold text-[14px] leading-[1.4] flex items-center justify-center mb-2">
                    2
                  </div>
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-1">
                    2-Minute Review
                  </h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">
                    One-click approval or quick adjustments from your phone or desktop.
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-neutral-200 shadow-sm">
                  <div className="w-6 h-6 rounded-full bg-rose-100 text-[#9F1239] font-bold text-[14px] leading-[1.4] flex items-center justify-center mb-2">
                    3
                  </div>
                  <h2 className="text-[28px] md:text-[32px] lg:text-[40px] leading-[1.3] font-bold text-neutral-900 mb-1">
                    Hands-Free Posting
                  </h2>
                  <div className="text-[14px] leading-[1.4] text-neutral-500">
                    Automatically scheduled and published to Instagram, Facebook, LinkedIn & Google.
                  </div>
                </div>
              </div>

              <div className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] font-semibold text-[#E11D48] flex items-center justify-center gap-1.5">
                <Check size={16} />
                <span>Zero prompts. Zero design tweaking. Zero headaches.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
