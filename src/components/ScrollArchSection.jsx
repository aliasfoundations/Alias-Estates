import React, { useState, useEffect, useRef } from 'react';

const BASE_CARDS = [
  {
    title: 'the questions people never ask me',
    tag: 'BUYER FAQ',
    badgeStyle: 'bg-amber-100 text-amber-900',
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'WHAT THE LISTINGS really mean',
    tag: 'SECRETS',
    badgeStyle: 'bg-white/90 text-neutral-900',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'A DAY IN THE life OF AN AGENT',
    tag: 'REEL VLOG',
    badgeStyle: 'bg-neutral-900/80 text-white',
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: '6 reasons why truly knowing [City] matters',
    tag: 'LOCAL INTEL',
    badgeStyle: 'bg-rose-100 text-emerald-900',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: '4% interest rate breakdown',
    tag: 'MORTGAGE',
    badgeStyle: 'bg-blue-100 text-blue-900',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'Sold over asking in 4 days',
    tag: 'PROOF',
    badgeStyle: 'bg-rose-100 text-rose-900',
    image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'YOUR FIRST home offer checklist',
    tag: 'BUYER GUIDE',
    badgeStyle: 'bg-white/90 text-neutral-900',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'Just Listed • Villa Luminosa',
    tag: 'EXCLUSIVE',
    badgeStyle: 'bg-amber-100 text-amber-900',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'Selling in this market',
    tag: 'PRICE DROPS',
    badgeStyle: 'bg-rose-100 text-rose-900',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'Showing starts before you arrive',
    tag: 'CHECKLIST',
    badgeStyle: 'bg-neutral-100 text-neutral-900',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'Sell like a LOCAL',
    tag: 'INSIDER TIP',
    badgeStyle: 'bg-rose-100 text-emerald-900',
    image: 'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=400&q=80'
  },
  {
    title: 'THE THINGS you hear AT SHOWINGS',
    tag: 'BEHIND SCENES',
    badgeStyle: 'bg-white/90 text-neutral-900',
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80'
  }
];

// 16 slots evenly spaced around a full circle → every gap is exactly 22.5°
const SLOT_COUNT = 16;
const ANGLE_STEP = 360 / SLOT_COUNT;
const SLOTS = Array.from({ length: SLOT_COUNT }, (_, i) => ({
  ...BASE_CARDS[i % BASE_CARDS.length],
  key: i
}));

// Normalize any angle into (-180, 180]
const normalize = (a) => {
  let x = ((a % 360) + 360) % 360;
  return x > 180 ? x - 360 : x;
};

