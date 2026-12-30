import React, { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { triggerHaptic } from '../../lib/haptics';

const THRESHOLD = 56;
const MAX_PULL = 96;
const DEADZONE = 5;

export default function PullToRefresh({ onRefresh, children }) {
  const [refreshing, setRefreshing] = useState(false);
  const rootRef = useRef(null);
  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const pullingRef = useRef(false);
  const pullActiveRef = useRef(false);
  const thresholdHitRef = useRef(false);
  const pullYRef = useRef(0);
  const refreshingRef = useRef(false);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const contentRef = useRef(null);
  const indicatorRef = useRef(null);
  const iconRef = useRef(null);

  const applyTransform = (y, animate) => {
    if (contentRef.current) {
      contentRef.current.style.transition = animate
        ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      contentRef.current.style.transform = y > 0 ? `translate3d(0, ${y.toFixed(1)}px, 0)` : 'translate3d(0, 0, 0)';
    }
    if (indicatorRef.current) {
      const progress = Math.min(1, y / THRESHOLD);
      indicatorRef.current.style.transition = animate
        ? 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease'
        : 'none';
      indicatorRef.current.style.opacity = y > 4 ? String(Math.min(1, progress * 1.15)) : '0';
      indicatorRef.current.style.transform = `translate3d(-50%, ${(y * 0.5 - 18).toFixed(1)}px, 0) scale(${(0.72 + progress * 0.28).toFixed(3)})`;
    }
    if (iconRef.current && !refreshingRef.current) {
      iconRef.current.style.transform = `rotate(${Math.round(y * 3.6)}deg)`;
    }
  };

  useEffect(() => {
    if (indicatorRef.current) {
      indicatorRef.current.style.opacity = '0';
      indicatorRef.current.style.transform = 'translate3d(-50%, -18px, 0) scale(0.72)';
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const findScrollTop = (target) => {
      if (window.scrollY > 1) return window.scrollY;
      let el = target;
      while (el && el !== root) {
        if (el.scrollHeight > el.clientHeight + 2 && el.scrollTop > 1) {
          return el.scrollTop;
        }
        el = el.parentElement;
      }
      return 0;
    };

    const onTouchStart = (e) => {
      if (refreshingRef.current || e.touches.length !== 1) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') return;
      if (findScrollTop(e.target) > 1) return;

      startXRef.current = e.touches[0].clientX;
      startYRef.current = e.touches[0].clientY;
      pullingRef.current = true;
      pullActiveRef.current = false;
      thresholdHitRef.current = false;
      pullYRef.current = 0;
    };

    const onTouchMove = (e) => {
      if (!pullingRef.current || startYRef.current === null || refreshingRef.current) return;
      if (e.touches.length !== 1) return;

      const dx = e.touches[0].clientX - startXRef.current;
      const dy = e.touches[0].clientY - startYRef.current;

      if (!pullActiveRef.current) {
        if (dy < -2 || findScrollTop(e.target) > 1) {
          pullingRef.current = false;
          startYRef.current = null;
          startXRef.current = null;
          return;
        }
        // Wait until gesture moves past deadzone before locking vertical vs horizontal
        if (Math.abs(dx) < DEADZONE && dy < DEADZONE) {
          return;
        }
        if (Math.abs(dx) > Math.abs(dy) * 0.85 || dy < DEADZONE) {
          pullingRef.current = false;
          startYRef.current = null;
          startXRef.current = null;
          return;
        }
        pullActiveRef.current = true;
      }

      if (e.cancelable) e.preventDefault();

      const effectiveDy = Math.max(0, dy - DEADZONE);
      // Smooth asymptotic rubber-band resistance (never hits a hard wall)
      const damped = MAX_PULL * (1 - Math.exp(-effectiveDy / 145));
      pullYRef.current = damped;
      applyTransform(damped, false);

      if (damped >= THRESHOLD && !thresholdHitRef.current) {
        thresholdHitRef.current = true;
        triggerHaptic();
      } else if (damped < THRESHOLD && thresholdHitRef.current) {
        thresholdHitRef.current = false;
      }
    };

    const onTouchEnd = async () => {
      if (!pullingRef.current) return;
      const wasActive = pullActiveRef.current;
      pullingRef.current = false;
      pullActiveRef.current = false;
      startYRef.current = null;
      startXRef.current = null;
      if (!wasActive) return;

      if (pullYRef.current >= THRESHOLD && !refreshingRef.current) {
        refreshingRef.current = true;
        setRefreshing(true);
        pullYRef.current = THRESHOLD;
        applyTransform(THRESHOLD, true);
        const minSpin = new Promise((r) => setTimeout(r, 420));
        const timeout = new Promise((r) => setTimeout(r, 4000));
        const refreshTask = onRefreshRef.current
          ? Promise.resolve(onRefreshRef.current()).catch(() => {})
          : Promise.resolve(window.location.reload());
        try {
          await Promise.all([minSpin, Promise.race([refreshTask, timeout])]);
        } finally {
          pullYRef.current = 0;
          applyTransform(0, true);
          setTimeout(() => {
            refreshingRef.current = false;
            setRefreshing(false);
          }, 320);
        }
      } else {
        pullYRef.current = 0;
        applyTransform(0, true);
      }
    };

    root.addEventListener('touchstart', onTouchStart, { passive: true });
    root.addEventListener('touchmove', onTouchMove, { passive: false });
    root.addEventListener('touchend', onTouchEnd, { passive: true });
    root.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      root.removeEventListener('touchstart', onTouchStart);
      root.removeEventListener('touchmove', onTouchMove);
      root.removeEventListener('touchend', onTouchEnd);
      root.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className="relative flex-1 flex flex-col min-w-0 min-h-0"
    >
      <div
        ref={indicatorRef}
        style={{
          willChange: 'transform, opacity',
        }}
        className="pointer-events-none fixed left-1/2 top-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+3.75rem)] z-20"
      >
        <div className="w-9 h-9 rounded-full bg-white/95 backdrop-blur-md border border-gray-200/90 shadow-md flex items-center justify-center">
          <span ref={iconRef} className="inline-flex">
            <RefreshCw
              className={`w-4 h-4 text-[#FF184C] ${refreshing ? 'animate-spin' : ''}`}
            />
          </span>
        </div>
      </div>

      <div
        ref={contentRef}
        style={{ willChange: 'transform' }}
        className="flex-1 flex flex-col min-w-0 min-h-0"
      >
        {children}
      </div>
    </div>
  );
}
