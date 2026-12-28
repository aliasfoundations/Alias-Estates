import React, { Suspense, lazy, useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';

const CalendlySection = lazy(() => import('./components/CalendlySection'));
const ScrollArchSection = lazy(() => import('./components/ScrollArchSection'));
const RevenueSection = lazy(() => import('./components/RevenueSection'));
const ConsistencySection = lazy(() => import('./components/ConsistencySection'));
const CalendarSection = lazy(() => import('./components/CalendarSection'));
const HowItWorksSection = lazy(() => import('./components/HowItWorksSection'));
const TestimonialsSection = lazy(() => import('./components/TestimonialsSection'));
const FeedShowcaseSection = lazy(() => import('./components/FeedShowcaseSection'));
const FaqSection = lazy(() => import('./components/FaqSection'));
const ConnectSection = lazy(() => import('./components/ConnectSection'));
const CtaFooterSection = lazy(() => import('./components/CtaFooterSection'));
const AuditModal = lazy(() => import('./components/AuditModal'));
const BoardPage = lazy(() => import('./components/BoardPage'));
const PlaybookPage = lazy(() => import('./components/PlaybookPage'));

const resolveViewFromLocation = () => {
  if (typeof window === 'undefined') return 'landing';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();

  if (path === '/board' || path === '/miro' || hash === '#/board') {
    return 'board';
  }
  if (path === '/playbook' || hash === '#/playbook') {
    return 'playbook';
  }
  return 'landing';
};

export default function App() {
  const [currentView, setCurrentView] = useState(resolveViewFromLocation);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [modalContext, setModalContext] = useState('');
  const [launchPhase, setLaunchPhase] = useState(() =>
    resolveViewFromLocation() === 'landing' ? 'showing' : 'done'
  );

  useEffect(() => {
    const onPopState = () => setCurrentView(resolveViewFromLocation());
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

  useEffect(() => {
    if (launchPhase !== 'showing') return undefined;

    let cancelled = false;
    let fadeTimer;
    let doneTimer;

    const startExit = () => {
      if (cancelled) return;
      fadeTimer = setTimeout(() => {
        if (cancelled) return;
        setLaunchPhase('fading');
        doneTimer = setTimeout(() => {
          if (!cancelled) setLaunchPhase('done');
        }, 420);
      }, 420);
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]).then(startExit);
    } else {
      startExit();
    }

    return () => {
      cancelled = true;
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [launchPhase]);

  const handleOpenAudit = (context = 'general') => {
    setModalContext(context);
    setIsAuditModalOpen(true);
  };

  if (currentView === 'board') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-neutral-500">Loading Strategy Board...</div>}>
        <BoardPage />
      </Suspense>
    );
  }

  if (currentView === 'playbook') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-neutral-500">Loading Playbook...</div>}>
        <PlaybookPage />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-lime-400 selection:text-neutral-950">
      {launchPhase !== 'done' && (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-50 bg-[#fafafa] flex flex-col items-center justify-center transition-opacity duration-400 ease-out ${
            launchPhase === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="flex flex-col items-center gap-3.5 px-6">
            <img
              src="/assets/alias-logo.png"
              alt="ALIAS Estates"
              className="h-10 sm:h-11 w-auto object-contain"
              style={{ animation: 'aliasLaunchLogo 420ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}
            />
            <div
              className="w-24 h-0.5 rounded-full bg-gradient-to-r from-[#FF184C] via-rose-400 to-[#FF184C] origin-left"
              style={{ animation: 'aliasLaunchBar 480ms cubic-bezier(0.22, 1, 0.36, 1) 80ms both' }}
            />
          </div>
        </div>
      )}

      <Navbar onOpenAudit={handleOpenAudit} />

      <main className="flex-1 animate-alias-reveal">
        <Hero onOpenAudit={handleOpenAudit} />
        <Suspense fallback={null}>
          <CalendlySection />
          <ScrollArchSection onOpenAudit={handleOpenAudit} />
          <RevenueSection />
          <ConsistencySection />
          <CalendarSection onOpenAudit={handleOpenAudit} />
          <HowItWorksSection onOpenAudit={handleOpenAudit} />
          <TestimonialsSection onOpenAudit={handleOpenAudit} />
          <FeedShowcaseSection onOpenAudit={handleOpenAudit} />
          <FaqSection />
          <ConnectSection />
          <CtaFooterSection onOpenAudit={handleOpenAudit} />
        </Suspense>
      </main>

      {isAuditModalOpen && (
        <Suspense fallback={null}>
          <AuditModal
            isOpen={isAuditModalOpen}
            onClose={() => setIsAuditModalOpen(false)}
            initialContext={modalContext}
          />
        </Suspense>
      )}
    </div>
  );
}
