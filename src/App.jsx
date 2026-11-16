import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ScrollArchSection from './components/ScrollArchSection';
import ConsistencySection from './components/ConsistencySection';
import CalendarSection from './components/CalendarSection';
import HowItWorksSection from './components/HowItWorksSection';
import ComparisonSection from './components/ComparisonSection';
import TestimonialsSection from './components/TestimonialsSection';
import FeedShowcaseSection from './components/FeedShowcaseSection';
import FaqSection from './components/FaqSection';
import CtaFooterSection from './components/CtaFooterSection';
import AuditModal from './components/AuditModal';
import ClientDashboard from './components/ClientDashboard';
import OwnerDashboard from './components/OwnerDashboard';
import AdminLogin from './components/AdminLogin';
import { INITIAL_CLIENTS, INITIAL_POSTS } from './data/dashboardData';

const STORAGE_KEYS = {
  CLIENTS: 'alias_clients_v2',
  POSTS: 'alias_posts_v2',
  ACTIVE_CLIENT: 'alias_active_client_v2',
  ADMIN_AUTH: 'alias_admin_authenticated'
};

const resolveViewFromLocation = () => {
  if (typeof window === 'undefined') return 'landing';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '');
  const hash = window.location.hash.toLowerCase();

  if (path === '/admin' || path === '/us' || path === '/owner' || hash === '#/admin') {
    return 'owner';
  }
  if (path === '/portal' || path === '/client' || hash === '#/portal') {
    return 'client';
  }
  return 'landing';
};

export default function App() {
  // 'landing' | 'client' | 'owner' — resolved strictly from private URL paths (/admin and /portal)
  const [currentView, setCurrentView] = useState(resolveViewFromLocation);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });
  const [isAuditModalOpen, setIsAuditModalOpen] = useState(false);
  const [modalContext, setModalContext] = useState('');

  // Shared live state between US (Owner) Dashboard and Client Dashboard
  const [clients, setClients] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      return saved ? JSON.parse(saved) : INITIAL_CLIENTS;
    } catch {
      return INITIAL_CLIENTS;
    }
  });

  const [selectedClientId, setSelectedClientId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_CLIENT) || INITIAL_CLIENTS[0].id;
    } catch {
      return INITIAL_CLIENTS[0].id;
    }
  });

  const [posts, setPosts] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.POSTS);
      return saved ? JSON.parse(saved) : INITIAL_POSTS;
    } catch {
      return INITIAL_POSTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    } catch {}
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
    } catch {}
  }, [posts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_CLIENT, selectedClientId);
    } catch {}
  }, [selectedClientId]);

  // Real-time cross-tab synchronization so edits in /admin immediately update an open /portal tab
  useEffect(() => {
    const onStorageSync = (e) => {
      if (e.key === STORAGE_KEYS.CLIENTS && e.newValue) {
        try {
          setClients(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_KEYS.POSTS && e.newValue) {
        try {
          setPosts(JSON.parse(e.newValue));
        } catch {}
      }
      if (e.key === STORAGE_KEYS.ACTIVE_CLIENT && e.newValue) {
        setSelectedClientId(e.newValue);
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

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

  const handleSwitchView = (view) => {
    const targetPath = view === 'owner' ? '/admin' : view === 'client' ? '/portal' : '/';
    window.history.pushState({}, '', targetPath);
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPost = (newPost) => {
    setPosts((prev) => {
      const filtered = prev.filter(
        (p) => !(p.clientId === newPost.clientId && p.day === newPost.day)
      );
      return [...filtered, newPost].sort((a, b) => a.day - b.day);
    });
  };

  const handleUpdatePost = (updatedPost) => {
    setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
  };

  const handleDeletePost = (postId) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  const handleApproveMonth = (clientId) => {
    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? { ...c, monthApproved: true, status: 'Active' } : c))
    );
    setPosts((prev) =>
      prev.map((p) =>
        p.clientId === clientId && p.status === 'Needs Review'
          ? { ...p, status: 'Scheduled' }
          : p
      )
    );
  };

  const handleUpdateClient = (updatedClient) => {
    setClients((prev) => prev.map((c) => (c.id === updatedClient.id ? updatedClient : c)));
  };

  const handleAddClient = (newClient) => {
    setClients((prev) => [...prev, newClient]);
    setSelectedClientId(newClient.id);
  };

  // Private Route 1: /portal (Client Dashboard)
  if (currentView === 'client') {
    return (
      <ClientDashboard
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={setSelectedClientId}
        posts={posts}
        onUpdatePost={handleUpdatePost}
        onAddPost={handleAddPost}
        onApproveMonth={handleApproveMonth}
        onUpdateClient={handleUpdateClient}
        onSwitchView={handleSwitchView}
        embedded={false}
      />
    );
  }

  // Private Route 2: /admin (US / Owner Dashboard — Protected by Admin Sign In)
  if (currentView === 'owner') {
    if (!isAdminAuthenticated) {
      return (
        <AdminLogin
          onLoginSuccess={() => {
            try {
              sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
            } catch {}
            setIsAdminAuthenticated(true);
          }}
          onBackToSite={() => handleSwitchView('landing')}
        />
      );
    }

    return (
      <OwnerDashboard
        clients={clients}
        selectedClientId={selectedClientId}
        onSelectClient={setSelectedClientId}
        posts={posts}
        onAddPost={handleAddPost}
        onUpdatePost={handleUpdatePost}
        onDeletePost={handleDeletePost}
        onApproveMonth={handleApproveMonth}
        onUpdateClient={handleUpdateClient}
        onAddClient={handleAddClient}
        onSwitchView={handleSwitchView}
        onAdminLogout={() => {
          try {
            sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
          } catch {}
          setIsAdminAuthenticated(false);
        }}
        embedded={false}
      />
    );
  }

  // Public Website (/) — Zero dashboard buttons exposed
  return (
    <div className="min-h-screen flex flex-col bg-[#fafafa] selection:bg-lime-400 selection:text-neutral-950">
      <Navbar onOpenAudit={handleOpenAudit} />

      <main className="flex-1">
        <Hero onOpenAudit={handleOpenAudit} />
        <ScrollArchSection onOpenAudit={handleOpenAudit} />
        <ConsistencySection />
        <CalendarSection onOpenAudit={handleOpenAudit} />
        <HowItWorksSection onOpenAudit={handleOpenAudit} />
        <ComparisonSection onOpenAudit={handleOpenAudit} />
        <TestimonialsSection onOpenAudit={handleOpenAudit} />
        <FeedShowcaseSection onOpenAudit={handleOpenAudit} />
        <FaqSection />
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
