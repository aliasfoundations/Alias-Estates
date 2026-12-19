import React, { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const THRESHOLD = 62;
const MAX_PULL = 88;

export default function PullToRefresh({ onRefresh, children }) {
  const [status, setStatus] = useState('idle'); // 'idle' | 'ready' | 'refreshing'
  const startYRef = useRef(null);
  const pullingRef = useRef(false);
  const pullYRef = useRef(0);
  const statusRef = useRef('idle');
  const contentRef = useRef(null);
  const indicatorRef = useRef(null);
  const iconRef = useRef(null);

  const applyTransform = (y, animate) => {
    if (contentRef.current) {
      contentRef.current.style.transition = animate
        ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'none';
      contentRef.current.style.transform = y > 0 ? `translate3d(0, ${y}px, 0)` : 'translate3d(0, 0, 0)';
    }
    if (indicatorRef.current) {
      indicatorRef.current.style.transition = animate
        ? 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease'
        : 'none';
      indicatorRef.current.style.opacity = y > 6 ? '1' : '0';
      indicatorRef.current.style.transform = `translate3d(-50%, ${Math.max(0, y - 42)}px, 0)`;
    }
    if (iconRef.current && statusRef.current !== 'refreshing') {
      iconRef.current.style.transform = `rotate(${Math.round(y * 3.5)}deg)`;
    }
  };

  const handleTouchStart = (e) => {
    if (statusRef.current === 'refreshing') return;
    if (window.scrollY > 2) return;
    let el = e.target;
    while (el && el !== e.currentTarget) {
      if (el.scrollHeight > el.clientHeight && el.scrollTop > 2) {
        return;
      }
      el = el.parentElement;
    }
    startYRef.current = e.touches[0].clientY;
    pullingRef.current = true;
    pullYRef.current = 0;
  };

  const handleTouchMove = (e) => {
    if (!pullingRef.current || startYRef.current === null || statusRef.current === 'refreshing') return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy <= 0) {
      if (pullYRef.current !== 0) {
        pullYRef.current = 0;
        applyTransform(0, false);
      }
      return;
    }
    if (window.scrollY <= 2) {
      const damped = Math.min(MAX_PULL, dy * 0.42);
      pullYRef.current = damped;
      applyTransform(damped, false);

      const nextStatus = damped >= THRESHOLD ? 'ready' : 'idle';
      if (nextStatus !== statusRef.current) {
        statusRef.current = nextStatus;
        setStatus(nextStatus);
      }
    }
  };

  const handleTouchEnd = async () => {
    if (!pullingRef.current) return;
    pullingRef.current = false;
    startYRef.current = null;

    if (pullYRef.current >= THRESHOLD && statusRef.current !== 'refreshing') {
      statusRef.current = 'refreshing';
      setStatus('refreshing');
      pullYRef.current = 52;
      applyTransform(52, true);
      try {
        if (onRefresh) await onRefresh();
        else window.location.reload();
      } finally {
        setTimeout(() => {
          statusRef.current = 'idle';
          setStatus('idle');
          pullYRef.current = 0;
          applyTransform(0, true);
        }, 300);
      }
    } else {
      statusRef.current = 'idle';
      setStatus('idle');
      pullYRef.current = 0;
      applyTransform(0, true);
    }
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative flex-1 flex flex-col min-w-0"
    >
      <div
        ref={indicatorRef}
        style={{ opacity: 0, transform: 'translate3d(-50%, -42px, 0)', willChange: 'transform, opacity' }}
        className="pointer-events-none fixed left-1/2 top-[max(0.75rem,env(safe-area-inset-top,0.75rem))] z-40"
      >
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-gray-200 shadow-md text-xs font-semibold text-gray-700">
          <span ref={iconRef} className="inline-flex">
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#FF184C] ${
                status === 'refreshing' ? 'animate-spin' : ''
              }`}
            />
          </span>
          <span>
            {status === 'refreshing'
              ? 'Refreshing...'
              : status === 'ready'
              ? 'Release to refresh'
              : 'Pull to refresh'}
          </span>
        </div>
      </div>

      <div ref={contentRef} style={{ willChange: 'transform' }} className="flex-1 flex flex-col min-w-0">
        {children}
      </div>
    </div>
  );
}
