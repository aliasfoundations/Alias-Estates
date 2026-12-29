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
  Bell,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { IosHapticBridge, triggerHaptic } from '../../lib/haptics';
import PullToRefresh from './PullToRefresh';

const navItems = [
  { to: '/app', label: 'Dashboard', short: 'Home', icon: LayoutDashboard, end: true },
  { to: '/app/calendar', label: 'Content Calendar', short: 'Calendar', icon: CalendarDays },
  { to: '/app/proposal', label: 'Proposal & Docs', short: 'Docs', icon: FileText },
  { to: '/app/content', label: 'Content For You', short: 'Content', icon: Sparkles },
  { to: '/app/notifications', label: 'Notifications', short: 'Alerts', icon: Bell },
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
  const isStandalonePage = location.pathname.startsWith('/app/notifications');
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
  };

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const scrollSettledTimerRef = useRef(null);
  const lastHapticIdxRef = useRef(activeIndex);
  const hasInitializedScrollRef = useRef(false);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef(null);
  const hasTabPanels = Boolean(tabPanels);

  // Sync horizontal scroll-snap track when route changes via nav tap or deep link
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !hasTabPanels || window.innerWidth >= 1024) return;
    const width = el.clientWidth;
    if (!width) return;
    const targetLeft = activeIndex * width;
    if (!hasInitializedScrollRef.current) {
      hasInitializedScrollRef.current = true;
      el.scrollLeft = targetLeft;
      return;
    }
    if (Math.abs(el.scrollLeft - targetLeft) > 4) {
      isProgrammaticScrollRef.current = true;
      if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
      programmaticTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 420);
      if (pillRef.current) {
        pillRef.current.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
        pillRef.current.style.transform = `translate3d(${activeIndex * 100}%, 0, 0) scale(1, 1)`;
        pillRef.current.classList.remove('liquid-glass-pill-active');
      }
      el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [activeIndex, hasTabPanels]);

  // Native 120fps scroll-snap listener to sync Liquid Glass pill & route
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !hasTabPanels) return undefined;

    const finishScroll = () => {
      el.classList.remove('is-swiping');
      const width = el.clientWidth || 1;
      const settledIdx = Math.max(0, Math.min(navItems.length - 1, Math.round(el.scrollLeft / width)));
      if (pillRef.current) {
        pillRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        pillRef.current.style.transform = `translate3d(${settledIdx * 100}%, 0, 0) scale(1, 1)`;
        pillRef.current.classList.remove('liquid-glass-pill-active');
      }
      if (settledIdx !== activeIndexRef.current) {
        navigate(navItems[settledIdx].to);
      }
    };

    const onScroll = () => {
      if (window.innerWidth >= 1024) return;
      if (isProgrammaticScrollRef.current) return;
      const width = el.clientWidth || 1;
      const progress = Math.max(0, Math.min(navItems.length - 1, el.scrollLeft / width));
      el.classList.add('is-swiping');

      if (pillRef.current) {
        pillRef.current.style.transition = 'none';
        pillRef.current.style.transform = `translate3d(${progress * 100}%, 0, 0) scale(1.06, 1.04)`;
        pillRef.current.classList.add('liquid-glass-pill-active');
      }

      const nearestIdx = Math.round(progress);
      if (nearestIdx !== lastHapticIdxRef.current) {
        lastHapticIdxRef.current = nearestIdx;
        triggerHardwareVibe();
      }

      if (scrollSettledTimerRef.current) clearTimeout(scrollSettledTimerRef.current);
      scrollSettledTimerRef.current = setTimeout(finishScroll, 95);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (scrollSettledTimerRef.current) clearTimeout(scrollSettledTimerRef.current);
      if (programmaticTimerRef.current) clearTimeout(programmaticTimerRef.current);
      el.removeEventListener('scroll', onScroll);
    };
  }, [navigate, hasTabPanels]);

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
                  {item.to === '/app/notifications' && unreadCount > 0 && (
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

          <div className="flex items-center gap-2.5">
            <span className="font-kyrilla text-sm text-gray-500">
              Vantage
            </span>
            <button
              type="button"
              onClick={() => {
                triggerHardwareVibe();
                navigate(isStandalonePage ? '/app' : '/app/notifications');
              }}
              aria-label="Notifications"
              className={`liquid-glass-pill relative p-2 rounded-full transition active:scale-95 cursor-pointer ${
                isStandalonePage ? 'text-[#FF184C] liquid-glass-pill-active' : 'text-gray-700'
              }`}
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF184C] text-white text-[9px] font-bold flex items-center justify-center shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        <div className="h-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+3.75rem)] lg:hidden shrink-0" />
        <PullToRefresh onRefresh={handleRefresh}>
          <main
            ref={mainRef}
            className="flex-1 min-h-0 w-full overflow-hidden lg:overflow-visible"
          >
            {tabPanels ? (
              <div
                ref={trackRef}
                style={{ WebkitOverflowScrolling: 'touch' }}
                className="flex h-full w-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain no-scrollbar lg:block lg:overflow-visible"
              >
                {tabPanels.map((panel, idx) => (
                  <div
                    key={navItems[idx]?.to || idx}
                    className={`w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                      idx !== activeIndex ? 'lg:hidden' : ''
                    }`}
                  >
                    <div className="max-w-7xl w-full mx-auto">
                      {panel}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div key={location.pathname} className={`h-full overflow-y-auto overscroll-y-contain lg:h-auto lg:overflow-visible px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:py-6 lg:pb-8 max-w-7xl w-full mx-auto ${slideClass}`}>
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
          className="mobile-bottom-nav liquid-glass-bar lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-2 z-30 mx-auto max-w-lg rounded-full px-1.5 py-1.5 grid grid-cols-6 gap-0.5 touch-none select-none"
        >
          <div
            ref={pillRef}
            aria-hidden="true"
            style={{
              width: 'calc((100% - 0.75rem) / 6)',
              transform: `translate3d(${dragPct !== null ? dragPct : activeIndex * 100}%, 0, 0) scale(${
                dragPct !== null ? '1.08, 1.05' : '1, 1'
              })`,
              transition:
                dragPct !== null
                  ? 'transform 40ms linear'
                  : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`liquid-glass-pill pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-full will-change-transform ${
              dragPct !== null ? 'liquid-glass-pill-active' : ''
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
                  `relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[9.5px] font-medium transition-colors duration-200 active:scale-95 ${
                    isActive
                      ? 'text-[#FF184C] font-semibold'
                      : 'text-gray-600 hover:text-gray-900'
                  }`
                }
              >
                <span className="relative">
                  <Icon className="w-4 h-4 mb-0.5" />
                  {item.to === '/app/notifications' && unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1.5 min-w-[14px] h-3.5 px-0.5 rounded-full bg-[#FF184C] text-white text-[8px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </span>
                <span className="truncate">{item.short}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
