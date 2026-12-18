import React, { useCallback, useEffect, useState } from 'react';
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
  PenTool,
  ExternalLink,
  Menu,
  X,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/apiClient';
import { playNotificationChime } from '../../lib/notificationSound';

const TABS = [
  { key: 'info', label: 'Client Info & Socials', icon: Users },
  { key: 'calendar', label: 'Content Calendar', icon: CalendarDays },
  { key: 'content', label: 'Content For You', icon: Sparkles },
  { key: 'docs', label: 'Proposal, Contract & Invoice', icon: FileText },
  { key: 'inbox', label: 'Message Inbox', icon: MessageSquare },
];

export default function AdminDashboard() {
  const { realtor, logout } = useAuth();
  const navigate = useNavigate();

  const [clients, setClients] = useState([]);
  const [boards, setBoards] = useState([]);
  const [adminView, setAdminView] = useState('dashboard'); // 'dashboard' | 'clients' | 'boards' | 'inbox' | 'client'
  const [inboxClientId, setInboxClientId] = useState(null);
  const [inboxBundle, setInboxBundle] = useState(null);
  const [inboxDraft, setInboxDraft] = useState('');
  const [adminMessageToast, setAdminMessageToast] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [bundle, setBundle] = useState(null);
  const [activeTab, setActiveTab] = useState('info');
  const [toast, setToast] = useState('');

  // Editable forms
  const [clientForm, setClientForm] = useState({});
  const [newPost, setNewPost] = useState({
    day: '25',
    title: '',
    type: 'Reel',
    platform: 'Instagram',
    status: 'Scheduled',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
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

  // Real-time SSE sync + 10s fallback so Admin portal updates automatically without refresh
  useEffect(() => {
    const es = new EventSource('/api/crm/stream', { withCredentials: true });
    es.onmessage = (ev) => {
      try {
        const evt = JSON.parse(ev.data);
        if (evt.type === 'connected') return;
        if (evt.type === 'new_message' && evt.senderRole === 'CLIENT' && evt.message) {
          playNotificationChime();
          setAdminMessageToast({
            clientId: evt.clientId,
            sender: evt.message.sender_name || 'Client',
            body: evt.message.body,
          });
          setTimeout(() => setAdminMessageToast(null), 6000);
        }
        loadClients();
        if (selectedId && (!evt.clientId || evt.clientId === selectedId)) {
          loadClientBundle(selectedId);
        }
        if (adminView === 'inbox' && inboxClientId && (!evt.clientId || evt.clientId === inboxClientId)) {
          api.admin.getClient(inboxClientId).then(setInboxBundle).catch(() => {});
        }
      } catch {}
    };
    const fallback = setInterval(() => {
      loadClients();
      if (selectedId) loadClientBundle(selectedId);
    }, 10000);
    return () => {
      es.close();
      clearInterval(fallback);
    };
  }, [loadClients, loadClientBundle, selectedId, adminView, inboxClientId]);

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
    await api.admin.addCalendarPost(selectedId, newPost);
    setNewPost({ ...newPost, title: '', caption: '' });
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
    await api.admin.saveDocument(selectedId, docType, docForms[docType]);
    await loadClientBundle(selectedId);
    showToast(`${docType} updated.`);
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

  const adminNav = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clients', label: 'Clients', icon: Users },
    { id: 'boards', label: 'Strategy Boards', icon: PenTool },
    { id: 'inbox', label: 'Inbox', icon: MessageSquare, badge: totalUnread },
  ];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E5E7EB]">
      <div className="px-6 pb-5 pt-[calc(var(--safe-top)+0.5rem)] lg:pt-5 border-b border-gray-100 flex items-center justify-between">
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

      <nav className="flex-1 px-3 py-5 space-y-1">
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
                if (item.id === 'boards' || item.id === 'clients' || item.id === 'inbox') {
                  loadClients();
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
          <div className="w-9 h-9 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
            {adminInitials}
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
    <div className="min-h-screen bg-[#FAFAFA] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-72 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Floating Glassmorphism Header (matches Client CRM) */}
        <header
          style={{ top: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))' }}
          className="sticky mt-2 z-30 mx-3 sm:mx-6 rounded-full bg-white/75 backdrop-blur-xl border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.08)] px-3.5 sm:px-6 py-2 flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-full border border-gray-200/80 bg-white/60 text-gray-700 hover:bg-white cursor-pointer"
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

        <main className="flex-1 px-4 sm:px-8 py-6 pb-28 lg:pb-8 max-w-6xl w-full mx-auto space-y-6">
        {toast && (
          <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-lg flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            {toast}
          </div>
        )}

        {!selectedId && adminView === 'inbox' ? (
          <div className="space-y-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                Admin <span className="font-playfair-accent">Inbox</span>
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Direct 2-way messaging across all your private client CRM accounts.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Client Threads List */}
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-3 space-y-1.5 max-h-[540px] overflow-y-auto">
                {clients.map((c) => {
                  const active = (inboxClientId || clients[0]?.id) === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={async () => {
                        setInboxClientId(c.id);
                        const res = await api.admin.getClient(c.id);
                        setInboxBundle(res);
                        loadClients();
                      }}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#FF184C] text-white border-[#FF184C]'
                          : 'bg-white border-gray-100 hover:border-gray-300 text-gray-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{c.full_name}</div>
                        <div
                          className={`text-xs truncate ${
                            active ? 'text-white/80' : 'text-gray-500'
                          }`}
                        >
                          {c.city_market || c.email}
                        </div>
                      </div>
                      {c.unreadCount > 0 && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            active ? 'bg-white text-[#FF184C]' : 'bg-[#FF184C] text-white'
                          }`}
                        >
                          {c.unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Active Conversation */}
              <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden flex flex-col h-[540px]">
                {(() => {
                  const targetId = inboxClientId || clients[0]?.id;
                  const targetClient = clients.find((c) => c.id === targetId);
                  const activeMsgs =
                    inboxBundle?.client?.id === targetId ? inboxBundle.messages || [] : null;

                  if (targetId && activeMsgs === null) {
                    api.admin.getClient(targetId).then((res) => {
                      setInboxClientId(targetId);
                      setInboxBundle(res);
                    });
                  }

                  return (
                    <>
                      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                        <div>
                          <div className="text-sm font-bold text-gray-900">
                            {targetClient?.full_name || 'Select a client'}
                          </div>
                          <div className="text-xs text-gray-500">
                            {targetClient?.email || ''}
                          </div>
                        </div>
                      </div>

                      <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#FAFAFA]">
                        {(activeMsgs || []).map((msg) => {
                          const isAdmin = msg.sender_role === 'ADMIN';
                          return (
                            <div
                              key={msg.id}
                              className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                            >
                              <div className="text-[11px] font-medium text-gray-400 mb-1 px-1">
                                {isAdmin ? 'ALIAS Admin' : targetClient?.full_name}
                              </div>
                              <div
                                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                                  isAdmin
                                    ? 'bg-[#FF184C] text-white rounded-br-sm'
                                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                                }`}
                              >
                                {msg.body}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!targetId || !inboxDraft.trim()) return;
                          await api.admin.sendMessage(targetId, inboxDraft.trim());
                          setInboxDraft('');
                          const res = await api.admin.getClient(targetId);
                          setInboxBundle(res);
                        }}
                        className="p-4 bg-white border-t border-gray-100 flex items-center gap-3"
                      >
                        <input
                          type="text"
                          value={inboxDraft}
                          onChange={(e) => setInboxDraft(e.target.value)}
                          placeholder={`Reply to ${targetClient?.full_name || 'client'}...`}
                          className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Send
                        </button>
                      </form>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        ) : !selectedId && adminView === 'clients' ? (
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
                        <div className="w-10 h-10 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {initials}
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
                      {c.unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-50 text-[#FF184C] shrink-0">
                          {c.unreadCount} new
                        </span>
                      )}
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
        ) : !selectedId && adminView === 'boards' ? (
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
        ) : !selectedId || !bundle?.client ? (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  Welcome back,{' '}
                  <span className="font-playfair-accent">{realtor?.full_name || 'Admin'}</span>
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  ALIAS Estates CRM Admin overview — select a client to manage their calendar,
                  content, documents, and inbox.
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

            {/* Admin KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
                  <span>Active Clients</span>
                  <Users className="w-4 h-4 text-[#FF184C]" />
                </div>
                <div className="mt-3 text-3xl font-bold text-gray-900">
                  <span className="font-playfair-accent">{clients.length}</span>
                </div>
                <p className="mt-1 text-xs text-gray-400">Private client CRM accounts</p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
                  <span>Scheduled Posts</span>
                  <CalendarDays className="w-4 h-4 text-[#FF184C]" />
                </div>
                <div className="mt-3 text-3xl font-bold text-gray-900">
                  <span className="font-playfair-accent">
                    {clients.reduce((sum, c) => sum + (c.postCount || 0), 0)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">Across all client calendars</p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
                  <span>Content For Clients</span>
                  <Sparkles className="w-4 h-4 text-[#FF184C]" />
                </div>
                <div className="mt-3 text-3xl font-bold text-gray-900">
                  <span className="font-playfair-accent">
                    {clients.reduce((sum, c) => sum + (c.contentCount || 0), 0)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">Reels, carousels, stories &amp; scripts</p>
              </div>

              <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
                <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
                  <span>Unread Messages</span>
                  <MessageSquare className="w-4 h-4 text-[#FF184C]" />
                </div>
                <div className="mt-3 text-3xl font-bold text-gray-900">
                  <span className="font-playfair-accent">
                    {clients.reduce((sum, c) => sum + (c.unreadCount || 0), 0)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-400">Client inbox messages waiting</p>
              </div>
            </div>

            {/* Client Roster */}
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-gray-900">Client Accounts</h2>
                <span className="text-xs text-gray-400">{clients.length} total</span>
              </div>

              <div className="divide-y divide-gray-100">
                {clients.map((c) => (
                  <div
                    key={c.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-bold text-gray-900">{c.full_name}</div>
                      <div className="text-xs text-gray-500">
                        {c.email} • {c.city_market || c.brokerage || 'ALIAS Estates'}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                        {c.postCount || 0} posts
                      </span>
                      <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                        {c.contentCount || 0} content
                      </span>
                      {c.unreadCount > 0 && (
                        <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-rose-50 text-[#FF184C]">
                          {c.unreadCount} unread
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedId(c.id)}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-gray-900 hover:bg-[#FF184C] text-white transition cursor-pointer"
                      >
                        Manage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Managing: <span className="font-playfair-accent">{bundle.client.full_name}</span>
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  {bundle.client.email} • {bundle.client.brokerage || 'ALIAS Estates'}
                </p>
              </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex flex-wrap gap-2">
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.key;
                return (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setActiveTab(t.key)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      active
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-600 border-[#E5E7EB] hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {t.label}
                  </button>
                );
              })}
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
                      placeholder="Image URL"
                      value={newPost.image}
                      onChange={(e) => setNewPost({ ...newPost, image: e.target.value })}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 text-sm"
                    />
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
                  {bundle.calendarPosts.map((p) => (
                    <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                      <div>
                        <div className="text-xs font-semibold text-[#FF184C]">
                          Oct {p.day} • {p.platform} • {p.type}
                        </div>
                        <div className="text-sm font-bold text-gray-900">{p.title}</div>
                      </div>
                      <div className="flex items-center gap-2">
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
                  ))}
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

            {/* TAB 4: PROPOSAL, CONTRACT & INVOICE */}
            {activeTab === 'docs' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {['PROPOSAL', 'CONTRACT', 'INVOICE'].map((docType) => {
                  const doc = docForms[docType] || {};
                  return (
                    <div
                      key={docType}
                      className="bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-3"
                    >
                      <div className="text-xs font-bold uppercase tracking-wider text-[#FF184C]">
                        {docType}
                      </div>
                      <input
                        type="text"
                        placeholder="Title"
                        value={doc.title || ''}
                        onChange={(e) =>
                          setDocForms({
                            ...docForms,
                            [docType]: { ...doc, title: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          placeholder="Amount"
                          value={doc.amount || ''}
                          onChange={(e) =>
                            setDocForms({
                              ...docForms,
                              [docType]: { ...doc, amount: e.target.value },
                            })
                          }
                          className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                        />
                        <select
                          value={doc.status || 'Pending'}
                          onChange={(e) =>
                            setDocForms({
                              ...docForms,
                              [docType]: { ...doc, status: e.target.value },
                            })
                          }
                          className="px-3 py-2 rounded-xl border border-gray-200 text-sm"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Approved">Approved</option>
                          <option value="Signed">Signed</option>
                          <option value="Unpaid">Unpaid</option>
                          <option value="Paid">Paid</option>
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Due / Effective Date"
                        value={doc.due_date || ''}
                        onChange={(e) =>
                          setDocForms({
                            ...docForms,
                            [docType]: { ...doc, due_date: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                      />
                      <textarea
                        rows={3}
                        placeholder="Summary"
                        value={doc.summary || ''}
                        onChange={(e) =>
                          setDocForms({
                            ...docForms,
                            [docType]: { ...doc, summary: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveDoc(docType)}
                        className="w-full py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white cursor-pointer"
                      >
                        Save {docType}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* TAB 5: MESSAGE INBOX */}
            {activeTab === 'inbox' && (
              <div className="bg-white border border-[#E5E7EB] rounded-3xl overflow-hidden flex flex-col h-[500px] max-w-3xl">
                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAFAFA]">
                  {bundle.messages.map((msg) => {
                    const isAdmin = msg.sender_role === 'ADMIN';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                      >
                        <div className="text-[11px] font-medium text-gray-400 mb-1 px-1">
                          {isAdmin ? 'ALIAS Admin' : bundle.client.full_name}
                        </div>
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                            isAdmin
                              ? 'bg-[#FF184C] text-white rounded-br-sm'
                              : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                          }`}
                        >
                          {msg.body}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <form
                  onSubmit={handleSendMessage}
                  className="p-4 bg-white border-t border-gray-100 flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={msgDraft}
                    onChange={(e) => setMsgDraft(e.target.value)}
                    placeholder={`Message ${bundle.client.full_name}...`}
                    className="flex-1 px-4 py-2.5 rounded-full border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send
                  </button>
                </form>
              </div>
            )}
          </>
        )}
        </main>

        {/* Admin Live Message Notification Banner */}
        {adminMessageToast && (
          <div className="fixed bottom-24 lg:bottom-6 right-4 z-50 max-w-sm w-[calc(100vw-2rem)] bg-gray-900 text-white rounded-2xl p-4 shadow-2xl border border-white/10 flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-[#FF184C] flex items-center justify-center shrink-0 mt-0.5">
              <MessageSquare className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-white">
                New message from {adminMessageToast.sender}
              </div>
              <p className="text-xs text-gray-300 line-clamp-2 mt-0.5">
                {adminMessageToast.body}
              </p>
              <button
                type="button"
                onClick={async () => {
                  const cid = adminMessageToast.clientId;
                  setAdminMessageToast(null);
                  setSelectedId(null);
                  setAdminView('inbox');
                  if (cid) {
                    setInboxClientId(cid);
                    const res = await api.admin.getClient(cid);
                    setInboxBundle(res);
                    loadClients();
                  }
                }}
                className="mt-2 text-[11px] font-semibold text-[#FF184C] hover:underline cursor-pointer"
              >
                Open Inbox →
              </button>
            </div>
            <button
              type="button"
              onClick={() => setAdminMessageToast(null)}
              className="text-gray-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile Floating Glassmorphism Bottom Navigation Bar */}
        <nav className="lg:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3 z-30 mx-auto max-w-md rounded-full bg-white/75 backdrop-blur-xl border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.10)] px-2 py-1.5 grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setAdminView('dashboard');
            }}
            className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
              !selectedId && adminView === 'dashboard'
                ? 'bg-[#FF184C]/12 text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <LayoutDashboard className="w-4.5 h-4.5 mb-0.5" />
            <span>Home</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setAdminView('clients');
              loadClients();
            }}
            className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
              adminView === 'clients' || selectedId
                ? 'bg-[#FF184C]/12 text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="w-4.5 h-4.5 mb-0.5" />
            <span>Clients</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setAdminView('boards');
              loadClients();
            }}
            className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer ${
              !selectedId && adminView === 'boards'
                ? 'bg-[#FF184C]/12 text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <PenTool className="w-4.5 h-4.5 mb-0.5" />
            <span>Boards</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedId(null);
              setAdminView('inbox');
              loadClients();
            }}
            className={`flex flex-col items-center justify-center py-1.5 rounded-full text-[11px] font-medium transition cursor-pointer relative ${
              !selectedId && adminView === 'inbox'
                ? 'bg-[#FF184C]/12 text-[#FF184C] font-semibold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <MessageSquare className="w-4.5 h-4.5 mb-0.5" />
            <span>Inbox</span>
            {totalUnread > 0 && (
              <span className="absolute top-1 right-3 w-2 h-2 rounded-full bg-[#FF184C]" />
            )}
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
    </div>
  );
}
