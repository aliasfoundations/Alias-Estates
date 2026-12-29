import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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

function getCircularOffset(index, activeIndex, total) {
  let diff = index - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export default function TestimonialsSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const dragStartX = useRef(null);
  const total = CLIENT_TESTIMONIAL_SCREENSHOTS.length;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
    setDragOffset(0);
  };

  const handlePointerMove = (e) => {
    if (dragStartX.current === null) return;
    setDragOffset(e.clientX - dragStartX.current);
  };

  const handlePointerUp = () => {
    if (dragStartX.current === null) return;
    if (dragOffset > 45) goPrev();
    else if (dragOffset < -45) goNext();
    dragStartX.current = null;
    setDragOffset(0);
  };

  return (
    <section id="testimonials" className="relative py-14 md:py-24 bg-white overflow-hidden select-none">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-12">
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

        {/* Interactive Fanned Stacked Card Deck */}
        <div
          className="relative h-[430px] sm:h-[490px] w-full flex items-center justify-center touch-pan-y cursor-grab active:cursor-grabbing"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') goPrev();
            if (e.key === 'ArrowRight') goNext();
          }}
          tabIndex={0}
          aria-label="Client testimonial card deck"
        >
          {CLIENT_TESTIMONIAL_SCREENSHOTS.map((item, index) => {
            const offset = getCircularOffset(index, activeIndex, total);
            const absOffset = Math.abs(offset);
            const isVisible = absOffset <= 3;

            const translateX = offset * 108 + (offset === 0 ? dragOffset * 0.35 : 0);
            const translateY = absOffset * absOffset * 7;
            const rotate = offset * 6.5;
            const scale = 1 - absOffset * 0.1;
            const zIndex = 30 - absOffset * 5;
            const opacity = !isVisible ? 0 : absOffset === 0 ? 1 : Math.max(0.32, 1 - absOffset * 0.22);
            const brightness = absOffset === 0 ? 1 : Math.max(0.45, 1 - absOffset * 0.18);

            return (
              <div
                key={item.id}
                onClick={() => {
                  if (Math.abs(dragOffset) > 10) return;
                  if (offset !== 0) setActiveIndex(index);
                }}
                style={{
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  zIndex,
                  opacity,
                  filter: `brightness(${brightness})`,
                  transition:
                    dragStartX.current !== null && offset === 0
                      ? 'none'
                      : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1), opacity 350ms ease, filter 350ms ease',
                  pointerEvents: isVisible ? 'auto' : 'none',
                }}
                className={`absolute w-[250px] sm:w-[290px] h-[365px] sm:h-[420px] rounded-2xl sm:rounded-3xl overflow-hidden bg-[#0F1014] border shadow-[0_22px_55px_rgba(0,0,0,0.22)] flex items-center justify-center p-2 ${
                  offset === 0
                    ? 'border-white/25 ring-1 ring-black/10'
                    : 'border-white/10 cursor-pointer hover:border-[#FF184C]/50'
                }`}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain rounded-xl pointer-events-none"
                />
              </div>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous testimonial"
            className="w-10 h-10 rounded-full bg-neutral-100 hover:bg-[#FF184C] hover:text-white text-neutral-700 border border-neutral-200 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            {CLIENT_TESTIMONIAL_SCREENSHOTS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View testimonial ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-6 bg-[#FF184C]' : 'w-2 bg-neutral-300 hover:bg-neutral-400'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next testimonial"
            className="w-10 h-10 rounded-full bg-neutral-100 hover:bg-[#FF184C] hover:text-white text-neutral-700 border border-neutral-200 flex items-center justify-center transition cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
