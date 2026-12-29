import React from 'react';
import IPhone18ProMaxFrame from './IPhone18ProMaxFrame';

const CLIENT_TESTIMONIAL_SCREENSHOTS = [
  {
    id: 'dm-1',
    src: '/assets/testimonials/testimonial-1.jpg',
    alt: 'Client DM: My personal brand finally has a clear direction — building a brand, not just an Instagram account'
  },
  {
    id: 'dm-2',
    src: '/assets/testimonials/testimonial-2.jpg',
    alt: 'Client DM from Sarah: Everything feels much more intentional now and becoming recognizable in my local market'
  },
  {
    id: 'dm-3',
    src: '/assets/testimonials/testimonial-3.jpg',
    alt: 'Client DM: You guys genuinely understand the vision I have for my business'
  },
  {
    id: 'dm-4',
    src: '/assets/testimonials/testimonial-4.jpg',
    alt: 'Client DM: Loving everything about the new brand positioning for higher-end clients'
  },
  {
    id: 'dm-5',
    src: '/assets/testimonials/testimonial-5.jpg',
    alt: 'Client DM: It finally feels like I am building something bigger than just my real estate business'
  },
  {
    id: 'dm-6',
    src: '/assets/testimonials/testimonial-6.jpg',
    alt: 'Client DM from Michael: Focusing on long-term brand growth that benefits my business for years'
  },
  {
    id: 'dm-7',
    src: '/assets/testimonials/testimonial-7.jpg',
    alt: 'Client DM: I appreciate that you actually explain the strategy behind everything'
  },
  {
    id: 'dm-8',
    src: '/assets/testimonials/testimonial-8.jpg',
    alt: 'Client DM: Really good Bruce, taking personal brand seriously alongside referrals'
  }
];

export default function TestimonialsSection() {
  const marqueeItems = [...CLIENT_TESTIMONIAL_SCREENSHOTS, ...CLIENT_TESTIMONIAL_SCREENSHOTS];

  return (
    <section id="testimonials" className="relative py-14 md:py-24 bg-white overflow-hidden">
      <style>{`
        @keyframes testimonialMarqueeLeft {
          0% {
            transform: translateX(0%);
          }
          100% {
            transform: translateX(-50%);
          }
        }
        .animate-testimonial-marquee {
          display: flex;
          width: max-content;
          animation: testimonialMarqueeLeft 52s linear infinite;
          will-change: transform;
        }
        .animate-testimonial-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>

      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200 text-[14px] leading-[1.4] font-semibold text-neutral-700 mb-5">
            <span>Testimonials</span>
          </div>

          <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 mb-2.5 sm:mb-3 leading-[1.3] px-1">
            What Our <span className="font-playfair italic font-bold text-[#FF184C]">Clients</span> Say
          </h2>

          <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-xl mx-auto leading-[1.6] font-normal px-2">
            Real Instagram DM conversations with real estate professionals building their brand with ALIAS Estates.
          </p>
        </div>
      </div>

      {/* Full-Bleed Horizontal Marquee of Real Client DM Screenshots */}
      <div className="relative w-full overflow-hidden py-6">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-20" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-20" />

        <div className="animate-testimonial-marquee flex gap-6 sm:gap-7 items-stretch px-4">
          {marqueeItems.map((item, idx) => (
            <IPhone18ProMaxFrame
              key={`${item.id}-${idx}`}
              className="shrink-0 w-[260px] sm:w-[290px] h-[520px] sm:h-[570px] transition-transform duration-300 hover:-translate-y-1"
              screenClassName="bg-[#0B0D12]"
              statusBarClassName="bg-[#0B0D12] text-white"
            >
              <div className="flex-1 bg-[#0B0D12] flex items-center justify-center overflow-hidden p-1.5">
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain rounded-2xl"
                />
              </div>
              <div className="py-2 bg-[#0B0D12] shrink-0">
                <div className="w-28 h-1 bg-white/30 rounded-full mx-auto" />
              </div>
            </IPhone18ProMaxFrame>
          ))}
        </div>
      </div>
    </section>
  );
}
