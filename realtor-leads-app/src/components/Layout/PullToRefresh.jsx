import React, { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const THRESHOLD = 58;
const MAX_PULL = 84;
const DEADZONE = 14;

export default function PullToRefresh({ onRefresh, children }) {
  const [refreshing, setRefreshing] = useState(false);
  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const pullingRef = useRef(false);
  const pullActiveRef = useRef(false);
  const pullYRef = useRef(0);
  const rafRef = useRef(null);
  const refreshingRef = useRef(false);
  const contentRef = useRef(null);
  const indicatorRef = useRef(null);
  const iconRef = useRef(null);

  const applyTransform = (y, animate) => {
    if (contentRef.current) {
      contentRef.current.style.transition = animate
        ? 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      if (y > 0) {
        contentRef.current.style.transform = `translate3d(0, ${y}px, 0)`;
      } else {
        contentRef.current.style.transform = '';
      }
    }
    if (indicatorRef.current) {
      const progress = Math.min(1, y / THRESHOLD);
      indicatorRef.current.style.transition = animate
        ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease'
        : 'none';
      indicatorRef.current.style.opacity = y > 8 ? String(Math.min(1, progress * 1.15)) : '0';
      indicatorRef.current.style.transform = `translate3d(-50%, ${Math.max(4, y + 10)}px, 0) scale(${0.7 + progress * 0.3})`;
    }
    if (iconRef.current && !refreshingRef.current) {
      iconRef.current.style.transform = `rotate(${Math.round(y * 4)}deg)`;
    }
  };

  const scheduleFrame = (y) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      applyTransform(y, false);
      rafRef.current = null;
    });
  };

  const handleTouchStart = (e) => {
    if (refreshingRef.current || e.touches.length !== 1) return;
    if (window.scrollY > 1) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    let el = e.target;
    while (el && el !== e.currentTarget) {
      if (el.scrollHeight > el.clientHeight && el.scrollTop > 1) {
        return;
      }
      el = el.parentElement;
    }
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    pullingRef.current = true;
    pullActiveRef.current = false;
    pullYRef.current = 0;
  };

  const handleTouchMove = (e) => {
    if (!pullingRef.current || startYRef.current === null || refreshingRef.current) return;
    const dx = e.touches[0].clientX - startXRef.current;
    const dy = e.touches[0].clientY - startYRef.current;

    if (!pullActiveRef.current) {
      // Yield immediately to native scrolling if user scrolls down, swipes horizontally, or page moved
      if (dy < 0 || Math.abs(dx) > Math.abs(dy) * 0.8 || window.scrollY > 1) {
        pullingRef.current = false;
        startYRef.current = null;
        startXRef.current = null;
        return;
      }
      if (dy < DEADZONE) return;
      pullActiveRef.current = true;
    }

    const effectiveDy = dy - DEADZONE;
    if (effectiveDy <= 0) {
      if (pullYRef.current !== 0) {
        pullYRef.current = 0;
        scheduleFrame(0);
      }
      return;
    }

    if (window.scrollY <= 1) {
      const damped = Math.min(MAX_PULL, effectiveDy * 0.42);
      pullYRef.current = damped;
      scheduleFrame(damped);
    }
  };

  const handleTouchEnd = async () => {
    if (!pullingRef.current) return;
    const wasActive = pullActiveRef.current;
    pullingRef.current = false;
    pullActiveRef.current = false;
    startYRef.current = null;
    startXRef.current = null;
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!wasActive) return;

    if (pullYRef.current >= THRESHOLD && !refreshingRef.current) {
      refreshingRef.current = true;
      setRefreshing(true);
      pullYRef.current = 48;
      applyTransform(48, true);
      try {
        if (onRefresh) await onRefresh();
        else window.location.reload();
      } finally {
        setTimeout(() => {
          refreshingRef.current = false;
          setRefreshing(false);
          pullYRef.current = 0;
          applyTransform(0, true);
        }, 280);
      }
    } else {
      pullYRef.current = 0;
      applyTransform(0, true);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      className="relative flex-1 flex flex-col min-w-0 min-h-0"
    >
      <div
        ref={indicatorRef}
        style={{
          opacity: 0,
          transform: 'translate3d(-50%, 4px, 0) scale(0.7)',
          willChange: 'transform, opacity',
        }}
        className="pointer-events-none fixed left-1/2 top-[max(0.75rem,env(safe-area-inset-top,0.75rem))] z-20"
      >
        <div className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-md flex items-center justify-center">
          <span ref={iconRef} className="inline-flex">
            <RefreshCw
              className={`w-4 h-4 text-[#FF184C] ${refreshing ? 'animate-spin' : ''}`}
            />
          </span>
        </div>
      </div>

      <div ref={contentRef} className="flex-1 flex flex-col min-w-0 min-h-0">
        {children}
      </div>
    </div>
  );
}
