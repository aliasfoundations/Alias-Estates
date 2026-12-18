import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function FeedShowcaseSection({ onOpenAudit }) {
  const showcasePosts = [
    {
      title: 'JUST LISTED • $1.25M',
      tag: 'NEW EXCLUSIVE',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'HOW TO HOLD OFF HIGHER RATES',
      tag: 'RATE STRATEGY',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'A DAY IN THE LIFE',
      tag: 'AGENT LIFESTYLE',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'YOUR FIRST HOME OFFER',
      tag: 'BUYER GUIDE',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'BEST SEASON TO BUY A HOME?',
      tag: 'MARKET INSIGHT',
      image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: '10 HABITS OF TOP INVESTORS',
      tag: 'INVESTING',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'CHOOSE WELL • ARCHITECTURE',
      tag: 'DESIGN TOUR',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'WHICH PART OF AUSTIN FITS YOU?',
      tag: 'NEIGHBORHOODS',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'MUST-TRY CAFES IN S. CONGRESS',
      tag: 'LOCAL GUIDE',
      image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'FROM OFFER TO KEYS',
      tag: 'CHECKLIST',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'MODERN MINIMALIST PENTHOUSE',
      tag: 'LUXURY CONDOS',
      image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'APPRAISAL GAPS EXPLAINED',
      tag: 'CLOSING TIPS',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
    }
  ];

  return (
    <section className="relative py-14 md:py-28 overflow-hidden bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Banner with 3D isometric perspective matching screenshot 8 */}
        <div className="relative rounded-3xl md:rounded-[40px] bg-white border border-neutral-200/80 shadow-xl overflow-hidden p-6 sm:p-10 md:p-14 min-h-[460px] sm:min-h-[520px] flex flex-col justify-center">
          {/* Left Hero Content inside Banner */}
          <div className="relative z-20 max-w-sm sm:max-w-md text-left">
            <div className="text-[14px] leading-[1.4] font-semibold text-neutral-500 mb-2 sm:mb-3 tracking-wide">
              What you'll post with ALIAS
            </div>

            <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3] mb-3 sm:mb-4">
              Your feed, <br />
              <span className="bg-gradient-to-r from-[#FF184C] via-[#FF3366] to-[#E11D48] bg-clip-text text-transparent">
                already full.
              </span>
            </h2>

            <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 leading-[1.6] mb-5 sm:mb-8 font-normal">
              Posts built for real estate, tailored to your market and your brand. You pick, ALIAS posts.
            </p>

            <button
              onClick={() => onOpenAudit('feed-showcase')}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-[16px] lg:text-[18px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-md shadow-[#FF184C]/25 hover:shadow-lg hover:shadow-[#FF184C]/35 transition-all cursor-pointer group"
            >
              <span>Explore our work</span>
              <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform text-white">
                →
              </span>
            </button>
          </div>

          {/* Right: 3D Isometric Angled Grid matching screenshot 8 */}
          <div
            className="absolute top-[12%] sm:top-[-10%] -right-16 sm:right-[-5%] w-[440px] sm:w-[720px] md:w-[900px] h-[480px] sm:h-[650px] pointer-events-none md:pointer-events-auto select-none opacity-45 sm:opacity-90 md:opacity-100 transition-all"
            style={{
              transform: 'rotate(-12deg) skewX(-8deg) scale(0.95)',
              transformOrigin: 'top right'
            }}
          >
            {/* Soft left gradient fade mask so text on left is super readable */}
            <div className="absolute inset-y-0 left-0 w-36 sm:w-64 bg-gradient-to-r from-white via-white/80 to-transparent z-10" />

            <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
              {showcasePosts.map((card, idx) => (
                <div
                  key={idx}
                  className="w-32 sm:w-40 md:w-52 aspect-[9/13] rounded-xl sm:rounded-2xl overflow-hidden shadow-lg border border-white/40 relative group hover:scale-105 transition-all duration-300 bg-neutral-900"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/10" />

                  <div className="absolute top-1.5 sm:top-2.5 left-1.5 sm:left-2.5">
                    <span className="px-1.5 py-0.5 rounded text-[7px] sm:text-[8px] font-bold bg-white/25 backdrop-blur-md text-white">
                      {card.tag}
                    </span>
                  </div>

                  <div className="absolute bottom-2 sm:bottom-2.5 inset-x-2 sm:inset-x-2.5 text-white">
                    <div className="text-[9px] sm:text-[11px] font-bold leading-tight line-clamp-2">
                      {card.title}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
