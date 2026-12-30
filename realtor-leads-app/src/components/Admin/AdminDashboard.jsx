import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  CalendarDays,
  Sparkles,
  FileText,
  MessageSquare,
  LogOut,
  Plus,
  Trash2,
  Send,
  Check,
  Search,
  LayoutDashboard,
  ArrowRight,
  ArrowUpRight,
  PenTool,
  ExternalLink,
  Menu,
  X,
  MapPin,
  RefreshCw,
  Settings,
  Upload,
  Eye,
  ArrowLeft,
  Download,
  BarChart3,
  Image as ImageIcon,
  Bell,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, createCrmEventSource } from '../../lib/apiClient';
import { CRM_PLANS, PLAN_KEYS } from '../../lib/plans';
import { IosHapticBridge, triggerHaptic } from '../../lib/haptics';
import { createSwipeHandlers } from '../../lib/swipeNav';
import { playNotificationChime } from '../../lib/notificationSound';
import {
  compressCalendarThumbnail,
  parseCalendarMedia,
  serializeCalendarMedia,
} from '../../lib/calendarMedia';
import { uploadDataUrlToHostinger } from '../../lib/hostingerStorage';
import ProfileSettings from '../Settings/ProfileSettings';
import DocumentTemplateView, { getDefaultDocTemplate } from '../Crm/DocumentTemplateView';
import PullToRefresh from '../Layout/PullToRefresh';
import ReelsMetricsChart from '../Crm/ReelsMetricsChart';

const PdfCanvasViewer = lazy(() => import('../Crm/PdfCanvasViewer'));

const TABS = [
  { key: 'info', label: 'Client Info & Socials', short: 'Info', icon: Users },
  { key: 'calendar', label: 'Content Calendar', short: 'Calendar', icon: CalendarDays },
  { key: 'content', label: 'Content For You', short: 'Content', icon: Sparkles },
  { key: 'reels', label: 'Reels Metrics', short: 'Reels', icon: BarChart3 },
  { key: 'docs', label: 'Proposal, Contract & Invoice', short: 'Docs', icon: FileText },
];

