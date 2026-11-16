import React, { useState, useRef, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { InstagramIcon, FacebookIcon, LinkedinIcon, GoogleIcon } from './BrandIcons';

export default function Hero({ onOpenAudit }) {
  const [soundOn, setSoundOn] = useState(false);
  const [activeCardIndex, setActiveCardIndex] = useState(2);
  const carouselRef = useRef(null);

  const posts = [
    {
      id: 1,
      tag: 'BUYER GUIDE',
      title: 'YOUR FIRST',
      subtitle: 'home offer',
      desc: 'Ready to submit? 4 terms you can negotiate beyond price.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
      badge: 'Instagram Story'
    },
    {
      id: 2,
      tag: 'MARKET TREND',
      title: 'WHY MOVE TO',
      subtitle: 'Austin in 2026',
      desc: 'Median home price breakdown by neighborhood.',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80',
      badge: 'Carousel Slide 1/6'
    },
    {
      id: 3,
      tag: 'PRO STRATEGY',
      title: 'FROM OFFER',
      subtitle: 'to keys',
      desc: 'The exact timeline from escrow to closing day.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
      badge: 'Reel Cover'
    },
    {
      id: 4,
      tag: 'INTERIOR GUIDE',
      title: 'CHOOSE WELL',
      subtitle: 'Apartment hunting',
      desc: '5 red flags during an open house walkthrough.',
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
      badge: 'Feed Post'
    },
    {
      id: 5,
      tag: 'NEW EXCLUSIVE',
      title: 'Just Listed',
      subtitle: 'Villa Luminosa',
      desc: '4 Bed • 3.5 Bath • Resort style infinity pool',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=600&q=80',
      badge: 'Listing Feature'
    },
    {
      id: 6,
      tag: 'PRICING LOGIC',
      title: 'THE ASKING',
      subtitle: 'price secret',
      desc: 'Why listing 3% below comps attracts multiple offers.',
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80',
      badge: 'LinkedIn Article'
    },
    {
      id: 7,
      tag: 'CLIENT SUCCESS',
      title: 'SOLD IN 4 DAYS',
      subtitle: '8% Over Asking',
      desc: 'How strategic staging delivered 14 qualified offers.',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
      badge: 'Client Review'
    }
  ];

  // Auto scroll effect
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveCardIndex((prev) => (prev + 1) % posts.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [posts.length]);

  return (
    <section className="relative pt-32 pb-24 md:pt-40 md:pb-32 overflow-hidden">
      {/* Background soft ambient gradient blobs */}
      <div className="absolute top-0 left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-rose-200/40 via-emerald-100/30 to-rose-100/20 blur-3xl pointer-events-none -z-10 animate-pulse-glow" />
      <div className="absolute top-10 right-[-10%] w-[550px] h-[550px] rounded-full bg-gradient-to-bl from-rose-200/30 via-emerald-200/25 to-amber-100/20 blur-3xl pointer-events-none -z-10 animate-pulse-glow" />

      <div className="max-w-6xl mx-auto px-4 text-center">
        {/* Post to social media platforms pill */}
        <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-neutral-200/80 shadow-[0_2px_8px_rgba(0,0,0,0.04)] mb-6 sm:mb-8">
          <span className="text-[14px] leading-[1.4] font-medium text-neutral-500">Post to</span>
          <div className="flex items-center gap-1 sm:gap-1.5">
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white">
              <InstagramIcon size={10} />
            </span>
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#1877F2] flex items-center justify-center text-white">
              <FacebookIcon size={10} />
            </span>
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#0A66C2] flex items-center justify-center text-white">
              <LinkedinIcon size={10} />
            </span>
            <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white border border-neutral-200 flex items-center justify-center p-0.5">
              <GoogleIcon size={11} />
            </span>
          </div>
        </div>

        {/* Hero Title (H1 max: 36px mobile, 48px tablet, 64px desktop, line-height 1.2x) */}
        <h1 className="text-[36px] md:text-[48px] lg:text-[64px] font-bold tracking-tight text-neutral-900 leading-[1.2] mb-4 sm:mb-6 max-w-5xl mx-auto px-1">
          Your real estate content, <br />
          <span className="bg-gradient-to-r from-[#FF184C] via-[#FF3366] to-[#E11D48] bg-clip-text text-transparent">
            created and posted for you
          </span>
        </h1>

        {/* Subtitle (Body Text max: 16px mobile/tablet, 18px desktop, line-height 1.6x) */}
        <p className="text-[16px] md:text-[16px] lg:text-[18px] text-neutral-600 max-w-2xl mx-auto mb-7 sm:mb-9 leading-[1.6] font-normal px-2">
          ALIAS plans your calendar with posts tailored to your business, your market and your brand.
          You approve, ALIAS posts to Instagram, Facebook, LinkedIn and your Google Business Profile.
        </p>

        {/* CTA Button */}
        <div className="flex flex-col items-center gap-3 mb-10 sm:mb-16">
          <button
            onClick={() => onOpenAudit('hero')}
            className="px-7 sm:px-8 py-3 sm:py-3.5 rounded-full bg-[#FF184C] hover:bg-[#E01442] text-white font-bold text-[16px] lg:text-[18px] leading-[1.4] shadow-lg shadow-[#FF184C]/25 hover:shadow-xl hover:shadow-[#FF184C]/35 transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0"
          >
            Start for free
          </button>
          <div className="text-[14px] leading-[1.4] text-neutral-400 flex flex-wrap justify-center items-center gap-1.5 sm:gap-2">
            <span>Free audit</span>
            <span>•</span>
            <span>30% off your first month</span>
            <span>•</span>
            <span>Cancel anytime</span>
          </div>
        </div>

        {/* Big Showcase Card matching screenshot 1 */}
        <div className="relative max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-white/95 backdrop-blur-xl border border-neutral-200/80 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.07)] p-4 sm:p-8 md:p-10 transition-all overflow-hidden">
          {/* Card header */}
          <div className="text-center mb-5 sm:mb-8">
            <div className="flex items-center justify-center gap-2 mb-1.5 sm:mb-2">
              <img
                src="/assets/alias-logo.png"
                alt="ALIAS"
                className="h-6 sm:h-8 w-auto object-contain mx-auto"
              />
            </div>
            <p className="text-[16px] md:text-[16px] lg:text-[18px] leading-[1.6] font-medium text-neutral-500">
              Real estate content that brings in clients.
            </p>
          </div>

          {/* Horizontal carousel of real estate cards */}
          <div className="relative py-1 sm:py-2">
            <div
              ref={carouselRef}
              className="flex items-center gap-3 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth px-1 sm:px-4 py-2"
            >
              {posts.map((post, idx) => {
                const isActive = idx === activeCardIndex;
                return (
                  <div
                    key={post.id}
                    onClick={() => setActiveCardIndex(idx)}
                    className={`shrink-0 w-32 sm:w-44 md:w-56 rounded-xl sm:rounded-2xl overflow-hidden cursor-pointer transition-all duration-500 relative aspect-[9/14] flex flex-col justify-end p-2.5 sm:p-4 text-left group ${
                      isActive
                        ? 'ring-2 ring-lime-400 scale-105 shadow-xl -translate-y-1'
                        : 'opacity-85 hover:opacity-100 hover:scale-[1.02] shadow-sm'
                    }`}
                  >
                    {/* Background image */}
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    {/* Dark gradient overlay for typography readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

                    {/* Top badge */}
                    <div className="absolute top-2 sm:top-3 left-2 sm:left-3">
                      <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-bold tracking-wider uppercase bg-white/20 backdrop-blur-md text-white border border-white/25">
                        {post.tag}
                      </span>
                    </div>

                    {/* Content inside card */}
                    <div className="relative z-10 text-white">
                      <div className="text-[8.5px] sm:text-[11px] font-semibold tracking-wider uppercase text-neutral-300">
                        {post.title}
                      </div>
                      <div className="text-xs sm:text-base md:text-lg font-bold leading-tight mb-0.5 sm:mb-1 text-white">
                        {post.subtitle}
                      </div>
                      <p className="text-[10px] sm:text-[11px] text-neutral-200 line-clamp-2 leading-tight sm:leading-relaxed opacity-90">
                        {post.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sound toggle button matching screenshot 1 bottom right */}
          <div className="flex justify-end mt-6 pt-2">
            <button
              onClick={() => setSoundOn(!soundOn)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium text-neutral-600 hover:text-black bg-neutral-100/90 hover:bg-neutral-200/80 border border-neutral-200 transition-all cursor-pointer"
            >
              {soundOn ? (
                <>
                  <Volume2 size={13} className="text-[#FF184C] animate-pulse" />
                  <span>Audio enabled</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                </>
              ) : (
                <>
                  <VolumeX size={13} className="text-neutral-500" />
                  <span>Turn sound on</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