export default function ScrollArchSection({ onOpenAudit }) {
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );

  const containerRef = useRef(null);
  const cardRefs = useRef([]);
  const isInView = useRef(false);
  const autoAngle = useRef(0);
  const scrollAngle = useRef(0);
  const dragAngle = useRef(0);
  const isDragging = useRef(false);
  const isHovering = useRef(false);
  const dragStartX = useRef(0);
  const dragStartAngle = useRef(0);

  const isMobile = windowWidth < 768;

  // Geometry — pure circle, no offsets, so spacing is perfectly equal
  const radius = isMobile ? 340 : windowWidth < 1200 ? 470 : 520;
  const cardWidth = isMobile ? 96 : windowWidth < 1200 ? 132 : 148;
  const cardHeight = Math.round(cardWidth * 1.38);
  const visibleLimit = isMobile ? 80 : 96; // degrees from top where cards fully fade out
  const fadeZone = 16; // degrees over which cards fade in/out at the arc ends

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Scroll contributes a gentle extra spin
  useEffect(() => {
    let scrollRaf = null;
    const updateScroll = () => {
      scrollRaf = null;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
      scrollAngle.current = -(progress - 0.5) * 60;
    };
    const onScroll = () => {
      if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    updateScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (scrollRaf) cancelAnimationFrame(scrollRaf);
    };
  }, []);

  // Continuous smooth auto-rotation with requestAnimationFrame (only when visible, zero React re-renders)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let raf = null;
    let last = performance.now();
    const speed = 5; // degrees per second
    const topOffset = isMobile ? 12 : 20;

    const updateCardTransforms = () => {
      const rot = autoAngle.current + scrollAngle.current + dragAngle.current;
      SLOTS.forEach((_, i) => {
        const node = cardRefs.current[i];
        if (!node) return;
        const angle = normalize(i * ANGLE_STEP + rot);
        const abs = Math.abs(angle);
        if (abs > visibleLimit) {
          node.style.display = 'none';
          return;
        }
        node.style.display = '';
        const opacity = abs > visibleLimit - fadeZone ? (visibleLimit - abs) / fadeZone : 1;
        const rad = (angle * Math.PI) / 180;
        const x = radius * Math.sin(rad);
        const y = topOffset + radius * (1 - Math.cos(rad));
        node.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${angle}deg)`;
        node.style.opacity = String(opacity);
      });
    };

    const tick = (now) => {
      if (!isInView.current) {
        raf = null;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!isDragging.current && !isHovering.current) {
        autoAngle.current -= speed * dt;
      }
      updateCardTransforms();
      raf = requestAnimationFrame(tick);
    };

    updateCardTransforms();

    const observer = new IntersectionObserver(
      ([entry]) => {
        isInView.current = entry.isIntersecting;
        if (entry.isIntersecting && !raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isMobile, radius, visibleLimit, fadeZone]);

  // Drag / swipe
  const getX = (e) => (e.touches ? e.touches[0].clientX : e.clientX);
  const onDown = (e) => {
    isDragging.current = true;
    dragStartX.current = getX(e);
    dragStartAngle.current = dragAngle.current;
  };
  const onMove = (e) => {
    if (!isDragging.current) return;
    const dx = getX(e) - dragStartX.current;
    dragAngle.current = dragStartAngle.current + dx * (isMobile ? 0.25 : 0.12);
  };
  const onUp = () => {
    isDragging.current = false;
  };

  const renderCards = () =>
    SLOTS.map((card, i) => (
      <div
        key={card.key}
        ref={(el) => {
          cardRefs.current[i] = el;
        }}
        style={{
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          marginLeft: `${-cardWidth / 2}px`,
          willChange: 'transform, opacity',
        }}
        className="absolute left-1/2 top-0 rounded-2xl md:rounded-3xl overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.12)] bg-white"
      >
        <img
          src={card.image}
          alt={card.title}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="w-full h-full object-cover pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
        <div className="absolute top-2 left-2 md:top-3 md:left-3">
          <span
            className={`px-2 py-0.5 rounded-full text-[8px] md:text-[9px] font-bold tracking-wider uppercase md:backdrop-blur-md ${card.badgeStyle}`}
          >
            {card.tag}
          </span>
        </div>
        <div className="absolute bottom-2.5 inset-x-2.5 md:bottom-3.5 md:inset-x-3.5 text-left text-white">
          <div className="text-[11px] md:text-[13px] font-extrabold leading-tight tracking-tight drop-shadow-md">
            {card.title}
          </div>
        </div>
      </div>
    ));

  const headline = (
    <>
      <h2 className="text-[28px] md:text-[32px] lg:text-[40px] font-bold tracking-tight text-neutral-900 leading-[1.3] mb-4 md:mb-6">
        Content that <br />
        wins listings
      </h2>
      <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-500 leading-[1.6] max-w-[320px] md:max-w-sm mx-auto mb-6 md:mb-8 font-normal">
        Every week, ALIAS draws on the formats that grab attention in real estate and adapts them to
        your business, your local market and your brand.
      </p>
      <button
        onClick={() => onOpenAudit('arch')}
        className="inline-flex items-center gap-2 px-7 md:px-8 py-3 md:py-3.5 rounded-full text-[16px] lg:text-[18px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer group"
      >
        <span>Get started</span>
        <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs group-hover:translate-x-0.5 transition-transform text-white">
          →
        </span>
      </button>
    </>
  );

  return (
    <section
      id="content"
      ref={containerRef}
      className="relative pt-10 pb-12 md:pt-20 md:pb-28 overflow-x-clip flex flex-col items-center select-none bg-white"
    >
      <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[850px] bg-gradient-to-tr from-lime-100/15 via-emerald-50/15 to-neutral-100/20 rounded-full blur-3xl -z-10 pointer-events-none" />

      {!isMobile ? (
        <div
          className="relative w-full max-w-7xl h-[760px] cursor-grab active:cursor-grabbing"
          onMouseDown={onDown}
          onMouseMove={onMove}
          onMouseUp={onUp}
          onMouseLeave={() => {
            onUp();
            isHovering.current = false;
          }}
          onMouseEnter={() => (isHovering.current = true)}
        >
          {renderCards()}
          <div className="absolute left-1/2 -translate-x-1/2 top-[290px] z-30 text-center w-full max-w-md px-4">
            {headline}
          </div>
        </div>
      ) : (
        <div className="w-full flex flex-col items-center">
          <div
            className="relative w-full h-[215px]"
            onTouchStart={onDown}
            onTouchMove={onMove}
            onTouchEnd={onUp}
          >
            {renderCards()}
          </div>
          <div className="relative z-30 text-center max-w-sm px-4 mt-3">{headline}</div>
        </div>
      )}
    </section>
  );
}
