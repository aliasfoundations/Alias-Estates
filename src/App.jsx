import React, { Suspense, lazy, useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import CalendlySection from './components/CalendlySection';

const ScrollArchSection = lazy(() => import('./components/ScrollArchSection'));
const RevenueSection = lazy(() => import('./components/RevenueSection'));
const ConsistencySection = lazy(() => import('./components/ConsistencySection'));
const CalendarSection = lazy(() => import('./components/CalendarSection'));
const HowItWorksSection = lazy(() => import('./components/HowItWorksSection'));
const PlansSection = lazy(() => import('./components/PlansSection'));
const TestimonialsSection = lazy(() => import('./components/TestimonialsSection'));
const FeedShowcaseSection = lazy(() => import('./components/FeedShowcaseSection'));
const FaqSection = lazy(() => import('./components/FaqSection'));
const ConnectSection = lazy(() => import('./components/ConnectSection'));
const CtaFooterSection = lazy(() => import('./components/CtaFooterSection'));
const AuditModal = lazy(() => import('./components/AuditModal'));
const BoardPage = lazy(() => import('./components/BoardPage'));
const PlaybookPage = lazy(() => import('./components/PlaybookPage'));
const RemitPortalPage = lazy(() => import('./components/RemitPortalPage'));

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
  if (path === '/ae-remit-7f3q' || hash === '#/ae-remit-7f3q') {
    return 'remit';
  }
  return 'landing';
};

export default function App() {
  const [currentView, setCurrentView] = useState(resolveViewFromLocation);
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [modalContext, setModalContext] = useState('');

  useEffect(() => {
    const onPopState = () => setCurrentView(resolveViewFromLocation());
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onPopState);
    };
  }, []);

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

  if (currentView === 'remit') {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-neutral-500">Loading Portal...</div>}>
        <RemitPortalPage />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-lime-400 selection:text-neutral-950">
      <Navbar onOpenAudit={handleOpenAudit} />

      <main className="flex-1 animate-alias-reveal">
        <Hero onOpenAudit={handleOpenAudit} />
        <CalendlySection />
        <Suspense fallback={null}>
          <ScrollArchSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <RevenueSection />
        </Suspense>
        <Suspense fallback={null}>
          <ConsistencySection />
        </Suspense>
        <Suspense fallback={null}>
          <CalendarSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <HowItWorksSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <PlansSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <TestimonialsSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <FeedShowcaseSection onOpenAudit={handleOpenAudit} />
        </Suspense>
        <Suspense fallback={null}>
          <FaqSection />
        </Suspense>
        <Suspense fallback={null}>
          <ConnectSection />
        </Suspense>
        <Suspense fallback={null}>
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
