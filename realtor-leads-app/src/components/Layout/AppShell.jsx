import React, { useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarDays,
  FileText,
  Sparkles,
  Settings,
  LogOut,
  Menu,
  X,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { IosHapticBridge, triggerHaptic } from '../../lib/haptics';
import PullToRefresh from './PullToRefresh';

const navItems = [
  { to: '/app', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/app/calendar', label: 'Content Calendar', short: 'Calendar', icon: CalendarDays },
  { to: '/app/proposal', label: 'Proposal & Docs', short: 'Docs', icon: FileText },
  { to: '/app/content', label: 'Content For You', short: 'Content', icon: Sparkles },
  { to: '/app/settings', label: 'Profile & Alerts', short: 'Profile', icon: Settings },
];

export default function AppShell({ onOpenAddLead, onRefresh, unreadCount = 0, tabPanels = null }) {
  const { realtor, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isMorphing, setIsMorphing] = useState(false);
  const [dragPct, setDragPct] = useState(null);
  const navRef = useRef(null);
  const mainRef = useRef(null);
  const trackRef = useRef(null);
  const pillRef = useRef(null);
  const swipeRafRef = useRef(null);
  const dragStartRef = useRef(null);
  const pageSwipeRef = useRef({
    startX: null,
    startY: null,
    startTime: 0,
    lockedAxis: null,
    lastDx: 0,
    width: 375,
  });

  const activeIndex = Math.max(
    0,
    navItems.findIndex((item) =>
      item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
    )
  );
  const tabAnimRef = useRef({ idx: activeIndex, cls: 'tab-enter' });
  if (tabAnimRef.current.idx !== activeIndex) {
    tabAnimRef.current = {
      idx: activeIndex,
      cls: activeIndex > tabAnimRef.current.idx ? 'tab-slide-right' : 'tab-slide-left',
    };
  }
  const slideClass = tabAnimRef.current.cls;

  useEffect(() => {
    setIsMorphing(true);
    const t = setTimeout(() => setIsMorphing(false), 320);
    return () => clearTimeout(t);
  }, [activeIndex]);

  const handleNavPointerDown = (e) => {
    triggerHardwareVibe();
    dragStartRef.current = { x: e.clientX, moved: false };
  };

  const handleNavPointerMove = (e) => {
    if (!dragStartRef.current || !navRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    if (dx > 6) dragStartRef.current.moved = true;
    if (!dragStartRef.current.moved) return;
    const rect = navRef.current.getBoundingClientRect();
    const innerWidth = rect.width - 12;
    const relX = Math.max(0, Math.min(innerWidth, e.clientX - rect.left - 6));
    const maxPct = (navItems.length - 1) * 100;
    const slotPct = ((relX / innerWidth) * navItems.length - 0.5) * 100;
    setDragPct(Math.max(0, Math.min(maxPct, slotPct)));
  };

  const handleNavPointerUp = (e) => {
    if (!dragStartRef.current) return;
    const wasMoved = dragStartRef.current.moved;
    dragStartRef.current = null;
    if (wasMoved && navRef.current) {
      const rect = navRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const targetIdx = Math.min(
        navItems.length - 1,
        Math.max(0, Math.floor((relX / rect.width) * navItems.length))
      );
      setDragPct(null);
      if (targetIdx !== activeIndex) {
        navigate(navItems[targetIdx].to);
      }
    } else {
      setDragPct(null);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const scrollY = window.scrollY;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPosition = document.body.style.position;
    const prevBodyTop = document.body.style.top;
    const prevBodyWidth = document.body.style.width;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = '100%';

    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.position = prevBodyPosition;
      document.body.style.top = prevBodyTop;
      document.body.style.width = prevBodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [mobileOpen]);

  const triggerHardwareVibe = () => {
    triggerHaptic();
  };

  const handleTabTap = () => {
    triggerHardwareVibe();
    setIsMorphing(true);
  };

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const visualIndexRef = useRef(activeIndex);
  visualIndexRef.current = activeIndex;
  const pendingNavRef = useRef(null);
  const hasTabPanels = Boolean(tabPanels);

  useEffect(() => {
    const el = mainRef.current;
    if (!el || !hasTabPanels) return undefined;

    const flushPendingNav = () => {
      if (!pendingNavRef.current) return;
      const { timer, targetIdx } = pendingNavRef.current;
      clearTimeout(timer);
      pendingNavRef.current = null;
      if (el) el.classList.remove('is-swiping');
      if (targetIdx !== null && targetIdx !== activeIndexRef.current) {
        navigate(navItems[targetIdx].to);
      }
    };

    const applySwipeFrame = (dx, idx, width) => {
      if (trackRef.current) {
        trackRef.current.style.transition = 'none';
        trackRef.current.style.transform = `translate3d(${-idx * width + dx}px, 0, 0)`;
      }
      if (pillRef.current) {
        const progress = -dx / width;
        const livePct = Math.max(0, Math.min((navItems.length - 1) * 100, (idx + progress) * 100));
        pillRef.current.style.transition = 'none';
        pillRef.current.style.transform = `translate3d(${livePct}%, 0, 0) scale(1.18, 1.12)`;
        pillRef.current.classList.add('liquid-glass-pill-active');
      }
    };

    const onTouchStart = (e) => {
      if (window.innerWidth >= 1024 || mobileOpen || e.touches.length !== 1) return;
      let node = e.target;
      while (node && node !== el) {
        const tag = node.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'CANVAS') return;
        const style = window.getComputedStyle(node);
        if ((style.overflowX === 'auto' || style.overflowX === 'scroll') && node.scrollWidth > node.clientWidth + 6) {
          return;
        }
        node = node.parentElement;
      }
      flushPendingNav();
      pageSwipeRef.current = {
        startX: e.touches[0].clientX,
        startY: e.touches[0].clientY,
        startTime: Date.now(),
        lockedAxis: null,
        lastDx: 0,
        width: el.clientWidth || window.innerWidth || 375,
      };
    };

    const onTouchMove = (e) => {
      const st = pageSwipeRef.current;
      if (st.startX === null || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - st.startX;
      const dy = e.touches[0].clientY - st.startY;

      if (st.lockedAxis === null) {
        if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
        if (Math.abs(dx) > Math.abs(dy) * 1.05) {
          st.lockedAxis = 'x';
          el.classList.add('is-swiping');
        } else {
          st.lockedAxis = 'y';
          pageSwipeRef.current.startX = null;
          return;
        }
      }
      if (st.lockedAxis !== 'x') return;

      if (e.cancelable) e.preventDefault();

      const idx = visualIndexRef.current;
      const atLeftEdge = idx === 0 && dx > 0;
      const atRightEdge = idx === navItems.length - 1 && dx < 0;
      const effectiveDx = atLeftEdge || atRightEdge ? dx * 0.25 : dx;
      st.lastDx = effectiveDx;

      applySwipeFrame(effectiveDx, idx, st.width);
    };

    const onTouchEnd = () => {
      const st = pageSwipeRef.current;
      if (st.startX === null) return;
      const dx = st.lastDx;
      const dt = Math.max(1, Date.now() - st.startTime);
      const wasX = st.lockedAxis === 'x';
      const width = st.width;
      const idx = visualIndexRef.current;
      pageSwipeRef.current = { startX: null, startY: null, startTime: 0, lockedAxis: null, lastDx: 0, width: 375 };

      if (!wasX) {
        el.classList.remove('is-swiping');
        return;
      }

      const velocity = Math.abs(dx) / dt;
      const passedDistance = Math.abs(dx) > width * 0.18;
      const fastFlick = Math.abs(dx) > 26 && (dt < 300 || velocity > 0.30);
      let nextIdx = idx;
      if (passedDistance || fastFlick) {
        if (dx < 0 && idx < navItems.length - 1) nextIdx = idx + 1;
        else if (dx > 0 && idx > 0) nextIdx = idx - 1;
      }

      const duration = fastFlick ? 200 : 260;
      if (trackRef.current) {
        trackRef.current.style.transition = `transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1)`;
        trackRef.current.style.transform = `translate3d(${-nextIdx * width}px, 0, 0)`;
      }
      if (pillRef.current) {
        pillRef.current.style.transition =
          'transform 320ms cubic-bezier(0.28, 1.48, 0.52, 1), box-shadow 220ms ease, background 220ms ease';
        pillRef.current.style.transform = `translate3d(${nextIdx * 100}%, 0, 0) scale(1, 1)`;
        if (nextIdx === idx) {
          pillRef.current.classList.remove('liquid-glass-pill-active');
        }
      }

      if (nextIdx !== idx) {
        visualIndexRef.current = nextIdx;
        triggerHardwareVibe();
        const timer = setTimeout(() => {
          pendingNavRef.current = null;
          el.classList.remove('is-swiping');
          if (trackRef.current) {
            trackRef.current.style.transition = 'none';
            trackRef.current.style.transform = `translate3d(-${nextIdx * 100}%, 0, 0)`;
          }
          setIsMorphing(true);
          navigate(navItems[nextIdx].to);
        }, duration);
        pendingNavRef.current = { timer, targetIdx: nextIdx };
      } else {
        const timer = setTimeout(() => {
          pendingNavRef.current = null;
          el.classList.remove('is-swiping');
          if (trackRef.current) {
            trackRef.current.style.transition = 'none';
            trackRef.current.style.transform = `translate3d(-${idx * 100}%, 0, 0)`;
          }
        }, duration);
        pendingNavRef.current = { timer, targetIdx: null };
      }
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      flushPendingNav();
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, [mobileOpen, navigate, hasTabPanels]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      if (onRefresh) await onRefresh();
      else window.location.reload();
    } finally {
      setTimeout(() => setRefreshing(false), 350);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = (realtor?.full_name || 'AE')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white/75 lg:bg-white backdrop-blur-2xl backdrop-saturate-200 border-r border-white/70 lg:border-[#E5E7EB]">
      <div className="px-5 pb-4 pt-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+0.75rem)] lg:pt-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/crm/assets/alias-logo.png" alt="ALIAS Estates" className="h-7 object-contain" />
          <span className="font-kyrilla text-base text-gray-800">
            Vantage
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-gray-400 hover:text-gray-700"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#FF184C] text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.to === '/app/inbox' && unreadCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        isActive ? 'bg-white text-[#FF184C]' : 'bg-[#FF184C] text-white'
                      }`}
                    >
                      {unreadCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
            {realtor?.avatar_url ? (
              <img src={realtor.avatar_url} alt={realtor.full_name} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">{realtor?.full_name}</div>
            <div className="text-xs text-gray-500 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 shrink-0 text-[#FF184C]" />
              {realtor?.city_market || realtor?.brokerage || 'ALIAS Estates'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-medium text-gray-600 hover:bg-red-50 hover:text-[#FF184C] transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="h-[100dvh] overflow-hidden lg:h-auto lg:min-h-screen lg:overflow-visible bg-[#FAFAFA] flex w-full">
      <IosHapticBridge />
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden flex touch-none ${
          mobileOpen ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div
          className={`fixed inset-0 touch-none transition-all duration-200 ${
            mobileOpen ? 'bg-black/30 backdrop-blur-[4px]' : 'bg-black/0 backdrop-blur-none'
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <div
          className={`relative w-64 max-w-[80vw] h-full z-10 overscroll-contain touch-pan-y transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {SidebarContent}
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 min-h-0 h-full lg:h-auto ${mobileOpen ? 'pointer-events-none select-none' : ''}`}>
        <header
          style={{ top: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))' }}
          className="liquid-glass-bar fixed inset-x-0 lg:sticky lg:inset-x-auto lg:mt-2 z-30 mx-3 sm:mx-6 rounded-full px-3.5 sm:px-6 py-2 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                triggerHardwareVibe();
                setMobileOpen(true);
              }}
              className="liquid-glass-pill lg:hidden p-2 rounded-full text-gray-700 active:scale-95 transition cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-4.5 h-4.5" />
            </button>
            <img
              src="/crm/assets/alias-logo-wordmark.png"
              alt="ALIAS Estates"
              className="h-7 sm:h-8 w-auto object-contain"
            />
          </div>

          <span className="font-kyrilla text-sm text-gray-500 pr-2">
            Vantage
          </span>
        </header>

        <div className="h-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+3.75rem)] lg:hidden shrink-0" />
        <PullToRefresh onRefresh={handleRefresh}>
          <main
            ref={mainRef}
            className="flex-1 min-h-0 w-full overflow-hidden lg:overflow-visible touch-pan-y"
          >
            {tabPanels ? (
              <div
                ref={trackRef}
                style={{
                  transform: `translate3d(-${activeIndex * 100}%, 0, 0)`,
                  transition: 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="crm-tab-track flex h-full w-full lg:block will-change-transform"
              >
                {tabPanels.map((panel, idx) => (
                  <div
                    key={navItems[idx]?.to || idx}
                    className={`w-full h-full shrink-0 overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                      idx !== activeIndex ? 'lg:hidden' : ''
                    } ${Math.abs(idx - activeIndex) > 1 ? 'invisible pointer-events-none' : ''}`}
                  >
                    <div className="max-w-7xl w-full mx-auto">
                      {panel}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div key={location.pathname} className={`px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:py-6 lg:pb-8 max-w-7xl w-full mx-auto ${slideClass}`}>
                <Outlet />
              </div>
            )}
          </main>
        </PullToRefresh>

        {/* Mobile Floating Liquid Glassmorphism Navigation Bar */}
        <nav
          ref={navRef}
          onPointerDown={handleNavPointerDown}
          onPointerMove={handleNavPointerMove}
          onPointerUp={handleNavPointerUp}
          onPointerCancel={handleNavPointerUp}
          className="mobile-bottom-nav liquid-glass-bar lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-2 z-30 mx-auto max-w-lg rounded-full px-1.5 py-1.5 grid grid-cols-5 gap-0.5 touch-none select-none"
        >
          <div
            ref={pillRef}
            aria-hidden="true"
            style={{
              width: 'calc((100% - 0.75rem) / 5)',
              transform: `translate3d(${dragPct !== null ? dragPct : activeIndex * 100}%, 0, 0) scale(${
                dragPct !== null || isMorphing ? '1.22, 1.14' : '1, 1'
              })`,
              transition:
                dragPct !== null
                  ? 'transform 50ms linear'
                  : 'transform 420ms cubic-bezier(0.28, 1.48, 0.52, 1), box-shadow 260ms ease, background 260ms ease',
            }}
            className={`liquid-glass-pill pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-full ${
              dragPct !== null || isMorphing ? 'liquid-glass-pill-active' : ''
            }`}
          />
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onPointerDown={triggerHardwareVibe}
                onClick={handleTabTap}
                className={({ isActive }) =>
                  `relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 ${
                    isActive
                      ? 'text-[#FF184C] font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span className="truncate">{item.short}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
