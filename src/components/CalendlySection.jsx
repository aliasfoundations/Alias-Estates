import React from 'react';
import { Calendar, Clock, Video, Sparkles, ExternalLink } from 'lucide-react';

// Replace with your live Calendly scheduling link anytime
export const CALENDLY_URL = 'https://calendly.com/bruce-aliasfoundations/30min';

export default function CalendlySection() {
  return (
    <section id="calendly" className="relative py-8 md:py-12 bg-white overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-[28px] md:rounded-[34px] bg-[#0e1017] text-white p-6 sm:p-12 md:p-16 lg:p-20 shadow-[0_14px_40px_rgba(0,0,0,0.1)] relative overflow-hidden md:min-h-[420px] flex items-center">
          {/* Subtle brand glow */}
          <div className="hidden md:block absolute -top-28 -right-28 w-96 h-96 rounded-full bg-[#FF184C]/25 blur-3xl pointer-events-none" />
          <div className="hidden md:block absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-rose-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center text-left">
            {/* Left Copy */}
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-[13px] font-bold tracking-wider uppercase text-rose-300 mb-6">
                <Calendar size={14} />
                <span>Calendly • 1-on-1 Strategy Call</span>
              </div>

              <h2 className="text-[34px] md:text-[44px] lg:text-[52px] font-bold leading-[1.15] tracking-tight text-white mb-4 sm:mb-5">
                Book a 15-minute{' '}
                <span className="font-playfair italic font-bold text-[#FF184C]">discovery</span> call
              </h2>

              <p className="text-[17px] md:text-[19px] text-neutral-300 leading-[1.65] mb-8 max-w-2xl font-normal">
                Pick a time directly on our calendar. We’ll review your current feed, walk you through the ALIAS dashboard, and map out your next 30 days of content.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[14px] md:text-[15px] text-neutral-200">
                <div className="flex items-center gap-2.5">
                  <Clock size={17} className="text-[#FF184C] shrink-0" />
                  <span>1-on-1 strategy session</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Video size={17} className="text-[#FF184C] shrink-0" />
                  <span>Choose a timing of your convenience</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Sparkles size={17} className="text-[#FF184C] shrink-0" />
                  <span>Free first audit</span>
                </div>
              </div>
            </div>

            {/* Right Booking Card */}
            <div className="lg:col-span-5 rounded-3xl bg-white/5 border border-white/12 p-6 sm:p-8 flex flex-col justify-between gap-6">
              {/* Host Profile */}
              <div className="flex items-start gap-4 pb-5 border-b border-white/10">
                <img
                  src="/assets/praveen-bruce.jpg"
                  alt="Praveen Bruce — Founder & CEO of ALIAS Foundations"
                  className="w-24 h-24 sm:w-28 sm:h-28 aspect-square rounded-2xl object-cover border border-white/15 shrink-0 shadow-md"
                />
                <div className="min-w-0">
                  <div className="text-[16px] sm:text-[17px] font-bold text-white leading-tight">
                    Praveen Bruce
                  </div>
                  <div className="text-[12px] font-semibold text-[#FF184C] mt-0.5">
                    Founder &amp; CEO, ALIAS Foundations
                  </div>
                  <p className="text-[12.5px] sm:text-[13px] text-neutral-300 leading-[1.5] mt-2">
                    Real estate brand strategist helping agents, team leads, and brokerages turn consistent content into inbound buyer &amp; seller listings.
                  </p>
                </div>
              </div>

              <div>
                <div className="text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-3.5">
                  Next available slots
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {['Today • 2 PM', 'Tmrw • 11 AM', 'Thu • 3:30 PM'].map((slot) => (
                    <a
                      key={slot}
                      href={CALENDLY_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-3 rounded-xl bg-white/10 hover:bg-[#FF184C] text-[11px] sm:text-[12px] font-semibold text-white transition-colors leading-tight whitespace-nowrap flex items-center justify-center"
                    >
                      {slot}
                    </a>
                  ))}
                </div>
              </div>

              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full text-[16px] sm:text-[17px] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-lg shadow-[#FF184C]/30 transition-all group"
              >
                <span>Schedule via Calendly</span>
                <ExternalLink size={17} className="group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
