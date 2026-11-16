import React from 'react';
import { ArrowRight } from 'lucide-react';

export default function CtaFooterSection({ onOpenAudit }) {
  return (
    <footer className="relative pt-24 pb-12 overflow-hidden bg-gradient-to-b from-white via-sky-50/40 to-sky-100/60">
      {/* Background Soft Pastel Aurora Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[750px] h-[450px] bg-gradient-to-tr from-rose-200/35 via-emerald-100/25 to-rose-100/20 blur-3xl pointer-events-none -z-10" />

      {/* Pre-footer Call to Action matching screenshot 9 */}
      <div className="max-w-4xl mx-auto px-4 text-center mb-12 sm:mb-24 relative z-10">
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3] mb-3 sm:mb-5 px-1">
          Your next month of content <br />
          can be ready today
        </h2>

        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto mb-6 sm:mb-9 leading-[1.6] font-normal px-2">
          Create your account and see your first posts, tailored to your business, your market and your brand.
        </p>

        {/* CTA Button */}
        <div className="flex flex-col items-center gap-2.5 sm:gap-3">
          <button
            onClick={() => onOpenAudit('pre-footer')}
            className="inline-flex items-center gap-1.5 sm:gap-2 px-6 sm:px-8 py-2.5 sm:py-3.5 rounded-full text-[16px] lg:text-[18px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer group"
          >
            <span>Start for free</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform text-white">
              →
            </span>
          </button>
          <div className="text-[14px] leading-[1.4] text-neutral-500 flex flex-wrap justify-center items-center gap-1.5 sm:gap-2 mt-0.5 sm:mt-1">
            <span>Free audit</span>
            <span>•</span>
            <span>30% off your first month</span>
            <span>•</span>
            <span>Cancel anytime</span>
          </div>
        </div>
      </div>

      {/* Giant Typography Watermark matching screenshot 9 */}
      <div className="relative max-w-6xl mx-auto px-4 overflow-hidden">
        {/* Subtle huge watermark behind the footer card */}
        <div className="absolute -top-12 sm:-top-28 md:-top-32 left-1/2 -translate-x-1/2 text-[60px] sm:text-[150px] md:text-[220px] font-black tracking-tight text-neutral-900/[0.03] select-none pointer-events-none leading-none z-0">
          ALIAS
        </div>

        {/* White Rounded Footer Card matching screenshot 9 */}
        <div className="relative z-10 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-neutral-200/90 shadow-[0_15px_45px_rgba(0,0,0,0.04)] p-4 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Column 1: Brand & Bio */}
            <div className="md:col-span-5 space-y-4 text-left">
              <a href="#" className="inline-block">
                <img
                  src="/assets/alias-logo.png"
                  alt="ALIAS"
                  className="h-12 w-auto object-contain"
                />
              </a>
              <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-500 leading-[1.6] max-w-sm font-normal">
                The studio that creates, personalizes and posts content for real estate professionals.
              </p>
              <div className="text-[14px] leading-[1.4] text-neutral-400 pt-2">
                © {new Date().getFullYear()} ALIAS Foundations Inc. All rights reserved.
              </div>
            </div>

            {/* Column 2: Product */}
            <div className="md:col-span-2 space-y-3 text-left">
              <div className="text-[14px] leading-[1.4] font-bold text-neutral-900 tracking-wider">Product</div>
              <ul className="space-y-2 text-[14px] leading-[1.4] text-neutral-600 font-medium">
                <li>
                  <a href="#content" className="hover:text-black transition-colors">
                    Our content
                  </a>
                </li>
                <li>
                  <a href="#how-it-works" className="hover:text-black transition-colors">
                    How it works
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-black transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-black transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Account */}
            <div className="md:col-span-2 space-y-3 text-left">
              <div className="text-[14px] leading-[1.4] font-bold text-neutral-900 tracking-wider">Account</div>
              <ul className="space-y-2 text-[14px] leading-[1.4] text-neutral-600 font-medium">
                <li>
                  <button
                    onClick={() => onOpenAudit('free-audit')}
                    className="hover:text-black transition-colors cursor-pointer"
                  >
                    Free audit
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onOpenAudit('signup')}
                    className="hover:text-black transition-colors cursor-pointer"
                  >
                    Get started
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Legal */}
            <div className="md:col-span-3 space-y-3 text-left">
              <div className="text-[14px] leading-[1.4] font-bold text-neutral-900 tracking-wider">Legal</div>
              <ul className="space-y-2 text-[14px] leading-[1.4] text-neutral-600 font-medium">
                <li>
                  <a href="#" className="hover:text-black transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-black transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-black transition-colors">
                    Your Privacy Choices
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
