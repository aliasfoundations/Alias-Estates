import React, { Suspense, lazy, useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ScrollArchSection from './components/ScrollArchSection';
import RevenueSection from './components/RevenueSection';
import CalendlySection from './components/CalendlySection';
import ConsistencySection from './components/ConsistencySection';
import CalendarSection from './components/CalendarSection';
import HowItWorksSection from './components/HowItWorksSection';
import TestimonialsSection from './components/TestimonialsSection';
import FeedShowcaseSection from './components/FeedShowcaseSection';
import FaqSection from './components/FaqSection';
import ConnectSection from './components/ConnectSection';
import CtaFooterSection from './components/CtaFooterSection';
import AuditModal from './components/AuditModal';
const BoardPage = lazy(() => import('./components/BoardPage'));
const PlaybookPage = lazy(() => import('./components/PlaybookPage'));
const SeoLandingPage = lazy(() => import('./components/SeoLandingPage'));

const SEO_SLUGS = new Set([
  '/real-estate-marketing-agency',
  '/instagram-marketing-for-realtors',
  '/real-estate-content-studio',
  '/luxury-real-estate-marketing',
]);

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
  if (SEO_SLUGS.has(path)) {
    return `seo:${path}`;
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

  if (currentView.startsWith('seo:')) {
    const slug = currentView.slice(4);
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#fafafa] flex items-center justify-center text-sm text-neutral-500">Loading...</div>}>
        <SeoLandingPage slug={slug} onOpenAudit={handleOpenAudit} />
        <AuditModal
          isOpen={isAuditModalOpen}
          onClose={() => setIsAuditModalOpen(false)}
          initialContext={modalContext}
        />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white selection:bg-lime-400 selection:text-neutral-950">
      <Navbar onOpenAudit={handleOpenAudit} />

      <main className="flex-1">
        <Hero onOpenAudit={handleOpenAudit} />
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
      </main>

      <AuditModal
        isOpen={isAuditModalOpen}
        onClose={() => setIsAuditModalOpen(false)}
        initialContext={modalContext}
      />
    </div>
  );
}
