import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { api, createCrmEventSource } from './lib/apiClient';
import { playNotificationChime } from './lib/notificationSound';
import LoginPage from './components/Auth/LoginPage';
import AppShell from './components/Layout/AppShell';
import DashboardPage from './components/Leads/DashboardPage';
import ContentRequestModal from './components/Crm/ContentRequestModal';
import SplashScreen from './components/Layout/SplashScreen';

const ForgotPasswordPage = lazy(() => import('./components/Auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./components/Auth/ResetPasswordPage'));
const ContentCalendarPage = lazy(() => import('./components/Crm/ContentCalendarPage'));
const ProposalPage = lazy(() => import('./components/Crm/ProposalPage'));
const ContentForYouPage = lazy(() => import('./components/Crm/ContentForYouPage'));
const NotificationsPage = lazy(() => import('./components/Crm/NotificationsPage'));
const ProfileSettings = lazy(() => import('./components/Settings/ProfileSettings'));

function ProtectedClientApp() {
  const { realtor, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [requestOpen, setRequestOpen] = useState(false);
  const [liveToast, setLiveToast] = useState(null);

  const [calendarPosts, setCalendarPosts] = useState([]);
  const [contentItems, setContentItems] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [messages, setMessages] = useState([]);

  const fetchOverview = useCallback(async () => {
    if (!realtor) return;
    const data = await api.crm.overview();
    setCalendarPosts(data.calendarPosts || []);
    setContentItems(data.contentItems || []);
    setDocuments(data.documents || []);
    setMessages(data.messages || []);
  }, [realtor]);

  useEffect(() => {
    if (realtor && realtor.role !== 'ADMIN') {
      fetchOverview();
    }
  }, [realtor, fetchOverview]);

  // Real-time SSE sync + 30s visibility-aware fallback
  useEffect(() => {
    if (!realtor || realtor.role === 'ADMIN') return;
    const es = createCrmEventSource();
    es.onmessage = (ev) => {
      try {
        const evt = JSON.parse(ev.data);
        if (evt.type === 'connected') return;
        if (evt.type === 'new_message' && evt.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === evt.message.id) ? prev : [...prev, evt.message]
          );
          if (evt.senderRole === 'ADMIN') {
            playNotificationChime();
            setLiveToast({
              sender: evt.message.sender_name || 'ALIAS Estates',
              body: evt.message.body,
            });
            setTimeout(() => setLiveToast(null), 6000);
          }
          return;
        }
        fetchOverview();
      } catch {}
    };
    const fallback = setInterval(() => {
      if (document.visibilityState === 'visible' && es.readyState !== EventSource.OPEN) {
        fetchOverview();
      }
    }, 300000);
    return () => {
      es.close();
      clearInterval(fallback);
    };
  }, [realtor, fetchOverview]);

  const updateCalendarStatus = async (postId, status) => {
    const res = await api.crm.updateCalendarStatus(postId, status);
    setCalendarPosts((prev) => prev.map((p) => (p.id === postId ? res.post : p)));
  };

  const approveAllCalendar = async () => {
    const res = await api.crm.approveAllCalendar();
    setCalendarPosts(res.calendarPosts || []);
  };

  const updateContentStatus = async (itemId, status) => {
    const res = await api.crm.updateContentStatus(itemId, status);
    setContentItems((prev) => prev.map((i) => (i.id === itemId ? res.item : i)));
  };

  const handleCreateRequest = async (newItem) => {
    const res = await api.crm.createContentRequest({
      format: newItem.format,
      title: newItem.title,
      hook: newItem.hook,
      caption: newItem.caption,
      duration: newItem.duration,
      target_date: newItem.targetDate,
    });
    setContentItems((prev) => [res.item, ...prev]);
  };

  const handleUpdateDocStatus = async (docId, status) => {
    const res = await api.crm.updateDocumentStatus(docId, status);
    setDocuments((prev) => prev.map((d) => (d.id === docId ? res.document : d)));
  };

  const handleSendMessage = async (body) => {
    const res = await api.crm.sendMessage(body);
    setMessages((prev) => [...prev, res.message]);
  };

  const lastSeenKey = realtor?.id ? `alias_notif_last_seen_${realtor.id}` : null;
  const [lastSeenAt, setLastSeenAt] = useState(() => {
    try {
      const saved = lastSeenKey ? localStorage.getItem(lastSeenKey) : null;
      return saved ? Number(saved) || 0 : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    if (!lastSeenKey) return;
    try {
      const saved = localStorage.getItem(lastSeenKey);
      if (saved) setLastSeenAt(Number(saved) || 0);
    } catch {}
  }, [lastSeenKey]);

  const handleMarkNotificationsRead = useCallback(async () => {
    const now = Date.now();
    setLastSeenAt(now);
    if (lastSeenKey) {
      try {
        localStorage.setItem(lastSeenKey, String(now));
      } catch {}
    }
    await api.crm.markMessagesRead().catch(() => {});
    setMessages((prev) =>
      prev.map((m) => (m.sender_role === 'ADMIN' ? { ...m, is_read: 1 } : m))
    );
  }, [lastSeenKey]);

  const unreadMsgCount = messages.filter((m) => m.sender_role === 'ADMIN' && !m.is_read).length;
  const unseenActivityCount = [
    ...calendarPosts.map((p) => p.updated_at || p.created_at || p.scheduled_date),
    ...contentItems.map((i) => i.updated_at || i.created_at || i.target_date),
    ...documents.map((d) => d.updated_at || d.created_at),
  ].filter((raw) => {
    if (!raw || !lastSeenAt) return false;
    const ts = new Date(raw).getTime();
    return !Number.isNaN(ts) && ts > lastSeenAt;
  }).length;
  const unreadCount = unreadMsgCount + unseenActivityCount;

  if (loading) {
    return <div className="min-h-screen bg-[#FAFAFA]" />;
  }

  if (!realtor) {
    return <Navigate to="/login" replace />;
  }

  if (realtor.role === 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center p-4 text-center">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 max-w-sm space-y-3">
          <h2 className="text-lg font-bold text-gray-900">Client CRM Only</h2>
          <p className="text-xs text-gray-500">
            You are signed in as an Admin. Please open the separate CRM Admin app at{' '}
            <span className="font-semibold text-[#FF184C]">/crm-admin</span>.
          </p>
        </div>
      </div>
    );
  }

  const tabPanels = [
    <DashboardPage
      key="tab-home"
      calendarPosts={calendarPosts}
      contentItems={contentItems}
      documents={documents}
      messages={messages}
    />,
    <ContentCalendarPage
      key="tab-calendar"
      posts={calendarPosts}
      onUpdateStatus={updateCalendarStatus}
      onApproveAll={approveAllCalendar}
      onOpenRequest={() => setRequestOpen(true)}
    />,
    <ProposalPage
      key="tab-proposal"
      documents={documents}
      onUpdateDocStatus={handleUpdateDocStatus}
    />,
    <ContentForYouPage
      key="tab-content"
      items={contentItems}
      onUpdateStatus={updateContentStatus}
      onOpenRequest={() => setRequestOpen(true)}
    />,
    <NotificationsPage
      key="tab-notifications"
      messages={messages}
      calendarPosts={calendarPosts}
      contentItems={contentItems}
      documents={documents}
      lastSeenAt={lastSeenAt}
      onMarkAllRead={handleMarkNotificationsRead}
      isActive={location.pathname.startsWith('/app/notifications')}
    />,
    <ProfileSettings key="tab-settings" />,
  ];

  return (
    <>
      <Routes>
        <Route
          element={
            <AppShell
              onOpenAddLead={() => setRequestOpen(true)}
              onRefresh={fetchOverview}
              unreadCount={unreadCount}
              tabPanels={tabPanels}
            />
          }
        >
          <Route
            index
            element={
              <DashboardPage
                calendarPosts={calendarPosts}
                contentItems={contentItems}
                documents={documents}
                messages={messages}
              />
            }
          />
          <Route
            path="calendar"
            element={
              <ContentCalendarPage
                posts={calendarPosts}
                onUpdateStatus={updateCalendarStatus}
                onApproveAll={approveAllCalendar}
                onOpenRequest={() => setRequestOpen(true)}
              />
            }
          />
          <Route
            path="proposal"
            element={
              <ProposalPage
                documents={documents}
                onUpdateDocStatus={handleUpdateDocStatus}
              />
            }
          />
          <Route
            path="content"
            element={
              <ContentForYouPage
                items={contentItems}
                onUpdateStatus={updateContentStatus}
                onOpenRequest={() => setRequestOpen(true)}
              />
            }
          />
          <Route path="settings" element={<ProfileSettings />} />
          <Route
            path="notifications"
            element={
              <NotificationsPage
                messages={messages}
                calendarPosts={calendarPosts}
                contentItems={contentItems}
                documents={documents}
                lastSeenAt={lastSeenAt}
                onMarkAllRead={handleMarkNotificationsRead}
              />
            }
          />
          <Route path="*" element={<Navigate to="/app" replace />} />
        </Route>
      </Routes>

      <ContentRequestModal
        open={requestOpen}
        onClose={() => setRequestOpen(false)}
        onCreate={handleCreateRequest}
      />

      {liveToast && (
        <div
          onClick={() => {
            setLiveToast(null);
            navigate('/app/notifications');
          }}
          className="fixed top-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+4.25rem)] inset-x-4 sm:inset-x-auto sm:right-6 sm:w-88 z-50 liquid-glass-card rounded-2xl p-3.5 shadow-xl flex items-start gap-3 cursor-pointer modal-pop-in"
        >
          <div className="w-8 h-8 rounded-xl bg-[#FF184C]/10 text-[#FF184C] flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-gray-900">{liveToast.sender}</div>
            <p className="text-xs text-gray-600 line-clamp-2 mt-0.5">{liveToast.body.replace(/^\[NOTIFY:[^\]]+\]\s*/, '')}</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setLiveToast(null);
            }}
            className="text-gray-400 hover:text-gray-700 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </>
  );
}

function ClientWithSplash() {
  const { loading } = useAuth();
  return (
    <>
      <SplashScreen isAdmin={false} ready={!loading} />
      <BrowserRouter basename="/crm">
        <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
          <Routes>
            <Route path="/login" element={<LoginPage mode="client" />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/app/*" element={<ProtectedClientApp />} />
            <Route path="*" element={<Navigate to="/app" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ClientWithSplash />
    </AuthProvider>
  );
}
