import React, { useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';

const THRESHOLD = 64;
const MAX_PULL = 96;

export default function PullToRefresh({ onRefresh, children }) {
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startYRef = useRef(null);
  const pullingRef = useRef(false);

  const handleTouchStart = (e) => {
    if (refreshing) return;
    if (window.scrollY > 2) return;
    // Ignore touches starting inside a scrollable child that isn't at its top
    let el = e.target;
    while (el && el !== e.currentTarget) {
      if (el.scrollHeight > el.clientHeight && el.scrollTop > 2) {
        return;
      }
      el = el.parentElement;
    }
    startYRef.current = e.touches[0].clientY;
    pullingRef.current = true;
  };

  const handleTouchMove = (e) => {
    if (!pullingRef.current || startYRef.current === null || refreshing) return;
    const dy = e.touches[0].clientY - startYRef.current;
    if (dy <= 0) {
      setPullY(0);
      return;
    }
    if (window.scrollY <= 2) {
      const damped = Math.min(MAX_PULL, dy * 0.45);
      setPullY(damped);
    }
  };

  const handleTouchEnd = async () => {
    if (!pullingRef.current) return;
    pullingRef.current = false;
    startYRef.current = null;

    if (pullY >= THRESHOLD && !refreshing) {
      setRefreshing(true);
      setPullY(52);
      try {
        if (onRefresh) await onRefresh();
        else window.location.reload();
      } finally {
        setTimeout(() => {
          setRefreshing(false);
          setPullY(0);
        }, 350);
      }
    } else {
      setPullY(0);
    }
  };

  const ready = pullY >= THRESHOLD;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative flex-1 flex flex-col min-w-0"
    >
      {(pullY > 6 || refreshing) && (
        <div
          style={{ height: `${pullY}px` }}
          className="flex items-center justify-center overflow-hidden transition-[height] duration-150 ease-out"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/95 border border-gray-200 shadow-sm text-xs font-semibold text-gray-700">
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#FF184C] ${
                refreshing ? 'animate-spin' : ''
              }`}
              style={!refreshing ? { transform: `rotate(${pullY * 3}deg)` } : undefined}
            />
            <span>
              {refreshing ? 'Refreshing...' : ready ? 'Release to refresh' : 'Pull to refresh'}
            </span>
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
