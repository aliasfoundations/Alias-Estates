import React from 'react';

export default function CtaFooterSection({ onOpenAudit }) {
  return (
    <footer className="relative pt-10 pb-10 md:pt-16 md:pb-12 overflow-hidden bg-gradient-to-b from-white via-sky-50/40 to-sky-100/60">
      {/* Background Soft Pastel Aurora Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[750px] h-[450px] bg-gradient-to-tr from-rose-200/35 via-emerald-100/25 to-rose-100/20 blur-3xl pointer-events-none -z-10" />

      {/* Giant Typography Watermark matching screenshot 9 */}
      <div className="relative max-w-6xl mx-auto px-4 overflow-hidden">
        {/* Subtle huge watermark behind the footer card */}
        <div className="absolute -top-12 sm:-top-28 md:-top-32 left-1/2 -translate-x-1/2 text-[60px] sm:text-[150px] md:text-[220px] font-black tracking-tight text-neutral-900/[0.03] select-none pointer-events-none leading-none z-0">
          ALIAS
        </div>

        {/* White Rounded Footer Card matching screenshot 9 */}
        <div className="relative z-10 rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-neutral-200/90 p-4 sm:p-10 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Column 1: Brand & Bio */}
            <div className="md:col-span-5 space-y-4 text-left">
              <a href="#" className="inline-block">
                <img
                  src="/assets/alias-logo.png"
                  alt="ALIAS Estates by ALIAS Foundations"
                  className="h-12 w-auto object-contain"
                />
              </a>
              <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-500 leading-[1.6] max-w-sm font-normal">
                ALIAS Estates — the real estate marketing agency and content studio that creates, personalizes, and publishes content for real estate professionals.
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
                  <a href="#dashboard" className="hover:text-black transition-colors">
                    Our dashboard
                  </a>
                </li>
                <li>
                  <a href="#testimonials" className="hover:text-black transition-colors">
                    Testimonials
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
                    onClick={() => onOpenAudit('get-started')}
                    className="hover:text-black transition-colors cursor-pointer"
                  >
                    Get started
                  </button>
                </li>
                <li>
                  <a href="#connect" className="hover:text-black transition-colors">
                    Connect with us
                  </a>
                </li>
                <li>
                  <a href="#calendly" className="hover:text-black transition-colors">
                    Book a call
                  </a>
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