export default function AdminDashboard() {
  const { realtor, logout } = useAuth();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [boards, setBoards] = useState([]);
  const [adminView, setAdminView] = useState('dashboard'); // 'dashboard' | 'clients' | 'boards' | 'inbox' | 'client'
  const [inboxClientId, setInboxClientId] = useState(null);
  const [dmRefreshKey, setDmRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [inboxBundle, setInboxBundle] = useState(null);
  const [inboxDraft, setInboxDraft] = useState('');
  const [adminMessageToast, setAdminMessageToast] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [adminMorphing, setAdminMorphing] = useState(false);
  const [adminDragPct, setAdminDragPct] = useState(null);
  const adminNavRef = useRef(null);
  const adminTrackRef = useRef(null);
  const adminPillRef = useRef(null);
  const adminDragRef = useRef(null);
  const scrollSettledTimerRef = useRef(null);
  const lastHapticIdxRef = useRef(0);
  const hasInitializedScrollRef = useRef(false);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimerRef = useRef(null);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [bundle, setBundle] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [docSubTab, setDocSubTab] = useState('PROPOSAL');
  const [toast, setToast] = useState('');
  const [viewerDoc, setViewerDoc] = useState(null);
  const [allClientDocs, setAllClientDocs] = useState([]);
  const [loadingAllDocs, setLoadingAllDocs] = useState(false);
  const [newReelMetric, setNewReelMetric] = useState({
    label: '',
    reelUrl: '',
    date: '',
    views: '',
    likes: '',
    comments: '',
    shares: '',
  });
  const [fetchingReel, setFetchingReel] = useState(false);
  const [refreshingReels, setRefreshingReels] = useState(false);
  const [editingReelId, setEditingReelId] = useState(null);
  const [editingReelValues, setEditingReelValues] = useState({ views: '', shares: '' });
  const [notifyTarget, setNotifyTarget] = useState('all'); // 'all' | 'single'
  const [notifyClientId, setNotifyClientId] = useState('');
  const [notifyTitle, setNotifyTitle] = useState('');
  const [notifyBody, setNotifyBody] = useState('');
  const [sendingNotify, setSendingNotify] = useState(false);
  const [notifySent, setNotifySent] = useState(false);
  const [notifyHistory, setNotifyHistory] = useState([]);
  const [pendingPlanChange, setPendingPlanChange] = useState(null);
  const [savingPlan, setSavingPlan] = useState(false);

  const cumulativeClientBreakdown = React.useMemo(() => {
    return clients
      .map((c) => {
        const list = Array.isArray(c.reelsMetrics) ? c.reelsMetrics : [];
        const views = list.reduce((s, e) => s + (Number(e.views) || 0), 0);
        const engagements = list.reduce(
          (s, e) => s + (Number(e.likes) || 0) + (Number(e.comments) || 0) + (Number(e.shares) || 0),
          0
        );
        return { id: c.id, name: c.full_name, views, engagements };
      })
      .filter((c) => c.views > 0 || c.engagements > 0)
      .sort((a, b) => b.views - a.views);
  }, [clients]);

  const cumulativeReelsEntries = React.useMemo(() => {
    const map = new Map();
    for (const c of clients) {
      const list = Array.isArray(c.reelsMetrics) ? c.reelsMetrics : [];
      for (const item of list) {
        const key = String(item.label || item.date || 'Reel').trim();
        const existing = map.get(key) || {
          id: key,
          label: key,
          date: item.date || '',
          views: 0,
          likes: 0,
          comments: 0,
          shares: 0,
        };
        existing.views += Number(item.views) || 0;
        existing.likes += Number(item.likes) || 0;
        existing.comments += Number(item.comments) || 0;
        existing.shares += Number(item.shares) || 0;
        if (!existing.date && item.date) existing.date = item.date;
        map.set(key, existing);
      }
    }
    return Array.from(map.values());
  }, [clients]);

  const loadAllClientDocs = useCallback(async () => {
    setLoadingAllDocs(true);
    try {
      const res = await api.admin.listClients();
      const list = res.clients || [];
      setClients(list);
      const bundles = await Promise.all(
        list.map((c) =>
          api.admin.getClient(c.id).catch(() => ({ client: c, documents: [] }))
        )
      );
      setAllClientDocs(
        bundles.map((b) => ({
          client: b.client,
          documents: b.documents || [],
        }))
      );
    } finally {
      setLoadingAllDocs(false);
    }
  }, []);

  const handleAdminDownload = async (src, filename) => {
    if (!src) return;
    try {
      const res = await fetch(src, { credentials: 'same-origin' });
      const blob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' });
      const file = new File([blob], filename, { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        window.open(src, '_blank', 'noopener,noreferrer');
      }
    }
  };

  const activeBottomIdx =
    adminView === 'clients' || selectedId
      ? 1
      : adminView === 'notify'
      ? 2
      : adminView === 'boards'
      ? 3
      : adminView === 'settings'
      ? 4
      : 0;
  const tabAnimRef = useRef({ idx: activeBottomIdx, cls: 'tab-enter' });
  if (tabAnimRef.current.idx !== activeBottomIdx) {
    tabAnimRef.current = {
      idx: activeBottomIdx,
      cls: activeBottomIdx > tabAnimRef.current.idx ? 'tab-slide-right' : 'tab-slide-left',
    };
  }
  const slideClass = tabAnimRef.current.cls;

  useEffect(() => {
    setAdminMorphing(true);
    const t = setTimeout(() => setAdminMorphing(false), 320);
    return () => clearTimeout(t);
  }, [activeBottomIdx]);

  const adminBottomViews = ['dashboard', 'clients', 'notify', 'boards', 'settings'];

  const handleAdminNavPointerDown = (e) => {
    triggerHardwareVibe();
    adminDragRef.current = { x: e.clientX, moved: false };
  };

  const handleAdminNavPointerMove = (e) => {
    if (!adminDragRef.current || !adminNavRef.current) return;
    if (Math.abs(e.clientX - adminDragRef.current.x) > 6) adminDragRef.current.moved = true;
    if (!adminDragRef.current.moved) return;
    const rect = adminNavRef.current.getBoundingClientRect();
    const innerWidth = rect.width - 12;
    const relX = Math.max(0, Math.min(innerWidth, e.clientX - rect.left - 6));
    const slotPct = ((relX / innerWidth) * 5 - 0.5) * 100;
    setAdminDragPct(Math.max(0, Math.min(400, slotPct)));
  };

  const handleAdminNavPointerUp = (e) => {
    if (!adminDragRef.current) return;
    const wasMoved = adminDragRef.current.moved;
    adminDragRef.current = null;
    if (wasMoved && adminNavRef.current) {
      const rect = adminNavRef.current.getBoundingClientRect();
      const relX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      const targetIdx = Math.min(4, Math.max(0, Math.floor((relX / rect.width) * 5)));
      setAdminDragPct(null);
      if (targetIdx !== activeBottomIdx) {
        setSelectedId(null);
        setAdminView(adminBottomViews[targetIdx]);
        if (targetIdx === 1 || targetIdx === 2 || targetIdx === 3) loadClients();
      }
    } else {
      setAdminDragPct(null);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [adminView, selectedId, activeTab]);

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

  const triggerTabVibe = () => {
    triggerHardwareVibe();
  };

  const isTrackMode = !selectedId && adminView !== 'docs';
  const activeBottomIdxRef = useRef(activeBottomIdx);
  activeBottomIdxRef.current = activeBottomIdx;

  // Sync horizontal scroll-snap track when adminView changes via nav tap or sidebar
  useEffect(() => {
    const el = adminTrackRef.current;
    if (!el || !isTrackMode || window.innerWidth >= 1024) return;
    const width = el.clientWidth;
    if (!width) return;
    const targetLeft = activeBottomIdx * width;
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
      if (adminPillRef.current) {
        adminPillRef.current.style.transition = 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)';
        adminPillRef.current.style.transform = `translate3d(${activeBottomIdx * 100}%, 0, 0) scale(1, 1)`;
        adminPillRef.current.classList.remove('liquid-glass-pill-active');
      }
      el.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  }, [activeBottomIdx, isTrackMode]);

  // Native 120fps scroll-snap listener for Admin bottom Liquid Glass pill & view sync
  useEffect(() => {
    const el = adminTrackRef.current;
    if (!el || !isTrackMode) return undefined;

    const finishScroll = () => {
      el.classList.remove('is-swiping');
      const width = el.clientWidth || 1;
      const settledIdx = Math.max(0, Math.min(4, Math.round(el.scrollLeft / width)));
      if (adminPillRef.current) {
        adminPillRef.current.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
        adminPillRef.current.style.transform = `translate3d(${settledIdx * 100}%, 0, 0) scale(1, 1)`;
        adminPillRef.current.classList.remove('liquid-glass-pill-active');
      }
      if (settledIdx !== activeBottomIdxRef.current) {
        setAdminView(adminBottomViews[settledIdx]);
        if (settledIdx === 1 || settledIdx === 2 || settledIdx === 3) loadClients();
      }
    };

    const onScroll = () => {
      if (window.innerWidth >= 1024) return;
      if (isProgrammaticScrollRef.current) return;
      const width = el.clientWidth || 1;
      const progress = Math.max(0, Math.min(4, el.scrollLeft / width));
      el.classList.add('is-swiping');

      if (adminPillRef.current) {
        adminPillRef.current.style.transition = 'none';
        adminPillRef.current.style.transform = `translate3d(${progress * 100}%, 0, 0) scale(1.06, 1.04)`;
        adminPillRef.current.classList.add('liquid-glass-pill-active');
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
  }, [isTrackMode]);

  // Editable forms
  const [clientForm, setClientForm] = useState({});
  const [newPost, setNewPost] = useState({
    day: '25',
    title: '',
    type: 'Reel',
    platform: 'Instagram',
    status: 'Scheduled',
    image: '',
    previewImage: '',
    caption: '',
  });
  const [newContent, setNewContent] = useState({
    format: 'Reel',
    title: '',
    hook: '',
    caption: '',
    duration: '0:45',
    target_date: '',
    status: 'Ready to Post',
  });
  const [docForms, setDocForms] = useState({});
  const [msgDraft, setMsgDraft] = useState('');
  const [newClientOpen, setNewClientOpen] = useState(false);
  const [newClientForm, setNewClientForm] = useState({
    full_name: '',
    email: '',
    password: '',
    phone: '',
    brokerage: 'ALIAS Estates',
    city_market: '',
  });
  const [newClientError, setNewClientError] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const loadClients = useCallback(async () => {
    const [clientsRes, boardsRes] = await Promise.all([
      api.admin.listClients(),
      api.admin.listBoards().catch(() => ({ boards: [] })),
    ]);
    setClients(clientsRes.clients || []);
    setBoards(boardsRes.boards || []);
  }, []);

  const loadClientBundle = useCallback(async (id) => {
    if (!id) return;
    const res = await api.admin.getClient(id);
    setBundle(res);
    setClientForm({
      full_name: res.client.full_name || '',
      phone: res.client.phone || '',
      contact_email: res.client.contact_email || res.client.email || '',
      brokerage: res.client.brokerage || '',
      city_market: res.client.city_market || '',
      instagram_handle: res.client.instagram_handle || '',
      facebook_url: res.client.facebook_url || '',
      website_url: res.client.website_url || '',
    });
    const docsMap = {};
    for (const d of res.documents || []) {
      docsMap[d.doc_type] = {
        title: d.title || '',
        status: d.status || 'Pending',
        amount: d.amount || '',
        due_date: d.due_date || '',
        summary: d.summary || '',
        details: d.details || {},
      };
    }
    setDocForms(docsMap);
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  useEffect(() => {
    if (selectedId) loadClientBundle(selectedId);
  }, [selectedId, loadClientBundle]);

  // Real-time SSE sync + 30s visibility-aware fallback
  useEffect(() => {
    const es = createCrmEventSource();
    es.onmessage = (ev) => {
      try {
        const evt = JSON.parse(ev.data);
        if (evt.type === 'connected') return;
        if (evt.type === 'new_message' && evt.message) {
          const isIncomingClient = evt.senderRole === 'CLIENT';
          const isIncomingAdminDm =
            evt.senderRole === 'ADMIN_DM' && evt.message.sender_name !== realtor?.full_name;
          if (isIncomingClient || isIncomingAdminDm) {
            playNotificationChime();
            setAdminMessageToast({
              clientId: evt.clientId,
              sender: evt.message.sender_name || 'Message',
              body: evt.message.body,
            });
            setTimeout(() => setAdminMessageToast(null), 6000);
          }
          setDmRefreshKey((k) => k + 1);
        }
        loadClients();
        if (selectedId && (!evt.clientId || evt.clientId === selectedId)) {
          loadClientBundle(selectedId);
        }
      } catch {}
    };
    const fallback = setInterval(() => {
      if (document.visibilityState === 'visible' && es.readyState !== EventSource.OPEN) {
        loadClients();
        if (selectedId) loadClientBundle(selectedId);
      }
    }, 300000);
    return () => {
      es.close();
      clearInterval(fallback);
    };
  }, [loadClients, loadClientBundle, selectedId]);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleCreateClient = async (e) => {
    e.preventDefault();
    setNewClientError('');
    try {
      const res = await api.admin.createClient(newClientForm);
      setNewClientOpen(false);
      setNewClientForm({
        full_name: '',
        email: '',
        password: '',
        phone: '',
        brokerage: 'ALIAS Estates',
        city_market: '',
      });
      await loadClients();
      setSelectedId(res.client.id);
      showToast('Client account created.');
    } catch (err) {
      setNewClientError(err.message);
    }
  };

  const handleSaveClientInfo = async (e) => {
    e.preventDefault();
    await api.admin.updateClient(selectedId, clientForm);
    await loadClients();
    await loadClientBundle(selectedId);
    showToast('Client details & social links saved.');
  };

  const handleAddCalendarPost = async (e) => {
    e.preventDefault();
    if (!newPost.title.trim()) return;
    await api.admin.addCalendarPost(selectedId, {
      ...newPost,
      image: serializeCalendarMedia(newPost.image, newPost.previewImage),
    });
    setNewPost({ ...newPost, title: '', caption: '', previewImage: '' });
    await loadClientBundle(selectedId);
    showToast('Calendar post added.');
  };

  const handleAddContentItem = async (e) => {
    e.preventDefault();
    if (!newContent.title.trim()) return;
    await api.admin.addContentItem(selectedId, newContent);
    setNewContent({ ...newContent, title: '', hook: '', caption: '', target_date: '' });
    await loadClientBundle(selectedId);
    showToast('Content item added.');
  };

  const handleSaveDoc = async (docType) => {
    try {
      const payload = docForms[docType] || getDefaultDocTemplate(docType, bundle?.client);
      await api.admin.saveDocument(selectedId, docType, {
        ...payload,
        title: payload.title?.trim() || payload.details?.docNumber || payload.details?.invoiceNumber || docType,
      });
      await loadClientBundle(selectedId);
      showToast(`${docType} published to Client CRM.`);
    } catch (err) {
      showToast(err.message || `Failed to save ${docType}`);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!msgDraft.trim()) return;
    await api.admin.sendMessage(selectedId, msgDraft.trim());
    setMsgDraft('');
    await loadClientBundle(selectedId);
  };

  const filteredClients = clients.filter(
    (c) =>
      c.full_name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase())
  );

  const adminInitials = (realtor?.full_name || 'AA')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const totalUnread = clients.reduce((sum, c) => sum + (c.unreadCount || 0), 0);

  const handleSendCustomNotification = async (e) => {
    e.preventDefault();
    if (!notifyBody.trim()) return;
    const targetList =
      notifyTarget === 'all'
        ? clients
        : clients.filter((c) => String(c.id) === String(notifyClientId || clients[0]?.id));
    if (targetList.length === 0) {
      showToast('No clients selected');
      return;
    }

    const title = notifyTitle.trim();
    const body = notifyBody.trim();
    const formatted = title ? `[NOTIFY:${title}]\n${body}` : body;

    setSendingNotify(true);
    try {
      const results = await Promise.allSettled(
        targetList.map((c) => api.admin.sendMessage(c.id, formatted))
      );
      const sentCount = results.filter((r) => r.status === 'fulfilled').length;
      setNotifyHistory((prev) => [
        {
          id: Date.now(),
          title: title || 'Notification from ALIAS Estates',
          body,
          targetLabel:
            notifyTarget === 'all'
              ? `All Clients (${sentCount})`
              : targetList[0]?.full_name || 'Client',
          sentAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      setNotifyTitle('');
      setNotifyBody('');
      setNotifySent(true);
      setTimeout(() => setNotifySent(false), 2600);
      showToast(`Notification sent to ${sentCount} ${sentCount === 1 ? 'client' : 'clients'}`);
    } catch (err) {
      showToast(err.message || 'Failed to send notification');
    } finally {
      setSendingNotify(false);
    }
  };

  const adminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'notify', label: 'Notify', icon: Bell },
    { id: 'docs', label: 'Client Docs', icon: FileText },
    { id: 'boards', label: 'Strategy Boards', icon: PenTool },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white/75 lg:bg-white backdrop-blur-2xl backdrop-saturate-200 border-r border-white/70 lg:border-[#E5E7EB]">
      <div className="px-5 pb-4 pt-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+0.75rem)] lg:pt-5 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/crm/assets/alias-logo.png" alt="ALIAS Estates" className="h-7 object-contain" />
          <span className="font-kyrilla text-base text-gray-800">Vantage</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden text-gray-400 hover:text-gray-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-1">
        {adminNav.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.id === 'clients'
              ? adminView === 'clients' || Boolean(selectedId)
              : !selectedId && adminView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSelectedId(null);
                setAdminView(item.id);
                setMobileOpen(false);
                if (item.id === 'boards' || item.id === 'clients' || item.id === 'inbox' || item.id === 'notify') {
                  loadClients();
                } else if (item.id === 'docs') {
                  loadAllClientDocs();
                }
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                isActive
                  ? 'bg-[#FF184C] text-white shadow-sm'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </span>
              {item.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    isActive ? 'bg-white text-[#FF184C]' : 'bg-[#FF184C] text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 space-y-3">
        <div className="flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
            {realtor?.avatar_url ? (
              <img src={realtor.avatar_url} alt={realtor.full_name} className="w-full h-full object-cover" />
            ) : (
              adminInitials
            )}
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-gray-900 truncate">
              {realtor?.full_name || 'ALIAS Admin'}
            </div>
            <div className="text-xs text-gray-500 flex items-center gap-1 truncate">
              <MapPin className="w-3 h-3 shrink-0 text-[#FF184C]" />
              {realtor?.city_market || realtor?.brokerage || 'ALIAS Estates HQ'}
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
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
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
          className={`relative w-72 max-w-[82vw] h-full z-10 overscroll-contain touch-pan-y transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {SidebarContent}
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col min-w-0 min-h-0 h-full lg:h-auto ${mobileOpen ? 'pointer-events-none select-none' : ''}`}>
        {/* Top Floating Glassmorphism Header (matches Client CRM) */}
        <header
          style={{ top: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))' }}
          className="liquid-glass-bar fixed inset-x-0 lg:sticky lg:inset-x-auto lg:mt-2 z-30 mx-3 sm:mx-6 rounded-full px-3.5 sm:px-6 py-2 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 min-w-0">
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
            <span className="text-xs font-medium uppercase tracking-wider text-gray-500 truncate">
              {bundle?.client && selectedId
                ? `Managing • ${bundle.client.full_name}`
                : 'ALIAS Estates • Admin'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setNewClientOpen(true)}
            className="bg-[#FF184C] hover:bg-[#E01442] text-white text-xs sm:text-sm font-medium px-4 py-2 rounded-full inline-flex items-center gap-1.5 shadow-xs transition cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Client
          </button>
        </header>

        <div className="h-[calc(max(0.75rem,env(safe-area-inset-top,0.75rem))+3.75rem)] lg:hidden shrink-0" />
        <PullToRefresh
          onRefresh={async () => {
            await Promise.all([
              loadClients(),
              loadBoards(),
              selectedId ? loadClientBundle(selectedId) : Promise.resolve(),
            ]);
            setDmRefreshKey((k) => k + 1);
            showToast('Refreshed');
          }}
        >
          <main
            className="flex-1 min-h-0 w-full overflow-hidden lg:overflow-visible"
          >
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            {toast}
          </div>
        )}

        {!selectedId && adminView === 'docs' ? (
          <div className="h-full overflow-y-auto overscroll-y-contain lg:h-auto lg:overflow-visible px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:py-6 lg:pb-8">
            <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
              <div className="space-y-6 max-w-4xl">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                      All Client <span className="font-playfair-accent">Documents</span>
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                      View and manage Proposal, Contract, and Invoice PDFs across all clients.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadAllClientDocs}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer self-start sm:self-auto"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingAllDocs ? 'animate-spin' : ''}`} />
                    Refresh
                  </button>
                </div>

                {loadingAllDocs && allClientDocs.length === 0 ? (
                  <div className="bg-white border border-gray-200/80 rounded-3xl p-10 text-center text-sm text-gray-500">
                    Loading client documents...
                  </div>
                ) : (
                  <div className="space-y-4">
                    {allClientDocs.map(({ client: c, documents: docs }) => (
                      <div
                        key={c.id}
                        className="bg-white border border-gray-200/80 rounded-3xl overflow-hidden shadow-[0_4px_16px_rgba(17,24,39,0.03)]"
                      >
                        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
                              {c.avatar_url ? (
                                <img src={c.avatar_url} alt={c.full_name} className="w-full h-full object-cover" />
                              ) : (
                                (c.full_name || 'C').slice(0, 2).toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-bold text-gray-900 truncate">{c.full_name}</div>
                              <div className="text-xs text-gray-500 truncate">{c.email}</div>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedId(c.id);
                              setActiveTab('docs');
                            }}
                            className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 transition cursor-pointer shrink-0"
                          >
                            Manage
                          </button>
                        </div>

                        <div className="stagger-children divide-y divide-gray-100">
                          {['PROPOSAL', 'CONTRACT', 'INVOICE'].map((docType) => {
                            const d = docs.find((item) => item.doc_type === docType);
                            const pdfSrc = d?.details?.pdfDataUrl || d?.details?.pdfUrl;
                            const fname =
                              d?.details?.pdfFileName ||
                              (d?.details?.pdfUrl ? d.details.pdfUrl.split('/').pop() : '') ||
                              `${docType.toLowerCase()}.pdf`;
                            return (
                              <div
                                key={docType}
                                className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                                      {docType}
                                    </span>
                                    {d ? (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                        Uploaded · {d.status}
                                      </span>
                                    ) : (
                                      <span className="text-[11px] text-gray-400">Not uploaded</span>
                                    )}
                                  </div>
                                  {d && (
                                    <div className="text-xs font-medium text-gray-700 truncate mt-0.5">
                                      {d.title} {fname ? `(${fname})` : ''}
                                    </div>
                                  )}
                                </div>

                                {pdfSrc ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setViewerDoc({
                                        src: pdfSrc,
                                        title: `${c.full_name} — ${d.title || docType}`,
                                        filename: fname,
                                      })
                                    }
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition cursor-pointer shrink-0"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    View
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedId(c.id);
                                      setDocSubTab(docType);
                                      setActiveTab('docs');
                                    }}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer shrink-0"
                                  >
                                    <Upload className="w-3.5 h-3.5" />
                                    Upload
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : !selectedId || !bundle?.client ? (
          <div
            ref={adminTrackRef}
            style={{ WebkitOverflowScrolling: 'touch' }}
            className="flex h-full w-full overflow-x-auto overflow-y-hidden snap-x snap-mandatory overscroll-x-contain no-scrollbar lg:block lg:overflow-visible"
          >
            {/* Tab 4: Settings */}
            <div
              className={`order-5 w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                activeBottomIdx !== 4 ? 'lg:hidden' : ''
              }`}
            >
              <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
                <ProfileSettings isAdmin />
              </div>
            </div>

            {/* Tab 2: Notify */}
            <div
              className={`order-3 w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                activeBottomIdx !== 2 ? 'lg:hidden' : ''
              }`}
            >
              <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
                <div className="space-y-6 max-w-3xl">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Notify <span className="font-playfair-accent">Clients</span>
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Send custom announcements, post alerts, or updates directly to client notification feeds.
              </p>
            </div>

            <form
              onSubmit={handleSendCustomNotification}
              className="liquid-glass-card rounded-3xl p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setNotifyTarget('all')}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                    notifyTarget === 'all'
                      ? 'bg-[#FF184C] text-white shadow-xs'
                      : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  All Clients ({clients.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setNotifyTarget('single');
                    if (!notifyClientId && clients[0]?.id) setNotifyClientId(String(clients[0].id));
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                    notifyTarget === 'single'
                      ? 'bg-[#FF184C] text-white shadow-xs'
                      : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Specific Client
                </button>
              </div>

              {notifyTarget === 'single' && (
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Select Client</label>
                  <select
                    value={notifyClientId || clients[0]?.id || ''}
                    onChange={(e) => setNotifyClientId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#FF184C]"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.full_name} {c.city_market ? `— ${c.city_market}` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                  Quick Templates
                </div>
                <div className="flex flex-wrap gap-2">
                  {[
                    {
                      title: 'New Reel Posted',
                      body: 'Your latest reel is live! Check your Content Calendar & metrics.',
                    },
                    {
                      title: 'Content Calendar Updated',
                      body: 'We added new upcoming posts to your Content Calendar for review.',
                    },
                    {
                      title: 'New Content Ready',
                      body: 'Fresh hooks and scripts are ready in your Content For You tab.',
                    },
                    {
                      title: 'Document Ready',
                      body: 'Please check your Proposal & Docs tab for a new update.',
                    },
                  ].map((tpl) => (
                    <button
                      key={tpl.title}
                      type="button"
                      onClick={() => {
                        setNotifyTitle(tpl.title);
                        setNotifyBody(tpl.body);
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-gray-100 hover:bg-[#FF184C]/10 hover:text-[#FF184C] text-gray-700 transition cursor-pointer"
                    >
                      {tpl.title}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Notification Title (optional)
                </label>
                <input
                  type="text"
                  value={notifyTitle}
                  onChange={(e) => setNotifyTitle(e.target.value)}
                  placeholder="e.g., New Reel Posted or Schedule Update"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#FF184C]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={notifyBody}
                  onChange={(e) => setNotifyBody(e.target.value)}
                  placeholder="Write the notification message clients will see..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:border-[#FF184C]"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={sendingNotify || (!notifyBody.trim() && !notifySent)}
                  className={`inline-flex items-center justify-center gap-2 min-w-[152px] px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm transition-colors cursor-pointer ${
                    notifySent
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-[#FF184C] hover:bg-[#E01442] text-white disabled:opacity-45'
                  }`}
                >
                  {notifySent ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" />
                      Sent
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      {sendingNotify ? 'Sending...' : 'Send Notification'}
                    </>
                  )}
                </button>
              </div>
            </form>

            {notifyHistory.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Sent This Session
                </h2>
                {notifyHistory.map((item) => (
                  <div
                    key={item.id}
                    className="liquid-glass-card rounded-2xl p-4 flex items-start gap-3"
                  >
                    <div className="w-8 h-8 rounded-xl bg-[#FF184C]/10 text-[#FF184C] flex items-center justify-center shrink-0">
                      <Megaphone className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-gray-900">{item.title}</span>
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                          {item.targetLabel}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 whitespace-pre-line">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
              </div>
            </div>

            {/* Tab 1: Clients */}
            <div
              className={`order-2 w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                activeBottomIdx !== 1 ? 'lg:hidden' : ''
              }`}
            >
              <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
                <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  Your <span className="font-playfair-accent">Clients</span>
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Select a client to manage their details, content calendar, documents, and inbox.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNewClientOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                New Client Account
              </button>
            </div>

            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search clients by name or email..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border border-[#E5E7EB] text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredClients.map((c) => {
                const initials = (c.full_name || 'CL')
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <div
                    key={c.id}
                    onClick={() => {
                      setSelectedId(c.id);
                      setAdminView('client');
                    }}
                    className="bg-white border border-[#E5E7EB] hover:border-[#FF184C] rounded-2xl p-5 space-y-4 cursor-pointer transition group"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0">
                          {c.avatar_url ? (
                            <img src={c.avatar_url} alt={c.full_name} className="w-full h-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-gray-900 truncate">
                            {c.full_name}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {c.city_market || c.brokerage || c.email}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            c.subscription_plan === 'Quarterly'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {c.subscription_plan === 'Quarterly' ? 'Quarterly' : 'Monthly'}
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-[#FF184C]">
                            {c.unreadCount} new
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs text-gray-500">
                      <span>
                        {c.postCount || 0} posts • {c.contentCount || 0} content
                      </span>
                      <span className="font-semibold text-[#FF184C] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                        Manage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
              </div>
            </div>

            {/* Tab 3: Boards */}
            <div
              className={`order-4 w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                activeBottomIdx !== 3 ? 'lg:hidden' : ''
              }`}
            >
              <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
                <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  Strategy <span className="font-playfair-accent">Boards</span>
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Create, save, and reopen your private Miro-style strategy boards.
                </p>
              </div>
              <a
                href="/board"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                New Strategy Board
              </a>
            </div>

            {boards.length === 0 ? (
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-10 text-center space-y-3">
                <p className="text-sm text-gray-500">
                  No saved strategy boards yet. Open the board and click <strong>Save to Admin</strong>.
                </p>
                <a
                  href="/board"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gray-900 text-white hover:bg-[#FF184C] transition"
                >
                  Open Blank Board
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {boards.map((b) => (
                  <div
                    key={b.id}
                    className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-gray-300 transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            b.is_editable !== false
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {b.is_editable !== false ? 'Editable' : 'Locked'}
                        </span>
                        <span className="text-[11px] text-gray-400">
                          {b.itemCount} items • {b.strokeCount} strokes
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-gray-900 truncate">{b.title}</h3>
                      <p className="text-xs text-gray-400">Updated {b.updated_at}</p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
                      <a
                        href={`/board?id=${b.id}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gray-900 hover:bg-[#FF184C] text-white transition"
                      >
                        {b.is_editable !== false ? 'Open & Edit' : 'View Board'}
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.admin.deleteBoard(b.id);
                          await loadClients();
                          showToast('Board deleted.');
                        }}
                        className="p-2 text-gray-400 hover:text-red-600 cursor-pointer"
                        title="Delete Board"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
              </div>
            </div>

            {/* Tab 0: Dashboard */}
            <div
              className={`order-1 w-full h-full shrink-0 snap-center snap-always overflow-y-auto overscroll-y-contain px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:h-auto lg:overflow-visible lg:py-6 lg:pb-8 ${
                activeBottomIdx !== 0 ? 'lg:hidden' : ''
              }`}
            >
              <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
                <div className="space-y-4">
            {/* Compact Header */}
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setAdminView('settings')}
                  className="w-11 h-11 rounded-full bg-[#111827] text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0 shadow-[0_4px_12px_rgba(17,24,39,0.15)] cursor-pointer"
                  title="Profile & Settings"
                >
                  {realtor?.avatar_url ? (
                    <img src={realtor.avatar_url} alt={realtor.full_name} className="w-full h-full object-cover" />
                  ) : (
                    (realtor?.full_name || 'AD')
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()
                  )}
                </button>
                <h1 className="text-[22px] sm:text-3xl font-bold tracking-tight text-gray-900 truncate">
                  Welcome back,{' '}
                  <span className="font-playfair-accent">{realtor?.full_name || 'Admin'}</span>
                </h1>
              </div>
            </div>

            {/* Beveled Pill Filter Strip */}
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#FF184C] text-white shadow-[0_6px_16px_-4px_rgba(255,24,76,0.45)] shrink-0">
                Overview
              </span>
              <button
                type="button"
                onClick={() => setAdminView('clients')}
                className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition cursor-pointer shrink-0"
              >
                Clients ({clients.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminView('docs');
                  loadAllClientDocs();
                }}
                className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition cursor-pointer shrink-0"
              >
                Client Docs
              </button>
              <button
                type="button"
                onClick={() => setAdminView('boards')}
                className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition cursor-pointer shrink-0"
              >
                Boards ({boards.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminView('settings')}
                className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition cursor-pointer shrink-0"
              >
                Settings
              </button>
            </div>

            {/* ALIAS Bento 2x2 Grid */}
            <div className="stagger-children grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {/* Featured ALIAS Crimson Card */}
              <button
                type="button"
                onClick={() => setAdminView('clients')}
                className="glass-shimmer glass-interactive text-left rounded-[24px] p-4 sm:p-5 bg-gradient-to-br from-[#FF184C] to-[#E01442] text-white border border-white/15 shadow-[0_12px_28px_-8px_rgba(255,24,76,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] flex flex-col justify-between min-h-[132px] cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex -space-x-2">
                    {clients.slice(0, 3).map((c) => (
                      <span
                        key={c.id}
                        className="w-8 h-8 rounded-full bg-white border-2 border-white shadow-sm text-[11px] font-bold flex items-center justify-center text-[#FF184C] overflow-hidden"
                      >
                        {c.avatar_url ? (
                          <img
                            src={c.avatar_url}
                            alt={c.full_name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          (c.full_name || 'CL')
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase()
                        )}
                      </span>
                    ))}
                    {clients.length === 0 && (
                      <span className="w-8 h-8 rounded-full bg-white border-2 border-white shadow-sm flex items-center justify-center">
                        <Users className="w-3.5 h-3.5 text-[#FF184C]" />
                      </span>
                    )}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-white/80 shrink-0" />
                </div>
                <div className="mt-4">
                  <div className="count-pop text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                    {clients.length}
                  </div>
                  <div className="text-xs font-medium text-white/85 mt-1">Total Clients</div>
                </div>
              </button>

              {/* Soft Beveled White Card - Scheduled */}
              <div className="glass-interactive rounded-[24px] p-4 sm:p-5 bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between min-h-[132px]">
                <div className="flex items-center justify-between text-xs font-medium text-gray-500">
                  <span>Scheduled</span>
                  <CalendarDays className="w-4 h-4 text-gray-400" />
                </div>
                <div className="mt-4">
                  <div className="flex items-center gap-2">
                    <span className="count-pop text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 leading-none">
                      {clients.reduce((sum, c) => sum + (c.postCount || 0), 0)}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-[#FF184C]">
                      posts
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">Across calendars</div>
                </div>
              </div>

              {/* Obsidian Beveled Card - Content */}
              <div className="glass-shimmer glass-interactive rounded-[24px] p-4 sm:p-5 bg-[#111827] text-white border border-white/10 shadow-[0_10px_24px_-6px_rgba(17,24,39,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] flex flex-col justify-between min-h-[132px]">
                <div className="flex items-center justify-between text-xs font-medium text-gray-300">
                  <span>Content</span>
                  <Sparkles className="w-4 h-4 text-[#FF184C] float-soft" />
                </div>
                <div className="mt-4">
                  <div className="flex items-center gap-2">
                    <span className="count-pop text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                      {clients.reduce((sum, c) => sum + (c.contentCount || 0), 0)}
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/15 text-white">
                      ready
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1">Reels &amp; scripts</div>
                </div>
              </div>

              {/* Beveled Action Tile - New Client */}
              <button
                type="button"
                onClick={() => setNewClientOpen(true)}
                className="glass-interactive rounded-[24px] p-4 sm:p-5 bg-gray-50/90 hover:bg-white border border-dashed border-gray-300 hover:border-[#FF184C]/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] flex flex-col items-center justify-center gap-2 min-h-[132px] cursor-pointer group"
              >
                <span className="w-9 h-9 rounded-full bg-white border border-gray-200/80 shadow-xs flex items-center justify-center text-gray-700 group-hover:text-[#FF184C] group-hover:border-[#FF184C]/30 transition">
                  <Plus className="w-4 h-4" />
                </span>
                <span className="text-xs font-semibold text-gray-600 group-hover:text-gray-900">
                  New Client
                </span>
              </button>
            </div>

            {/* Cumulative Reels Performance Graph (All Clients) */}
            <ReelsMetricsChart
              entries={cumulativeReelsEntries}
              clientBreakdown={cumulativeClientBreakdown}
              title="Cumulative Reels Performance"
              subtitle="Combined views, likes, comments, and shares across all clients"
            />

            {/* Client Accounts Beveled List */}
            <div className="rounded-[24px] bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-gray-900">Client Accounts</h2>
                <button
                  type="button"
                  onClick={() => setAdminView('clients')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF184C] hover:text-[#E01442] cursor-pointer"
                >
                  View all
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="stagger-children divide-y divide-gray-100">
                {clients.map((c) => {
                  const initials = (c.full_name || 'CL')
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  return (
                    <div
                      key={c.id}
                      onClick={() => setSelectedId(c.id)}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/70 active:bg-gray-100/70 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="pulse-ring w-2 h-2 rounded-full bg-[#FF184C] shrink-0" />
                        <div className="w-9 h-9 rounded-full bg-[#111827] text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0">
                          {c.avatar_url ? (
                            <img src={c.avatar_url} alt={c.full_name} className="w-full h-full object-cover" />
                          ) : (
                            initials
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-gray-900 truncate">
                            {c.full_name}
                          </div>
                          <div className="text-xs text-gray-400 truncate">
                            {c.city_market || c.brokerage || c.email}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            c.subscription_plan === 'Quarterly'
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {c.subscription_plan === 'Quarterly' ? 'Quarterly' : 'Monthly'}
                        </span>
                        <span className="hidden sm:inline text-xs text-gray-400">
                          {c.postCount || 0} posts · {c.contentCount || 0} content
                        </span>
                        {c.unreadCount > 0 && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-[#FF184C]">
                            {c.unreadCount}
                          </span>
                        )}
                        <ArrowUpRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  );
                })}
                {clients.length === 0 && (
                  <div className="px-5 py-8 text-center text-xs text-gray-400">
                    No client accounts yet.
                  </div>
                )}
              </div>
            </div>
          </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full overflow-y-auto overscroll-y-contain lg:h-auto lg:overflow-visible px-4 sm:px-8 pt-2 pb-[calc(max(0.75rem,env(safe-area-inset-bottom,0px))+5.5rem)] lg:py-6 lg:pb-8">
            <div className="max-w-6xl w-full mx-auto space-y-4 sm:space-y-6">
            {/* Organized Client Header & Navigation Card */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerHardwareVibe();
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 transition cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                  All Clients
                </button>

                {(() => {
                  const subDoc = (bundle?.documents || []).find((d) => d.doc_type === 'SUBSCRIPTION');
                  const currentPlan = subDoc?.status === 'Quarterly' ? 'Quarterly' : 'Monthly';
                  const currentTier = CRM_PLANS[subDoc?.details?.tier] ? subDoc.details.tier : 'GROWTH';
                  return (
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap ${CRM_PLANS[currentTier].badgeClass}`}>
                      {CRM_PLANS[currentTier].label} · {currentPlan}
                    </span>
                  );
                })()}
              </div>

              <div className="liquid-glass-card rounded-3xl p-4 space-y-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-[#111827] text-white text-xs font-bold flex items-center justify-center overflow-hidden shrink-0 border-2 border-white shadow-xs">
                    {bundle.client.avatar_url ? (
                      <img
                        src={bundle.client.avatar_url}
                        alt={bundle.client.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (bundle.client.full_name || 'CL')
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate leading-tight">
                      {bundle.client.full_name}
                    </h1>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {bundle.client.email} • {bundle.client.city_market || bundle.client.brokerage || 'ALIAS Estates'}
                    </p>
                  </div>
                </div>

                {/* Clean Plan Tier & Billing Cycle Controls */}
                {(() => {
                  const subDoc = (bundle?.documents || []).find((d) => d.doc_type === 'SUBSCRIPTION');
                  const currentPlan = subDoc?.status === 'Quarterly' ? 'Quarterly' : 'Monthly';
                  const currentTier = CRM_PLANS[subDoc?.details?.tier] ? subDoc.details.tier : 'GROWTH';
                  const requestPlanChange = (nextPlan, nextTier) => {
                    if (nextPlan === currentPlan && nextTier === currentTier) return;
                    triggerHardwareVibe();
                    setPendingPlanChange({
                      nextPlan,
                      nextTier,
                      currentPlan,
                      currentTier,
                      clientName: bundle.client.full_name,
                    });
                  };
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2.5 border-t border-gray-100">
                      <div className="sm:col-span-7 grid grid-cols-3 gap-1 rounded-2xl bg-gray-100/80 p-1">
                        {PLAN_KEYS.map((tierKey) => (
                          <button
                            key={tierKey}
                            type="button"
                            onClick={() => requestPlanChange(currentPlan, tierKey)}
                            className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold transition cursor-pointer text-center ${
                              currentTier === tierKey
                                ? 'bg-white text-[#FF184C] shadow-xs'
                                : 'text-gray-500 hover:text-gray-900'
                            }`}
                          >
                            {CRM_PLANS[tierKey].label}
                          </button>
                        ))}
                      </div>

                      <div className="sm:col-span-5 grid grid-cols-2 gap-1 rounded-2xl bg-gray-100/80 p-1">
                        {['Monthly', 'Quarterly'].map((plan) => (
                          <button
                            key={plan}
                            type="button"
                            onClick={() => requestPlanChange(plan, currentTier)}
                            className={`py-1.5 px-2 rounded-xl text-[11px] font-semibold transition cursor-pointer text-center ${
                              currentPlan === plan
                                ? plan === 'Quarterly'
                                  ? 'bg-indigo-600 text-white shadow-xs'
                                  : 'bg-gray-900 text-white shadow-xs'
                                : 'text-gray-500 hover:text-gray-900'
                            }`}
                          >
                            {plan}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Equal 5-Column Tab Grid with Sliding Liquid Glass Highlight */}
                <div className="pt-2.5 border-t border-gray-100">
                  <div className="relative liquid-glass-bar rounded-2xl p-1 grid grid-cols-5 gap-0.5 select-none">
                    <div
                      aria-hidden="true"
                      style={{
                        width: 'calc((100% - 0.5rem) / 5)',
                        transform: `translate3d(${Math.max(
                          0,
                          TABS.findIndex((t) => t.key === activeTab)
                        ) * 100}%, 0, 0)`,
                        transition:
                          'transform 380ms cubic-bezier(0.28, 1.48, 0.52, 1), box-shadow 220ms ease',
                      }}
                      className="liquid-glass-pill liquid-glass-pill-active pointer-events-none absolute top-1 bottom-1 left-1 rounded-xl"
                    />
                    {TABS.map((t) => {
                      const Icon = t.icon;
                      const active = activeTab === t.key;
                      return (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => {
                            triggerHardwareVibe();
                            setActiveTab(t.key);
                          }}
                          className={`relative z-10 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 py-2 px-1 rounded-xl text-[10px] sm:text-xs font-semibold transition-colors duration-200 active:scale-95 cursor-pointer ${
                            active
                              ? 'text-[#FF184C]'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{t.short}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* TAB 1: CLIENT INFO & SOCIALS */}
            {activeTab === 'info' && (
              <form
                onSubmit={handleSaveClientInfo}
                className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4 max-w-3xl"
              >
                <h2 className="text-base font-bold text-gray-900">
                  Client Professional &amp; Contact Details
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    ['full_name', 'Full Name'],
                    ['contact_email', 'Contact Email'],
                    ['phone', 'Phone'],
                    ['brokerage', 'Brokerage'],
                    ['city_market', 'Target Market'],
                    ['instagram_handle', 'Instagram Account'],
                    ['facebook_url', 'Facebook Account'],
                    ['website_url', 'Website'],
                  ].map(([key, label]) => (
                    <div key={key}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">
                        {label}
                      </label>
                      <input
                        type="text"
                        value={clientForm[key] || ''}
                        onChange={(e) => setClientForm({ ...clientForm, [key]: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                      />
                    </div>
                  ))}
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer"
                >
                  Save Client Details
                </button>
              </form>
            )}

            {/* TAB 2: CONTENT CALENDAR */}
            {activeTab === 'calendar' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddCalendarPost}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-base font-bold text-gray-900">Add Calendar Post</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="number"
                      min="1"
                      max="31"
                      required
                      placeholder="Day (1-31)"
                      value={newPost.day}
                      onChange={(e) => setNewPost({ ...newPost, day: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Post Title"
                      value={newPost.title}
                      onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                      className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <select
                      value={newPost.status}
                      onChange={(e) => setNewPost({ ...newPost, status: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    >
                      <option value="Scheduled">Scheduled</option>
                      <option value="Approved">Approved</option>
                      <option value="Posted">Posted</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Type (e.g., Reel Vlog)"
                      value={newPost.type}
                      onChange={(e) => setNewPost({ ...newPost, type: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Platform (e.g., Instagram)"
                      value={newPost.platform}
                      onChange={(e) => setNewPost({ ...newPost, platform: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Google Drive / Media Link"
                      value={newPost.image}
                      onChange={(e) => setNewPost({ ...newPost, image: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 cursor-pointer transition">
                      <ImageIcon className="w-3.5 h-3.5 text-[#FF184C]" />
                      <span>{newPost.previewImage ? 'Change Display Image' : 'Add Display Image (1 image, auto-minimized)'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const compressed = await compressCalendarThumbnail(file);
                            const storedUrl = await uploadDataUrlToHostinger(compressed, {
                              folder: 'calendar',
                              ownerId: selectedId || 'shared',
                              filename: file.name || 'display.jpg',
                            });
                            setNewPost((prev) => ({ ...prev, previewImage: storedUrl }));
                            showToast('Display image saved to Hostinger.');
                          } catch (err) {
                            showToast(err.message || 'Could not optimize image.');
                          }
                        }}
                      />
                    </label>
                    {newPost.previewImage && (
                      <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-gray-50 border border-gray-200">
                        <img
                          src={newPost.previewImage}
                          alt="Display preview"
                          className="w-8 h-8 rounded-lg object-cover"
                        />
                        <span className="text-[11px] text-gray-500">
                          ~{Math.max(1, Math.round((newPost.previewImage.length * 0.75) / 1024))} KB
                        </span>
                        <button
                          type="button"
                          onClick={() => setNewPost((prev) => ({ ...prev, previewImage: '' }))}
                          className="text-gray-400 hover:text-red-600 cursor-pointer"
                          title="Remove display image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Caption..."
                    value={newPost.caption}
                    onChange={(e) => setNewPost({ ...newPost, caption: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add to Client Calendar
                  </button>
                </form>

                <div className="bg-white border border-[#E5E7EB] rounded-2xl divide-y divide-gray-100">
                  {bundle.calendarPosts.map((p) => {
                    const media = parseCalendarMedia(p.image);
                    return (
                    <div key={p.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {media.previewImage && (
                          <img
                            src={media.previewImage}
                            alt={p.title}
                            className="w-11 h-11 rounded-xl object-cover border border-gray-200 shrink-0"
                          />
                        )}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#FF184C]">
                            Oct {p.day} • {p.platform} • {p.type}
                          </div>
                          <div className="text-sm font-bold text-gray-900 truncate">{p.title}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-gray-200 hover:border-[#FF184C] text-[11px] font-semibold text-gray-700 cursor-pointer transition">
                          <ImageIcon className="w-3 h-3 text-[#FF184C]" />
                          <span>{media.previewImage ? 'Change Img' : 'Add Img'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              if (!file) return;
                              try {
                                const compressed = await compressCalendarThumbnail(file);
                                const storedUrl = await uploadDataUrlToHostinger(compressed, {
                                  folder: 'calendar',
                                  ownerId: selectedId || 'shared',
                                  filename: file.name || 'display.jpg',
                                });
                                await api.admin.updateCalendarPost(p.id, {
                                  image: serializeCalendarMedia(media.driveUrl, storedUrl),
                                });
                                await loadClientBundle(selectedId);
                                showToast('Display image saved to Hostinger.');
                              } catch (err) {
                                showToast(err.message || 'Failed to update image.');
                              }
                            }}
                          />
                        </label>
                        {media.previewImage && (
                          <button
                            type="button"
                            onClick={async () => {
                              await api.admin.updateCalendarPost(p.id, {
                                image: serializeCalendarMedia(media.driveUrl, ''),
                              });
                              await loadClientBundle(selectedId);
                              showToast('Display image removed.');
                            }}
                            className="px-2 py-1.5 rounded-full border border-gray-200 text-[11px] text-gray-500 hover:text-red-600 cursor-pointer"
                            title="Remove display image"
                          >
                            Remove Img
                          </button>
                        )}
                        <select
                          value={p.status}
                          onChange={async (e) => {
                            await api.admin.updateCalendarPost(p.id, { status: e.target.value });
                            await loadClientBundle(selectedId);
                          }}
                          className="px-3 py-1.5 rounded-full border border-gray-200 text-xs"
                        >
                          <option value="Scheduled">Scheduled</option>
                          <option value="Approved">Approved</option>
                          <option value="Posted">Posted</option>
                          <option value="Revision Requested">Revision Requested</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.admin.deleteCalendarPost(p.id);
                            await loadClientBundle(selectedId);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: CONTENT FOR YOU */}
            {activeTab === 'content' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddContentItem}
                  className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
                >
                  <h2 className="text-base font-bold text-gray-900">
                    Add Content For Client
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={newContent.format}
                      onChange={(e) => setNewContent({ ...newContent, format: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    >
                      <option value="Reel">Reel</option>
                      <option value="Carousel">Carousel</option>
                      <option value="Story">Story</option>
                      <option value="Script">Script</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Content Topic / Title"
                      value={newContent.title}
                      onChange={(e) => setNewContent({ ...newContent, title: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                    <input
                      type="date"
                      value={newContent.target_date}
                      onChange={(e) =>
                        setNewContent({ ...newContent, target_date: e.target.value })
                      }
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Hook..."
                    value={newContent.hook}
                    onChange={(e) => setNewContent({ ...newContent, hook: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                  <textarea
                    rows={2}
                    placeholder="Caption / Script..."
                    value={newContent.caption}
                    onChange={(e) => setNewContent({ ...newContent, caption: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Publish to Content For You
                  </button>
                </form>

                <div className="bg-white border border-[#E5E7EB] rounded-2xl divide-y divide-gray-100">
                  {bundle.contentItems.map((item) => (
                    <div key={item.id} className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-[#FF184C]">
                          {item.format} {item.target_date ? `• ${item.target_date}` : ''}
                        </div>
                        <div className="text-sm font-bold text-gray-900">{item.title}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          value={item.status}
                          onChange={async (e) => {
                            await api.admin.updateContentItem(item.id, { status: e.target.value });
                            await loadClientBundle(selectedId);
                          }}
                          className="px-3 py-1.5 rounded-full border border-gray-200 text-xs"
                        >
                          <option value="Ready to Post">Ready to Post</option>
                          <option value="Needs Approval">Needs Approval</option>
                          <option value="Approved">Approved</option>
                          <option value="Requested">Requested</option>
                          <option value="Revision Requested">Revision Requested</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.admin.deleteContentItem(item.id);
                            await loadClientBundle(selectedId);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3B: REELS METRICS */}
            {activeTab === 'reels' && (() => {
              const reelsDoc = (bundle?.documents || []).find((d) => d.doc_type === 'REELS_METRICS');
              const entries = Array.isArray(reelsDoc?.details?.entries) ? reelsDoc.details.entries : [];

              const saveEntries = async (nextEntries, toastText) => {
                await api.admin.saveDocument(selectedId, 'REELS_METRICS', {
                  title: 'Reels Metrics',
                  status: 'Active',
                  amount: '',
                  due_date: '',
                  summary: 'Posted reels performance metrics',
                  details: { entries: nextEntries },
                });
                await Promise.all([loadClientBundle(selectedId), loadClients()]);
                if (toastText) showToast(toastText);
              };

              return (
                <div className="space-y-6 max-w-4xl">
                  <ReelsMetricsChart
                    entries={entries}
                    title={`${bundle.client?.full_name || 'Client'} — Reels Performance`}
                    subtitle="Displayed live on the client's dashboard and aggregated into your cumulative admin graph"
                  />

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!newReelMetric.label.trim()) return;
                      try {
                        const nextEntry = {
                          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                          label: newReelMetric.label.trim(),
                          reelUrl: newReelMetric.reelUrl.trim(),
                          date: newReelMetric.date.trim(),
                          views: Number(newReelMetric.views) || 0,
                          likes: Number(newReelMetric.likes) || 0,
                          comments: Number(newReelMetric.comments) || 0,
                          shares: Number(newReelMetric.shares) || 0,
                          lastSyncedAt: newReelMetric.reelUrl.trim() ? new Date().toISOString() : '',
                        };
                        await saveEntries([...entries, nextEntry], 'Reel metrics added.');
                        setNewReelMetric({
                          label: '',
                          reelUrl: '',
                          date: '',
                          views: '',
                          likes: '',
                          comments: '',
                          shares: '',
                        });
                      } catch (err) {
                        showToast(err.message || 'Failed to save reel metrics.');
                      }
                    }}
                    className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-gray-900">Add Posted Reel Metrics</h3>
                      <span className="text-[11px] text-gray-400">
                        Likes &amp; Comments auto-refresh every 4h for linked Reels
                      </span>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-gray-500">
                        Instagram Reel Link (Optional — auto-fills Likes &amp; Comments)
                      </label>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="url"
                          placeholder="https://www.instagram.com/reel/..."
                          value={newReelMetric.reelUrl}
                          onChange={(e) =>
                            setNewReelMetric({ ...newReelMetric, reelUrl: e.target.value })
                          }
                          className="flex-1 px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                        <button
                          type="button"
                          disabled={!newReelMetric.reelUrl.trim() || fetchingReel}
                          onClick={async () => {
                            setFetchingReel(true);
                            try {
                              const res = await api.admin.fetchReelStats(newReelMetric.reelUrl);
                              setNewReelMetric((prev) => ({
                                ...prev,
                                likes: String(res.likes ?? prev.likes),
                                comments: String(res.comments ?? prev.comments),
                              }));
                              showToast(
                                `Fetched ${res.likes} likes & ${res.comments} comments. Enter Views & Shares manually.`
                              );
                            } catch (err) {
                              showToast(err.message || 'Could not fetch likes/comments from Reel.');
                            } finally {
                              setFetchingReel(false);
                            }
                          }}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white transition cursor-pointer shrink-0"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${fetchingReel ? 'animate-spin' : ''}`} />
                          {fetchingReel ? 'Fetching...' : 'Fetch Likes & Comments'}
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Reel / Period Label</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Reel 1 / Oct W1"
                          value={newReelMetric.label}
                          onChange={(e) => setNewReelMetric({ ...newReelMetric, label: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Date</label>
                        <input
                          type="date"
                          value={newReelMetric.date}
                          onChange={(e) => setNewReelMetric({ ...newReelMetric, date: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm text-gray-800 bg-white"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Views (Manual)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={newReelMetric.views}
                          onChange={(e) => setNewReelMetric({ ...newReelMetric, views: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Likes (Auto / Edit)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={newReelMetric.likes}
                          onChange={(e) => setNewReelMetric({ ...newReelMetric, likes: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Comments (Auto / Edit)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={newReelMetric.comments}
                          onChange={(e) =>
                            setNewReelMetric({ ...newReelMetric, comments: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[11px] font-semibold text-gray-500">Shares (Manual)</label>
                        <input
                          type="number"
                          min="0"
                          placeholder="0"
                          value={newReelMetric.shares}
                          onChange={(e) =>
                            setNewReelMetric({ ...newReelMetric, shares: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Reel Metrics
                    </button>
                  </form>

                  {entries.length > 0 && (
                    <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
                      <div className="px-4 py-3 border-b border-gray-100 flex flex-wrap items-center justify-between gap-2 bg-[#FAFAFB]">
                        <span className="text-xs font-bold text-gray-700">
                          Saved Reel Entries ({entries.length})
                        </span>
                        {entries.some((e) => e.reelUrl) && (
                          <button
                            type="button"
                            disabled={refreshingReels}
                            onClick={async () => {
                              setRefreshingReels(true);
                              try {
                                const res = await api.admin.refreshClientReels(selectedId);
                                await Promise.all([loadClientBundle(selectedId), loadClients()]);
                                showToast(
                                  res.updatedCount > 0
                                    ? `Refreshed Likes & Comments for ${res.updatedCount} reel(s).`
                                    : 'No linked reels returned updated metadata.'
                                );
                              } catch (err) {
                                showToast(err.message || 'Refresh failed.');
                              } finally {
                                setRefreshingReels(false);
                              }
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                          >
                            <RefreshCw className={`w-3 h-3 ${refreshingReels ? 'animate-spin' : ''}`} />
                            Refresh Likes &amp; Comments Now
                          </button>
                        )}
                      </div>
                      <div className="stagger-children divide-y divide-gray-100">
                        {entries.map((item) => {
                          const isEditing = editingReelId === item.id;
                          return (
                            <div key={item.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-sm font-bold text-gray-900">{item.label}</span>
                                  {item.date && (
                                    <span className="text-xs text-gray-400">• {item.date}</span>
                                  )}
                                  {item.reelUrl && (
                                    <a
                                      href={item.reelUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF184C] hover:underline"
                                    >
                                      Open Reel
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                                {isEditing ? (
                                  <div className="mt-2 flex flex-wrap items-center gap-2">
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="Views"
                                      value={editingReelValues.views}
                                      onChange={(e) =>
                                        setEditingReelValues({ ...editingReelValues, views: e.target.value })
                                      }
                                      className="w-28 px-2.5 py-1 rounded-lg border border-gray-200 text-xs"
                                    />
                                    <input
                                      type="number"
                                      min="0"
                                      placeholder="Shares"
                                      value={editingReelValues.shares}
                                      onChange={(e) =>
                                        setEditingReelValues({ ...editingReelValues, shares: e.target.value })
                                      }
                                      className="w-28 px-2.5 py-1 rounded-lg border border-gray-200 text-xs"
                                    />
                                    <button
                                      type="button"
                                      onClick={async () => {
                                        const next = entries.map((e) =>
                                          e.id === item.id
                                            ? {
                                                ...e,
                                                views: Number(editingReelValues.views) || 0,
                                                shares: Number(editingReelValues.shares) || 0,
                                              }
                                            : e
                                        );
                                        await saveEntries(next, 'Views & Shares updated.');
                                        setEditingReelId(null);
                                      }}
                                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-gray-900 text-white cursor-pointer"
                                    >
                                      Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingReelId(null)}
                                      className="px-2.5 py-1 rounded-lg text-xs text-gray-500 hover:bg-gray-100 cursor-pointer"
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <div className="text-xs text-gray-500 mt-0.5 tabular-nums">
                                    {item.views} views · {item.likes} likes · {item.comments} comments · {item.shares} shares
                                  </div>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {!isEditing && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingReelId(item.id);
                                      setEditingReelValues({
                                        views: String(item.views ?? 0),
                                        shares: String(item.shares ?? 0),
                                      });
                                    }}
                                    className="px-3 py-1.5 rounded-full border border-gray-200 text-[11px] font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                                  >
                                    Update Views/Shares
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await saveEntries(
                                        entries.filter((e) => e.id !== item.id),
                                        'Metric entry deleted.'
                                      );
                                    } catch (err) {
                                      showToast(err.message || 'Failed to delete entry.');
                                    }
                                  }}
                                  className="p-2 rounded-full text-gray-400 hover:text-red-600 hover:bg-red-50 transition cursor-pointer"
                                  aria-label="Delete metric entry"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* TAB 4: PROPOSAL, CONTRACT & INVOICE */}
            {activeTab === 'docs' && (() => {
              const publishedDoc = (bundle?.documents || []).find((d) => d.doc_type === docSubTab);
              const pdfSrc = publishedDoc?.details?.pdfDataUrl || publishedDoc?.details?.pdfUrl;
              const docFileName =
                publishedDoc?.details?.pdfFileName ||
                (publishedDoc?.details?.pdfUrl ? publishedDoc.details.pdfUrl.split('/').pop() : '') ||
                (pdfSrc ? `${publishedDoc?.title || docSubTab}.pdf` : '');

              return (
                <div className="space-y-4 max-w-2xl">
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-[#E5E7EB] rounded-2xl p-4">
                    <div className="inline-flex rounded-full bg-gray-100 p-1">
                      {['PROPOSAL', 'CONTRACT', 'INVOICE'].map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setDocSubTab(t)}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                            docSubTab === t
                              ? 'bg-[#FF184C] text-white shadow-xs'
                              : 'text-gray-600 hover:text-gray-900'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>

                    {publishedDoc && (
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          Uploaded
                        </span>
                        {docSubTab !== 'CONTRACT' && (
                          <select
                            value={publishedDoc.status || 'Pending'}
                            onChange={async (e) => {
                              const nextStatus = e.target.value;
                              try {
                                await api.admin.saveDocument(selectedId, docSubTab, {
                                  title: publishedDoc.title,
                                  status: nextStatus,
                                  amount: publishedDoc.amount || '',
                                  due_date: publishedDoc.due_date || '',
                                  summary: publishedDoc.summary || '',
                                  details: publishedDoc.details || {},
                                });
                                await loadClientBundle(selectedId);
                                showToast(`${docSubTab} status updated to ${nextStatus}.`);
                              } catch (err) {
                                showToast(err.message || `Failed to update ${docSubTab} status`);
                              }
                            }}
                            className="px-3 py-2 rounded-full border border-gray-200 text-xs font-semibold text-gray-800 bg-white focus:outline-none focus:border-[#FF184C]"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Approved">Approved</option>
                            <option value="Unpaid">Unpaid</option>
                            <option value="Paid">Paid</option>
                          </select>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-white border border-[#E5E7EB] rounded-3xl p-6 sm:p-8 text-center space-y-5">
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto ${
                        publishedDoc
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                          : 'bg-rose-50 border-rose-100 text-[#FF184C]'
                      }`}
                    >
                      {publishedDoc ? <Check className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-gray-900">
                        {publishedDoc ? publishedDoc.title || docSubTab : `No ${docSubTab.toLowerCase()} uploaded yet`}
                      </h3>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {publishedDoc
                          ? `Uploaded to ${bundle.client?.full_name || 'client'}'s dashboard${docFileName ? ` (${docFileName})` : ''}. Delete the current document first to upload a new one.`
                          : `Upload a PDF file to save it directly to ${bundle.client?.full_name || 'the client'}'s ${docSubTab.toLowerCase()} tab.`}
                      </p>
                    </div>

                    {publishedDoc ? (
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        {pdfSrc && (
                          <button
                            type="button"
                            onClick={() =>
                              setViewerDoc({
                                src: pdfSrc,
                                title: `${bundle.client?.full_name || 'Client'} — ${publishedDoc.title || docSubTab}`,
                                filename: docFileName || `${docSubTab.toLowerCase()}.pdf`,
                              })
                            }
                            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-gray-900 hover:bg-gray-800 text-white shadow-xs transition cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                            View PDF
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await api.admin.deleteDocument(selectedId, docSubTab);
                            await loadClientBundle(selectedId);
                            showToast(`${docSubTab} deleted. You can now upload a new PDF.`);
                          }}
                          className="inline-flex items-center gap-2 px-5 py-3 rounded-full text-xs sm:text-sm font-semibold border border-red-200 text-red-600 hover:bg-red-50 transition cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                          Delete
                        </button>
                      </div>
                    ) : (
                      <label className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white shadow-xs transition cursor-pointer">
                        <Upload className="w-4 h-4" />
                        Upload PDF
                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = '';
                            if (!file) return;
                            const cleanTitle = file.name.replace(/\.pdf$/i, '');
                            const defaultStatus = docSubTab === 'INVOICE' ? 'Unpaid' : 'Pending';
                            try {
                              let uploadedUrl = '';
                              try {
                                const fd = new FormData();
                                fd.append('file', file);
                                fd.append('clientId', String(selectedId || 'general'));
                                fd.append('docType', String(docSubTab || 'doc'));
                                const upRes = await fetch('https://aliasestates.site/crm-upload-doc.php', {
                                  method: 'POST',
                                  body: fd,
                                });
                                if (upRes.ok) {
                                  const upData = await upRes.json();
                                  if (upData?.ok && upData?.url) uploadedUrl = upData.url;
                                }
                              } catch {
                                // Fallback to base64 if PHP host is unreachable (e.g. localhost)
                              }

                              if (uploadedUrl) {
                                await api.admin.saveDocument(selectedId, docSubTab, {
                                  title: cleanTitle,
                                  status: defaultStatus,
                                  amount: '',
                                  due_date: '',
                                  summary: `${docSubTab} PDF document`,
                                  details: {
                                    pdfUrl: uploadedUrl,
                                    pdfFileName: file.name,
                                  },
                                });
                                await loadClientBundle(selectedId);
                                showToast(`${file.name} uploaded to Hostinger & synced.`);
                                return;
                              }

                              const dataUrl = await new Promise((resolve, reject) => {
                                const reader = new FileReader();
                                reader.onload = () => resolve(reader.result);
                                reader.onerror = () => reject(new Error('Failed to read PDF'));
                                reader.readAsDataURL(file);
                              });
                              await api.admin.saveDocument(selectedId, docSubTab, {
                                title: cleanTitle,
                                status: defaultStatus,
                                amount: '',
                                due_date: '',
                                summary: `${docSubTab} PDF document`,
                                details: {
                                  pdfDataUrl: dataUrl,
                                  pdfFileName: file.name,
                                },
                              });
                              await loadClientBundle(selectedId);
                              showToast(`${file.name} uploaded to client's dashboard.`);
                            } catch (err) {
                              showToast(err.message || `Failed to upload ${file.name}`);
                            }
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              );
            })()}
            </div>
          </div>
        )}
        </main>
        </PullToRefresh>

        {/* Mobile Floating Liquid Glassmorphism Bottom Navigation Bar */}
        <nav
          ref={adminNavRef}
          onPointerDown={handleAdminNavPointerDown}
          onPointerMove={handleAdminNavPointerMove}
          onPointerUp={handleAdminNavPointerUp}
          onPointerCancel={handleAdminNavPointerUp}
          className="mobile-bottom-nav liquid-glass-bar lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-2 z-30 mx-auto max-w-lg rounded-full px-1.5 py-1.5 grid grid-cols-5 gap-0.5 touch-none select-none"
        >
          <div
            ref={adminPillRef}
            aria-hidden="true"
            style={{
              width: 'calc((100% - 0.75rem) / 5)',
              transform: `translate3d(${adminDragPct !== null ? adminDragPct : activeBottomIdx * 100}%, 0, 0) scale(${
                adminDragPct !== null ? '1.08, 1.05' : '1, 1'
              })`,
              transition:
                adminDragPct !== null
                  ? 'transform 40ms linear'
                  : 'transform 320ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`liquid-glass-pill pointer-events-none absolute top-1.5 bottom-1.5 left-1.5 rounded-full will-change-transform ${
              adminDragPct !== null ? 'liquid-glass-pill-active' : ''
            }`}
          />
          <button
            type="button"
            onPointerDown={triggerHardwareVibe}
            onClick={(e) => {
              triggerTabVibe(e);
              setSelectedId(null);
              setAdminView('dashboard');
            }}
            className={`relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 cursor-pointer ${
              activeBottomIdx === 0
                ? 'text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4 mb-0.5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onPointerDown={triggerHardwareVibe}
            onClick={(e) => {
              triggerTabVibe(e);
              setSelectedId(null);
              setAdminView('clients');
              loadClients();
            }}
            className={`relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 cursor-pointer ${
              activeBottomIdx === 1
                ? 'text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4 h-4 mb-0.5" />
            <span>Clients</span>
          </button>

          <button
            type="button"
            onPointerDown={triggerHardwareVibe}
            onClick={(e) => {
              triggerTabVibe(e);
              setSelectedId(null);
              setAdminView('notify');
              loadClients();
            }}
            className={`relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 cursor-pointer ${
              activeBottomIdx === 2
                ? 'text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Bell className="w-4 h-4 mb-0.5" />
            <span>Notify</span>
          </button>

          <button
            type="button"
            onPointerDown={triggerHardwareVibe}
            onClick={(e) => {
              triggerTabVibe(e);
              setSelectedId(null);
              setAdminView('boards');
              loadClients();
            }}
            className={`relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 cursor-pointer ${
              activeBottomIdx === 3
                ? 'text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <PenTool className="w-4 h-4 mb-0.5" />
            <span>Boards</span>
          </button>

          <button
            type="button"
            onPointerDown={triggerHardwareVibe}
            onClick={(e) => {
              triggerTabVibe(e);
              setSelectedId(null);
              setAdminView('settings');
            }}
            className={`relative z-10 flex flex-col items-center justify-center py-1.5 rounded-full text-[10px] font-medium transition-colors duration-200 active:scale-95 cursor-pointer ${
              activeBottomIdx === 4
                ? 'text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Settings className="w-4 h-4 mb-0.5" />
            <span>Settings</span>
          </button>
        </nav>
      </div>

      {newClientOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Create Client Account</h2>
              <button
                type="button"
                onClick={() => setNewClientOpen(false)}
                className="text-xs font-medium text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                Close
              </button>
            </div>
            {newClientError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs text-red-700">
                {newClientError}
              </div>
            )}
            <form onSubmit={handleCreateClient} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Client Full Name"
                value={newClientForm.full_name}
                onChange={(e) => setNewClientForm({ ...newClientForm, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Client Email ID"
                value={newClientForm.email}
                onChange={(e) => setNewClientForm({ ...newClientForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Initial Password (min 8 chars)"
                value={newClientForm.password}
                onChange={(e) => setNewClientForm({ ...newClientForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Phone"
                  value={newClientForm.phone}
                  onChange={(e) => setNewClientForm({ ...newClientForm, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
                <input
                  type="text"
                  placeholder="Market (e.g. Austin, TX)"
                  value={newClientForm.city_market}
                  onChange={(e) =>
                    setNewClientForm({ ...newClientForm, city_market: e.target.value })
                  }
                  className="px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-xs font-semibold text-gray-600">Subscription Model</span>
                <div className="inline-flex rounded-full bg-gray-100 p-1">
                  {['Monthly', 'Quarterly'].map((plan) => (
                    <button
                      key={plan}
                      type="button"
                      onClick={() => setNewClientForm({ ...newClientForm, subscription_plan: plan })}
                      className={`px-3.5 py-1 rounded-full text-xs font-semibold transition cursor-pointer ${
                        (newClientForm.subscription_plan || 'Monthly') === plan
                          ? 'bg-gray-900 text-white'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      {plan}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer"
              >
                Create Client CRM
              </button>
            </form>
          </div>
        </div>
      )}
      {viewerDoc && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-[#F5F5F7]">
          <div className="pt-[env(safe-area-inset-top)] bg-white border-b border-gray-200 shadow-xs shrink-0">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <button
                type="button"
                onClick={() => setViewerDoc(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <div className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                {viewerDoc.title}
              </div>
              <button
                type="button"
                onClick={() => handleAdminDownload(viewerDoc.src, viewerDoc.filename)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white transition shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </button>
            </div>
          </div>
          <Suspense fallback={<div className="flex-1 flex items-center justify-center text-sm text-neutral-400">Loading PDF viewer...</div>}>
            <PdfCanvasViewer src={viewerDoc.src} />
          </Suspense>
        </div>
      )}

      {pendingPlanChange && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => !savingPlan && setPendingPlanChange(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="modal-pop-in w-full max-w-sm rounded-3xl bg-white border border-gray-200/80 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-gray-900">Confirm Plan Change</h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  Switch <span className="font-semibold text-gray-800">{pendingPlanChange.clientName}</span> from{' '}
                  <span className="font-semibold text-gray-800">
                    {CRM_PLANS[pendingPlanChange.currentTier].label} ({pendingPlanChange.currentPlan})
                  </span>{' '}
                  to{' '}
                  <span className="font-semibold text-[#FF184C]">
                    {CRM_PLANS[pendingPlanChange.nextTier].label} ({pendingPlanChange.nextPlan})
                  </span>
                  ?
                </p>
              </div>
              <button
                type="button"
                disabled={savingPlan}
                onClick={() => setPendingPlanChange(null)}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={savingPlan}
                onClick={() => setPendingPlanChange(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingPlan}
                onClick={async () => {
                  setSavingPlan(true);
                  try {
                    await api.admin.saveDocument(selectedId, 'SUBSCRIPTION', {
                      title: 'Subscription Plan',
                      status: pendingPlanChange.nextPlan,
                      amount: '',
                      due_date: '',
                      summary: `${CRM_PLANS[pendingPlanChange.nextTier].label} • ${pendingPlanChange.nextPlan}`,
                      details: { tier: pendingPlanChange.nextTier },
                    });
                    await Promise.all([loadClientBundle(selectedId), loadClients()]);
                    showToast(
                      `Plan updated to ${CRM_PLANS[pendingPlanChange.nextTier].label} (${pendingPlanChange.nextPlan}).`
                    );
                    setPendingPlanChange(null);
                  } catch (err) {
                    showToast(err.message || 'Could not update plan.');
                  } finally {
                    setSavingPlan(false);
                  }
                }}
                className="inline-flex items-center justify-center min-w-[132px] px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] disabled:opacity-45 transition-colors cursor-pointer"
              >
                {savingPlan ? 'Updating...' : 'Confirm Change'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
