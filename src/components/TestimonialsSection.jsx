import React from 'react';

export default function TestimonialsSection({ onOpenAudit }) {
  const testimonials = [
    {
      id: 0,
      initial: 'G',
      name: 'Gregory M.',
      role: 'Broker / Owner, Austin Hill Country',
      story: 'Had zero social presence and was losing listings.',
      quote: '"We signed 3 listings in 6 weeks with ALIAS. Our brand finally matches our luxury service."',
      stat1Number: '$3.4M',
      stat1Label: 'new listings',
      stat2Number: '6 wks',
      stat2Label: 'to 1st commission',
      ctaText: 'Do what Gregory did'
    },
    {
      id: 1,
      initial: 'M',
      name: 'Mathilde R.',
      role: 'Real estate agent, Miami',
      story: 'No time or ideas to post. Followed her ALIAS calendar.',
      quote: '"I went from zero presence to 1M views. All I had to do was personalize and post."',
      stat1Number: '1M',
      stat1Label: 'views generated',
      stat2Number: '45 days',
      stat2Label: 'to achieve',
      ctaText: 'Do what Mathilde did'
    },
    {
      id: 2,
      initial: 'C',
      name: 'Claire T.',
      role: 'Residential Specialist',
      story: 'Spent 8+ hours on Canva with zero inbound inquiries.',
      quote: '"I get compliments before touring homes. ALIAS saves me 30 hours every single month."',
      stat1Number: '380%',
      stat1Label: 'more profile visits',
      stat2Number: '30 hrs',
      stat2Label: 'saved / mo',
      ctaText: 'Do what Claire did'
    },
    {
      id: 3,
      initial: 'M',
      name: 'Marcus V.',
      role: 'Managing Partner, Beverly Hills',
      story: 'Struggled to maintain an aesthetic feed while closing deals.',
      quote: '"Our engagement jumped 420% in the first month. Clients constantly mention our posts in pitch meetings."',
      stat1Number: '420%',
      stat1Label: 'engagement jump',
      stat2Number: '12 days',
      stat2Label: 'to buyer lead',
      ctaText: 'Do what Marcus did'
    },
    {
      id: 4,
      initial: 'S',
      name: 'Sarah Mitchell',
      role: 'Luxury Realtor, Austin',
      story: 'Turned a dormant Instagram into a steady stream of luxury seller inquiries.',
      quote: '"ALIAS gives me polished, bespoke marketing every week without me ever touching Canva."',
      stat1Number: '5',
      stat1Label: 'luxury listings landed',
      stat2Number: '2 hrs',
      stat2Label: 'spent total / mo',
      ctaText: 'Do what Sarah did'
    }
  ];

  // Quadruple items to ensure a silky smooth, seamless infinite loop
  const marqueeItems = [...testimonials, ...testimonials, ...testimonials, ...testimonials];

  return (
    <section className="relative py-24 bg-white overflow-hidden">
      {/* Inline styles for CSS keyframe infinite marquee to the right */}
      <style>{`
        @keyframes marqueeRight {
          0% {
            transform: translateX(-50%);
          }
          100% {
            transform: translateX(0%);
          }
        }
        .animate-marquee-right {
          display: flex;
          width: max-content;
          animation: marqueeRight 38s linear infinite;
        }
        .animate-marquee-right:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4 text-center mb-10">
        {/* Pill Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-5">
          <span>Agents using ALIAS</span>
        </div>

        {/* Section Heading */}
        <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 mb-2.5 sm:mb-3 leading-[1.3] px-1">
          Post <span className="font-playfair italic font-bold text-[#FF184C]">consistently</span>, <br className="sm:hidden" />
          and people <span className="font-playfair italic font-bold text-[#FF184C]">notice</span>
        </h2>

        {/* Subhead */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto leading-[1.6] font-normal px-2">
          Agents who stopped posting into the void.
        </p>
      </div>

      {/* Looping Right Horizontal Marquee Container */}
      <div className="relative w-full overflow-hidden py-4">
        {/* Left & Right Soft Edge Gradient Mask */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-r from-white to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-32 bg-gradient-to-l from-white to-transparent z-10" />

        <div className="animate-marquee-right flex gap-5 items-stretch">
          {marqueeItems.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="w-[320px] sm:w-[350px] shrink-0 rounded-2xl bg-[#fbfbfa] border border-neutral-200/90 p-5 sm:p-6 text-left shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              {/* Header / Author */}
              <div>
                <div className="flex items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-neutral-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                      {item.initial}
                    </div>
                    <div>
                      <div className="font-bold text-[15px] text-neutral-900 leading-snug">
                        {item.name}
                      </div>
                      <div className="text-[12px] text-neutral-500 leading-tight">
                        {item.role}
                      </div>
                    </div>
                  </div>

                  {/* Compact Highlight Badge */}
                  <div className="px-2.5 py-1 rounded-full bg-rose-100 text-[#9F1239] font-bold text-xs shrink-0">
                    {item.stat1Number}
                  </div>
                </div>

                {/* Quote */}
                <p className="text-[13px] sm:text-[14px] font-semibold text-neutral-800 leading-[1.5] mb-4">
                  {item.quote}
                </p>
              </div>

              {/* Bottom Metrics & Quick CTA */}
              <div className="pt-3 border-t border-neutral-200/70 flex items-center justify-between gap-2 mt-auto">
                <div className="flex gap-4">
                  <div>
                    <div className="text-[14px] font-extrabold text-neutral-900 leading-tight">
                      {item.stat1Number}
                    </div>
                    <div className="text-[10px] text-neutral-500 uppercase tracking-wide">
                      {item.stat1Label}
                    </div>
                  </div>
                  <div>
                    <div className="text-[14px] font-extrabold text-neutral-900 leading-tight">
                      {item.stat2Number}
                    </div>
                    <div className="text-[10px] text-neutral-500 uppercase tracking-wide">
                      {item.stat2Label}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => onOpenAudit('testimonial')}
                  className="px-3 py-1.5 rounded-full text-xs font-bold text-white bg-[#FF184C] hover:bg-[#E01442] transition-colors shrink-0 cursor-pointer"
                >
                  View →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Three Big Statistics Callouts */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-neutral-100 text-center">
          <div>
            <div className="text-[36px] md:text-[48px] lg:text-[64px] leading-[1.2] font-extrabold text-[#FF184C] tracking-tight">
              10,000+
            </div>
            <div className="text-[14px] leading-[1.4] text-neutral-500 font-medium mt-0.5 sm:mt-1">
              posts created with ALIAS
            </div>
          </div>

          <div>
            <div className="text-[36px] md:text-[48px] lg:text-[64px] leading-[1.2] font-extrabold text-rose-500 tracking-tight">
              2,000+
            </div>
            <div className="text-[14px] leading-[1.4] text-neutral-500 font-medium mt-0.5 sm:mt-1">
              real estate pros signed up
            </div>
          </div>

          <div>
            <div className="text-[36px] md:text-[48px] lg:text-[64px] leading-[1.2] font-extrabold text-neutral-900 tracking-tight">
              200+
            </div>
            <div className="text-[14px] leading-[1.4] text-neutral-500 font-medium mt-0.5 sm:mt-1">
              hand-designed templates
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
