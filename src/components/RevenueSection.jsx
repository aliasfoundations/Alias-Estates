import React, { useEffect, useRef, useState } from 'react';

function useCountUp(target, active, duration = 1400) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!active) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, duration]);
  return val;
}

export default function RevenueSection() {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const revenue = useCountUp(73000, visible, 950);
  const clients = useCountUp(12, visible, 750);
  const posts = useCountUp(500, visible, 850);
  const views = useCountUp(2, visible, 700);
  const leads = useCountUp(500, visible, 850);

  return (
    <section ref={sectionRef} className="relative py-8 md:py-12 bg-white overflow-hidden">
      <div className="mx-2 sm:mx-4">
        <div className="relative rounded-[28px] md:rounded-[46px] bg-gradient-to-b from-[#14161f] via-[#0b0c10] to-[#060709] text-white py-12 md:py-28 px-4 sm:px-10 md:px-14 overflow-hidden">
          {/* Animated drifting dot grid (GPU translate3d) */}
          <div
            className="animate-drift-dots pointer-events-none absolute -inset-6 opacity-35"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Breathing ambient red & rose glow orbs (lightweight gradient on mobile to avoid GPU lag) */}
          <div className="md:hidden pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,24,76,0.18),transparent_65%)]" />
          <div className="hidden md:block animate-breathe-glow absolute top-1/2 left-1/2 w-[720px] h-[360px] bg-gradient-to-r from-[#FF184C]/22 via-rose-500/15 to-transparent blur-[110px] pointer-events-none" />
          <div
            className="hidden md:block animate-breathe-glow absolute top-1/3 left-1/4 w-[380px] h-[260px] bg-[#FF184C]/12 blur-[100px] pointer-events-none"
            style={{ animationDelay: '3s' }}
          />

          <div className="relative z-10 max-w-5xl mx-auto text-center">
            {/* Primary Revenue & Clients Highlight */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center justify-center max-w-4xl mx-auto">
              <div className="flex flex-col items-center">
                <div className="text-[13px] sm:text-[14px] font-bold uppercase tracking-[0.18em] text-neutral-400 mb-2">
                  Revenue Generated Of
                </div>
                <div className="text-[54px] sm:text-[72px] lg:text-[88px] leading-[1.05] font-extrabold tracking-tight text-[#FF184C]">
                  ${revenue.toLocaleString()}+
                </div>
              </div>

              <div className="flex flex-col items-center">
                <div className="text-[13px] sm:text-[14px] font-bold uppercase tracking-[0.18em] text-neutral-400 mb-2">
                  For
                </div>
                <div className="text-[54px] sm:text-[72px] lg:text-[88px] leading-[1.05] font-extrabold tracking-tight text-white">
                  {clients}+ <span className="font-playfair italic font-bold text-[#FF184C]">Clients</span>
                </div>
              </div>
            </div>

            {/* Supporting Platform Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto mt-14 pt-12 border-t border-white/10 text-center">
              <div>
                <div className="text-[40px] md:text-[52px] lg:text-[64px] leading-[1.15] font-extrabold text-[#FF184C] tracking-tight">
                  {posts.toLocaleString()}+
                </div>
                <div className="text-[14px] leading-[1.4] text-neutral-400 font-medium mt-1">
                  posts created with ALIAS
                </div>
              </div>

              <div>
                <div className="text-[40px] md:text-[52px] lg:text-[64px] leading-[1.15] font-extrabold text-rose-400 tracking-tight">
                  {views}M+
                </div>
                <div className="text-[14px] leading-[1.4] text-neutral-400 font-medium mt-1">
                  views organically
                </div>
              </div>

              <div>
                <div className="text-[40px] md:text-[52px] lg:text-[64px] leading-[1.15] font-extrabold text-white tracking-tight">
                  {leads}+
                </div>
                <div className="text-[14px] leading-[1.4] text-neutral-400 font-medium mt-1">
                  leads generated
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
