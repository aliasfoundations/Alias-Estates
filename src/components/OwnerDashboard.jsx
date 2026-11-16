import React, { useState, useEffect } from 'react';
import {
  Users,
  Sparkles,
  Calendar as CalendarIcon,
  Layers,
  BarChart3,
  Plus,
  Check,
  CheckCircle,
  ArrowLeft,
  Shield,
  Search,
  Eye,
  Edit3,
  Trash2,
  X,
  LogOut,
  FileText,
  Globe,
  MapPin,
  Share2
} from 'lucide-react';
import { STUDIO_TEMPLATES } from '../data/dashboardData';

export default function OwnerDashboard({
  clients,
  selectedClientId,
  onSelectClient,
  posts,
  onAddPost,
  onUpdatePost,
  onDeletePost,
  onApproveMonth,
  onUpdateClient,
  onAddClient,
  onSwitchView,
  onAdminLogout,
  embedded = false
}) {
  const [activeTab, setActiveTab] = useState('Clients & Accounts');
  const [toast, setToast] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Currently selected client inside the "Edit Clients" tab
  const [editingClientId, setEditingClientId] = useState(selectedClientId || clients[0].id);
  const editingClient = clients.find((c) => c.id === editingClientId) || clients[0];
  const editingClientPosts = posts.filter((p) => p.clientId === editingClient.id);

  // Editable form state for the selected client
  const [editForm, setEditForm] = useState({
    name: editingClient.name,
    role: editingClient.role,
    brokerage: editingClient.brokerage,
    city: editingClient.city,
    location: editingClient.location,
    handle: editingClient.handle,
    plan: editingClient.plan,
    specialties: editingClient.specialties,
    clientsTarget: editingClient.clientsTarget,
    tone: editingClient.tone,
    brandColors: [...editingClient.brandColors],
    autoPublish: editingClient.autoPublish,
    monthApproved: editingClient.monthApproved,
    newPhotoUrl: ''
  });

  // Sync form state whenever editingClientId or clients array updates
  useEffect(() => {
    const target = clients.find((c) => c.id === editingClientId) || clients[0];
    if (target) {
      setEditForm({
        name: target.name,
        role: target.role,
        brokerage: target.brokerage,
        city: target.city,
        location: target.location,
        handle: target.handle,
        plan: target.plan,
        specialties: target.specialties,
        clientsTarget: target.clientsTarget,
        tone: target.tone,
        brandColors: [...(target.brandColors || ['#1b2533', '#d4af37', '#f4ebd9', '#a3e635'])],
        autoPublish: target.autoPublish,
        monthApproved: target.monthApproved,
        newPhotoUrl: ''
      });
    }
  }, [editingClientId, clients]);

  // Modal to edit a specific client post from inside Edit Clients
  const [editingPostModal, setEditingPostModal] = useState(null);

  // Content Studio Generator state
  const [targetClientId, setTargetClientId] = useState(selectedClientId || clients[0].id);
  const [newPostDay, setNewPostDay] = useState(25);
  const [newPostTitle, setNewPostTitle] = useState('Just Listed • Architectural Modern');
  const [newPostType, setNewPostType] = useState('Just Listed');
  const [newPostPlatform, setNewPostPlatform] = useState('Instagram');
  const [newPostImage, setNewPostImage] = useState(
    'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=500&q=80'
  );
  const [newPostCaption, setNewPostCaption] = useState(
    'New exclusive listing! 4 Bed • 3.5 Bath with custom white oak finishes and resort pool. DM for private tour times.'
  );

  // New Client Modal state
  const [showNewClientModal, setShowNewClientModal] = useState(false);
  const [clientForm, setClientForm] = useState({
    name: '',
    brokerage: '',
    city: '',
    handle: '',
    plan: 'Pro Studio ($149/mo)'
  });

  const showNotification = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const totalMrr = clients.reduce((sum, c) => sum + (c.mrr || 149), 0);
  const pendingReviews = posts.filter((p) => p.status === 'Needs Review');
  const scheduledPosts = posts.filter((p) => p.status === 'Scheduled' || p.status === 'Posted');

  const handleOpenClientDetails = (clientId) => {
    setEditingClientId(clientId);
    onSelectClient(clientId);
    setActiveTab('Client Details');
  };

  const handleOpenEditClient = (clientId) => {
    setEditingClientId(clientId);
    onSelectClient(clientId);
    setActiveTab('Edit Clients');
  };

  const handleSaveClientEditor = (e) => {
    e.preventDefault();
    const updated = {
      ...editingClient,
      name: editForm.name,
      role: editForm.role,
      brokerage: editForm.brokerage,
      city: editForm.city,
      location: editForm.location,
      handle: editForm.handle,
      plan: editForm.plan,
      mrr: editForm.plan.includes('299') ? 299 : 149,
      specialties: editForm.specialties,
      clientsTarget: editForm.clientsTarget,
      tone: editForm.tone,
      brandColors: editForm.brandColors,
      autoPublish: editForm.autoPublish,
      monthApproved: editForm.monthApproved,
      connectedAccounts: {
        ...editingClient.connectedAccounts,
        instagram: {
          ...editingClient.connectedAccounts.instagram,
          handle: editForm.handle
        }
      }
    };
    onUpdateClient(updated);
    showNotification(`Saved changes for ${updated.name}! Synced live to Client Portal.`);
  };

  const handleAddPhotoToClient = () => {
    if (!editForm.newPhotoUrl.trim()) return;
    const updated = {
      ...editingClient,
      photos: [editForm.newPhotoUrl.trim(), ...editingClient.photos]
    };
    onUpdateClient(updated);
    setEditForm({ ...editForm, newPhotoUrl: '' });
    showNotification(`Added new brand photo to ${editingClient.name}'s portal!`);
  };

  const handleRemoveClientPhoto = (indexToRemove) => {
    const updated = {
      ...editingClient,
      photos: editingClient.photos.filter((_, idx) => idx !== indexToRemove)
    };
    onUpdateClient(updated);
    showNotification(`Removed photo from ${editingClient.name}'s library.`);
  };

  const handlePublishToClient = (e) => {
    e.preventDefault();
    const targetClient = clients.find((c) => c.id === targetClientId) || clients[0];
    onAddPost({
      id: `post-${Date.now()}`,
      clientId: targetClient.id,
      day: Number(newPostDay),
      title: newPostTitle,
      type: newPostType,
      status: 'Scheduled',
      platform: newPostPlatform,
      image: newPostImage,
      caption: newPostCaption
    });
    showNotification(
      `Published "${newPostTitle}" to ${targetClient.name}'s October ${newPostDay} calendar!`
    );
  };

  const handleCreateClient = (e) => {
    e.preventDefault();
    const id = clientForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const newClient = {
      id,
      name: clientForm.name,
      role: 'Real Estate Agent',
      brokerage: clientForm.brokerage || 'Independent Realty',
      location: `${clientForm.city} Metro Area`,
      city: clientForm.city || 'Austin',
      handle: clientForm.handle || `@${id}`,
      website: `${id}.com`,
      avatar:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      plan: clientForm.plan,
      mrr: clientForm.plan.includes('299') ? 299 : 149,
      status: 'Active',
      autoPublish: true,
      monthApproved: false,
      specialties: 'Luxury homes, buyer representation, relocation',
      clientsTarget: 'Move-up buyers, relocating families',
      tone: 'Modern, trustworthy, local expert',
      brandColors: ['#111827', '#a3e635', '#f3f4f6', '#4b5563'],
      connectedAccounts: {
        instagram: { connected: true, handle: clientForm.handle || `@${id}`, followers: '3.2K' },
        facebook: { connected: true, handle: `${clientForm.name} Real Estate`, followers: '1.4K' },
        linkedin: { connected: true, handle: clientForm.name, followers: '2.1K' },
        google: { connected: true, handle: `${clientForm.name} Realty`, followers: '48 reviews' }
      },
      photos: [
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80',
        'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
      ]
    };
    onAddClient(newClient);
    setShowNewClientModal(false);
    setClientForm({ name: '', brokerage: '', city: '', handle: '', plan: 'Pro Studio ($149/mo)' });
    showNotification(`Added new client ${newClient.name} to ALIAS Studio!`);
  };

  const menuItems = [
    { name: 'Clients & Accounts', icon: Users },
    { name: 'Client Details', icon: FileText },
    { name: 'Edit Clients', icon: Edit3 },
    { name: 'Content Studio', icon: Sparkles },
    { name: 'Approval Queue', icon: CheckCircle, badge: pendingReviews.length },
    { name: 'Master Calendar', icon: CalendarIcon },
    { name: 'Templates Library', icon: Layers },
    { name: 'Revenue & Analytics', icon: BarChart3 }
  ];

  const filteredClients = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.brokerage.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className={embedded ? 'w-full' : 'min-h-screen bg-[#0b0c10] text-white flex flex-col'}>
      {/* Top Portal Bar when in standalone mode */}
      {!embedded && (
        <header className="sticky top-0 z-40 bg-[#0e1017]/95 backdrop-blur-md border-b border-white/10 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSwitchView('landing')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[13px] md:text-[14px] leading-[1.4] text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Website</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
              <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse"></span>
              <span className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-white">
                ALIAS Foundations • ESTATE DASHBOARD (/admin)
              </span>
            </div>
          </div>

          {/* Center Switcher: Preview Client Portal vs ESTATE DASHBOARD */}
          <div className="inline-flex p-1 rounded-full bg-white/5 border border-white/10">
            <button
              onClick={() => onSwitchView('client')}
              className="px-4 py-1.5 rounded-full text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-300 hover:text-white cursor-pointer transition-all"
            >
              Preview Client Portal (/portal)
            </button>
            <button
              onClick={() => onSwitchView('owner')}
              className="px-4 py-1.5 rounded-full text-[13px] md:text-[14px] leading-[1.4] font-bold bg-lime-400 text-neutral-950 shadow-sm cursor-pointer transition-all flex items-center gap-1.5"
            >
              <Shield size={13} />
              <span>ESTATE DASHBOARD</span>
            </button>
          </div>

          {/* Right Quick Action + Admin Client Switcher */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-neutral-400 hidden lg:inline">Active Client:</span>
            <select
              value={selectedClientId}
              onChange={(e) => {
                onSelectClient(e.target.value);
                setEditingClientId(e.target.value);
                setTargetClientId(e.target.value);
              }}
              className="bg-[#161924] text-white border border-white/15 rounded-full px-3 py-1.5 text-[13px] font-medium focus:outline-none focus:border-lime-400 cursor-pointer"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.city})
                </option>
              ))}
            </select>
            <button
              onClick={() => setShowNewClientModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[13px] md:text-[14px] leading-[1.4] cursor-pointer transition-all"
            >
              <Plus size={14} />
              <span>Add Client</span>
            </button>
            {onAdminLogout && (
              <button
                onClick={onAdminLogout}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-neutral-300 hover:text-rose-300 text-[13px] md:text-[14px] leading-[1.4] font-semibold cursor-pointer transition-all"
                title="Sign out of Admin HQ"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </header>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-neutral-900 text-white border border-lime-400/40 shadow-2xl flex items-center gap-2.5 text-[13px] md:text-[14px] leading-[1.4]">
          <span className="w-5 h-5 rounded-full bg-lime-400 text-neutral-950 flex items-center justify-center font-bold">
            ✓
          </span>
          <span>{toast}</span>
        </div>
      )}

      {/* Main Dashboard Container — Full Wide Layout */}
      <div className={embedded ? 'w-full' : 'flex-1 w-full p-2 sm:p-4 flex flex-col'}>
        <div className="w-full rounded-2xl sm:rounded-3xl bg-[#12141c] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.6)] overflow-hidden text-left flex flex-col md:flex-row min-h-[calc(100vh-84px)] flex-1">
          {/* Left Dark Owner Sidebar */}
          <div className="w-full md:w-64 bg-[#0e1017] p-4 sm:p-6 border-b md:border-b-0 md:border-r border-white/5 flex flex-col justify-between shrink-0">
            <div>
              {/* Brand Logo + ESTATE Badge */}
              <div className="flex items-center justify-between md:justify-start gap-2 mb-4 md:mb-8">
                <img
                  src="/assets/alias-logo-light.png"
                  alt="ALIAS"
                  className="h-5 sm:h-6 w-auto"
                />
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-lime-400 text-neutral-950">
                  ESTATE
                </span>
              </div>

              {/* Navigation Menu */}
              <nav className="flex flex-row md:flex-col gap-1.5 text-[13px] md:text-[14px] leading-[1.4] overflow-x-auto no-scrollbar pb-2 md:pb-0">
                {menuItems.map((item) => {
                  const isActive = activeTab === item.name;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.name}
                      onClick={() => setActiveTab(item.name)}
                      className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold shadow-xs'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={15} className={isActive ? 'text-lime-400' : 'text-neutral-400'} />
                        <span>{item.name}</span>
                      </span>
                      {item.badge > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full text-[11px] font-bold bg-amber-400 text-neutral-950">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Estate Identity Card */}
            <div className="pt-4 border-t border-white/5 hidden md:flex items-center gap-2.5 mt-6">
              <div className="w-9 h-9 rounded-full bg-lime-400 text-neutral-950 font-black flex items-center justify-center text-[11px] shrink-0">
                EST
              </div>
              <div className="truncate">
                <div className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-white truncate">
                  ESTATE DASHBOARD
                </div>
                <div className="text-[12px] text-neutral-400 truncate">
                  {clients.length} Active Agents • ${totalMrr}/mo
                </div>
              </div>
            </div>
          </div>

          {/* Right White Workspace Area */}
          <div className="flex-1 bg-white p-4 sm:p-7 text-neutral-900 flex flex-col justify-between overflow-x-auto">
            {/* TAB 1: CLIENTS & ACCOUNTS */}
            {activeTab === 'Clients & Accounts' && (
              <div>
                {/* Top KPI Summary Bar */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[12px] font-bold uppercase text-neutral-400">
                      Active Clients
                    </div>
                    <div className="text-[26px] md:text-[30px] font-bold text-neutral-900 leading-[1.2] mt-1">
                      {clients.length}
                    </div>
                    <div className="text-[12px] text-emerald-600 font-semibold mt-0.5">
                      +100% retention
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[12px] font-bold uppercase text-neutral-400">
                      Posts Scheduled
                    </div>
                    <div className="text-[26px] md:text-[30px] font-bold text-neutral-900 leading-[1.2] mt-1">
                      {scheduledPosts.length}
                    </div>
                    <div className="text-[12px] text-neutral-500 mt-0.5">Across IG, FB, LI & GMB</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[12px] font-bold uppercase text-neutral-400">
                      Needs Review
                    </div>
                    <div className="text-[26px] md:text-[30px] font-bold text-amber-600 leading-[1.2] mt-1">
                      {pendingReviews.length}
                    </div>
                    <div className="text-[12px] text-neutral-500 mt-0.5">Awaiting approval</div>
                  </div>

                  <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[12px] font-bold uppercase text-neutral-400">
                      Monthly Recurring
                    </div>
                    <div className="text-[26px] md:text-[30px] font-bold text-[#65a30d] leading-[1.2] mt-1">
                      ${totalMrr}
                    </div>
                    <div className="text-[12px] text-neutral-500 mt-0.5">Active subscriptions</div>
                  </div>
                </div>

                {/* Header + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100 mb-5">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      Real Estate Client Roster
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Manage agent profiles, edit client brand kits & calendars, or jump into any client's view
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      />
                      <input
                        type="text"
                        placeholder="Search agent or city..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 pr-3 py-1.5 rounded-full border border-neutral-200 text-[13px] md:text-[14px] focus:outline-none focus:border-neutral-900"
                      />
                    </div>
                    <button
                      onClick={() => setShowNewClientModal(true)}
                      className="px-4 py-1.5 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[13px] md:text-[14px] cursor-pointer whitespace-nowrap"
                    >
                      + New Client
                    </button>
                  </div>
                </div>

                {/* Client Roster Cards */}
                <div className="space-y-3">
                  {filteredClients.map((c) => {
                    const cPosts = posts.filter((p) => p.clientId === c.id);
                    return (
                      <div
                        key={c.id}
                        className="p-4 rounded-2xl bg-neutral-50/80 border border-neutral-200/90 hover:border-neutral-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <img
                            src={c.avatar}
                            alt={c.name}
                            className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-sm shrink-0"
                          />
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <h4 className="text-[18px] md:text-[19px] lg:text-[20px] leading-[1.4] font-bold text-neutral-900">
                                {c.name}
                              </h4>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                  c.monthApproved
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                                }`}
                              >
                                {c.monthApproved ? '✓ Oct Approved' : 'Review Pending'}
                              </span>
                            </div>
                            <div className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                              {c.brokerage} • {c.city} • {c.handle}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <div className="px-3 py-1 rounded-xl bg-white border border-neutral-200 text-[12px] font-semibold text-neutral-700">
                            {cPosts.length} posts in Oct
                          </div>
                          <div className="px-3 py-1 rounded-xl bg-white border border-neutral-200 text-[12px] font-semibold text-neutral-700">
                            {c.plan}
                          </div>

                          <button
                            onClick={() => handleOpenClientDetails(c.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-neutral-100 text-neutral-900 border border-neutral-300 text-[13px] font-bold cursor-pointer transition-colors shadow-2xs"
                          >
                            <FileText size={13} />
                            <span>View Client Details</span>
                          </button>

                          <button
                            onClick={() => handleOpenEditClient(c.id)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 text-[13px] font-bold cursor-pointer transition-colors"
                          >
                            <Edit3 size={13} />
                            <span>Edit Client</span>
                          </button>

                          <button
                            onClick={() => {
                              setTargetClientId(c.id);
                              setActiveTab('Content Studio');
                            }}
                            className="px-3.5 py-1.5 rounded-full bg-neutral-200/80 hover:bg-neutral-300 text-neutral-800 text-[13px] font-semibold cursor-pointer transition-colors"
                          >
                            + Push Post
                          </button>

                          <button
                            onClick={() => {
                              onSelectClient(c.id);
                              onSwitchView('client');
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-neutral-900 hover:bg-black text-lime-400 text-[13px] font-bold cursor-pointer transition-colors"
                          >
                            <Eye size={13} />
                            <span>Open Client View</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 1.5: CLIENT DETAILS (Full 360° Client Dossier & Overview) */}
            {activeTab === 'Client Details' && (
              <div>
                {/* Top Header Bar with Client Switcher & Action Buttons */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-neutral-100 mb-6">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setActiveTab('Clients & Accounts')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[13px] font-semibold cursor-pointer transition-colors"
                    >
                      <ArrowLeft size={14} />
                      <span>All Clients</span>
                    </button>
                    <div>
                      <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                        Client Details & Full Overview
                      </h3>
                      <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                        Complete profile, brand kit, connected social accounts, and October content schedule
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={editingClient.id}
                      onChange={(e) => {
                        setEditingClientId(e.target.value);
                        onSelectClient(e.target.value);
                      }}
                      className="px-4 py-2 rounded-full bg-neutral-900 text-white font-bold text-[13px] md:text-[14px] focus:outline-none cursor-pointer"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          Client: {c.name} ({c.city})
                        </option>
                      ))}
                    </select>

                    <button
                      onClick={() => handleOpenEditClient(editingClient.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[13px] cursor-pointer transition-colors"
                    >
                      <Edit3 size={14} />
                      <span>Edit Client</span>
                    </button>

                    <button
                      onClick={() => {
                        setTargetClientId(editingClient.id);
                        setActiveTab('Content Studio');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold text-[13px] cursor-pointer transition-colors"
                    >
                      <Plus size={14} />
                      <span>Push Post</span>
                    </button>

                    <button
                      onClick={() => {
                        onSelectClient(editingClient.id);
                        onSwitchView('client');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-lime-400 font-bold text-[13px] cursor-pointer transition-colors"
                    >
                      <Eye size={14} />
                      <span>Open Client View</span>
                    </button>
                  </div>
                </div>

                {/* Hero Summary Card for Selected Client */}
                <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-neutral-900 via-neutral-900 to-neutral-800 text-white mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <img
                      src={editingClient.avatar}
                      alt={editingClient.name}
                      className="w-20 h-20 rounded-2xl object-cover ring-2 ring-lime-400 shadow-md shrink-0"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-lime-400 text-neutral-950">
                          {editingClient.plan}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            editingClient.monthApproved
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                          }`}
                        >
                          {editingClient.monthApproved ? '✓ October Approved' : '⏳ October Review Pending'}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/10 text-neutral-200">
                          Auto-Publish: {editingClient.autoPublish ? 'ON' : 'OFF'}
                        </span>
                      </div>

                      <h2 className="text-[24px] sm:text-[28px] font-bold text-white leading-tight">
                        {editingClient.name}
                      </h2>
                      <div className="text-[14px] text-neutral-300 mt-0.5">
                        {editingClient.role} • <span className="text-white font-semibold">{editingClient.brokerage}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-[13px] text-neutral-400 mt-2">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-lime-400" />
                          <span>{editingClient.location || editingClient.city}</span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Globe size={13} className="text-lime-400" />
                          <span>{editingClient.website || `${editingClient.id}.com`}</span>
                        </span>
                        <span className="text-lime-400 font-semibold">{editingClient.handle}</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Client KPIs */}
                  <div className="grid grid-cols-3 gap-3 sm:gap-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-4 lg:pt-0 lg:pl-6 shrink-0">
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div className="text-[22px] font-extrabold text-lime-400 leading-none">
                        {editingClientPosts.length}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">Oct Posts</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div className="text-[22px] font-extrabold text-white leading-none">
                        {editingClient.photos?.length || 0}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">Brand Photos</div>
                    </div>
                    <div className="p-3 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <div className="text-[22px] font-extrabold text-emerald-400 leading-none">
                        ${editingClient.mrr || 149}
                      </div>
                      <div className="text-[11px] text-neutral-400 mt-1">Monthly MRR</div>
                    </div>
                  </div>
                </div>

                {/* 3-Column Detailed Information Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
                  {/* Column 1: Profile & Content Strategy Details */}
                  <div className="lg:col-span-5 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
                      <h4 className="text-[16px] font-bold text-neutral-900 uppercase tracking-wider">
                        Profile & Content Positioning
                      </h4>
                      <button
                        onClick={() => handleOpenEditClient(editingClient.id)}
                        className="text-[12px] font-bold text-lime-700 hover:underline cursor-pointer"
                      >
                        Edit Profile →
                      </button>
                    </div>

                    <div className="space-y-3 text-[14px]">
                      <div className="p-3 rounded-xl bg-white border border-neutral-200/80">
                        <div className="text-[11px] font-bold uppercase text-neutral-400 mb-0.5">
                          Primary Market & Neighborhoods
                        </div>
                        <div className="font-semibold text-neutral-900">
                          {editingClient.location || editingClient.city}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-neutral-200/80">
                        <div className="text-[11px] font-bold uppercase text-neutral-400 mb-0.5">
                          Real Estate Specialties
                        </div>
                        <div className="font-semibold text-neutral-900">
                          {editingClient.specialties}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-neutral-200/80">
                        <div className="text-[11px] font-bold uppercase text-neutral-400 mb-0.5">
                          Target Buyer & Seller Audience
                        </div>
                        <div className="font-semibold text-neutral-900">
                          {editingClient.clientsTarget}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white border border-neutral-200/80">
                        <div className="text-[11px] font-bold uppercase text-neutral-400 mb-0.5">
                          Brand Tone & Voice
                        </div>
                        <div className="font-semibold text-neutral-900">
                          {editingClient.tone}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Connected Social Channels */}
                  <div className="lg:col-span-4 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
                      <h4 className="text-[16px] font-bold text-neutral-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Share2 size={15} className="text-lime-600" />
                        <span>Connected Accounts</span>
                      </h4>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        API Synced
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {[
                        {
                          key: 'instagram',
                          label: 'Instagram',
                          badgeBg: 'bg-pink-50 text-pink-700 border-pink-200',
                          data: editingClient.connectedAccounts?.instagram
                        },
                        {
                          key: 'facebook',
                          label: 'Facebook Page',
                          badgeBg: 'bg-blue-50 text-blue-700 border-blue-200',
                          data: editingClient.connectedAccounts?.facebook
                        },
                        {
                          key: 'linkedin',
                          label: 'LinkedIn',
                          badgeBg: 'bg-sky-50 text-sky-700 border-sky-200',
                          data: editingClient.connectedAccounts?.linkedin
                        },
                        {
                          key: 'google',
                          label: 'Google Business',
                          badgeBg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                          data: editingClient.connectedAccounts?.google
                        }
                      ].map((acc) => (
                        <div
                          key={acc.key}
                          className="p-3 rounded-xl bg-white border border-neutral-200/80 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${acc.badgeBg}`}>
                                {acc.label}
                              </span>
                              <span className="text-[12px] font-bold text-neutral-500">
                                {acc.data?.followers || '—'}
                              </span>
                            </div>
                            <div className="text-[13px] font-semibold text-neutral-900 truncate mt-1">
                              {acc.data?.handle || 'Not connected'}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 ${
                              acc.data?.connected
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-neutral-100 text-neutral-400'
                            }`}
                          >
                            {acc.data?.connected ? '● Connected' : 'Disconnected'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 3: Brand Kit Colors & Synced Photos */}
                  <div className="lg:col-span-3 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-5">
                    <div>
                      <div className="text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                        Brand Color Palette
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {(editingClient.brandColors || []).map((hex, i) => (
                          <div
                            key={i}
                            className="p-2 rounded-xl bg-white border border-neutral-200 flex items-center gap-2"
                          >
                            <span
                              className="w-6 h-6 rounded-full border border-neutral-300 shrink-0"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="text-[12px] font-mono font-semibold text-neutral-700">
                              {hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[12px] font-bold uppercase tracking-wider text-neutral-400">
                          Synced Photos ({editingClient.photos?.length || 0})
                        </span>
                        <button
                          onClick={() => handleOpenEditClient(editingClient.id)}
                          className="text-[11px] font-bold text-lime-700 hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {(editingClient.photos || []).map((photoUrl, idx) => (
                          <div
                            key={idx}
                            className="aspect-square rounded-xl overflow-hidden border border-neutral-200 bg-white"
                          >
                            <img
                              src={photoUrl}
                              alt={`${editingClient.name} asset ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Full Client Schedule & Content Breakdown */}
                <div className="pt-6 border-t border-neutral-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h4 className="text-[18px] md:text-[20px] font-bold text-neutral-900">
                        {editingClient.name}'s Complete October Schedule ({editingClientPosts.length} Posts)
                      </h4>
                      <p className="text-[13px] text-neutral-500">
                        All scheduled, published, and client-requested posts for this account
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[12px] font-bold">
                        Posted: {editingClientPosts.filter((p) => p.status === 'Posted').length}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[12px] font-bold">
                        Scheduled: {editingClientPosts.filter((p) => p.status === 'Scheduled').length}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[12px] font-bold">
                        Needs Review: {editingClientPosts.filter((p) => p.status === 'Needs Review').length}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {editingClientPosts
                      .slice()
                      .sort((a, b) => a.day - b.day)
                      .map((post) => (
                        <div
                          key={post.id}
                          className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 hover:border-neutral-400 transition-all flex flex-col justify-between gap-3"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2.5">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-neutral-900 text-lime-400">
                                Oct {post.day}, 2026
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-white border border-neutral-200 text-neutral-700">
                                  {post.platform}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                    post.status === 'Posted'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : post.status === 'Needs Review'
                                      ? 'bg-amber-100 text-amber-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {post.status}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-start gap-3">
                              <img
                                src={post.image}
                                alt={post.title}
                                className="w-16 h-20 rounded-xl object-cover shrink-0 border border-neutral-200"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-[11px] font-bold uppercase text-lime-700">
                                  {post.type}
                                </div>
                                <h5 className="text-[15px] font-bold text-neutral-900 leading-snug mb-1">
                                  {post.title}
                                </h5>
                                <p className="text-[12px] text-neutral-600 line-clamp-2 leading-relaxed">
                                  {post.caption}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200/70">
                            {post.status === 'Needs Review' && (
                              <button
                                onClick={() => {
                                  onUpdatePost({ ...post, status: 'Scheduled' });
                                  showNotification(`Approved "${post.title}" for ${editingClient.name}!`);
                                }}
                                className="px-3 py-1 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 text-[12px] font-bold cursor-pointer"
                              >
                                ✓ Approve
                              </button>
                            )}
                            <button
                              onClick={() => setEditingPostModal({ ...post })}
                              className="px-3 py-1 rounded-full bg-white hover:bg-neutral-100 border border-neutral-200 text-neutral-700 text-[12px] font-semibold cursor-pointer inline-flex items-center gap-1"
                            >
                              <Edit3 size={11} />
                              <span>Edit Post</span>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: EDIT CLIENTS (Comprehensive Live Client Editor) */}
            {activeTab === 'Edit Clients' && (
              <div>
                {/* Top Client Selector Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-neutral-100 mb-6">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      Edit Client Workspace & Brand Kit
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Every change saved here updates the client's live `/portal` dashboard immediately
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={editingClient.id}
                      onChange={(e) => {
                        setEditingClientId(e.target.value);
                        onSelectClient(e.target.value);
                      }}
                      className="px-4 py-2 rounded-full bg-neutral-900 text-white font-bold text-[13px] md:text-[14px] focus:outline-none cursor-pointer"
                    >
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          Editing: {c.name} ({c.city})
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => {
                        onSelectClient(editingClient.id);
                        onSwitchView('client');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-900 font-semibold text-[13px] cursor-pointer"
                    >
                      <Eye size={14} />
                      <span>View Live Portal</span>
                    </button>
                  </div>
                </div>

                {/* Client Profile + Brand Kit Form */}
                <form onSubmit={handleSaveClientEditor} className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
                  {/* Left 7 Columns: Agent Details & Strategy */}
                  <div className="lg:col-span-7 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-4">
                    <div className="flex items-center justify-between border-b border-neutral-200/80 pb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={editingClient.avatar}
                          alt={editingClient.name}
                          className="w-11 h-11 rounded-full object-cover ring-2 ring-white shadow-xs"
                        />
                        <div>
                          <div className="text-[12px] font-bold uppercase tracking-wider text-lime-700">
                            AGENT PROFILE DETAILS
                          </div>
                          <h4 className="text-[18px] font-bold text-neutral-900">
                            {editForm.name}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-[12px] font-semibold text-neutral-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.autoPublish}
                            onChange={(e) =>
                              setEditForm({ ...editForm, autoPublish: e.target.checked })
                            }
                            className="accent-lime-500 w-4 h-4"
                          />
                          <span>Auto-Publish ON</span>
                        </label>
                        <label className="flex items-center gap-1.5 text-[12px] font-semibold text-neutral-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={editForm.monthApproved}
                            onChange={(e) =>
                              setEditForm({ ...editForm, monthApproved: e.target.checked })
                            }
                            className="accent-lime-500 w-4 h-4"
                          />
                          <span>Oct Approved</span>
                        </label>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Client Full Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.name}
                          onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-semibold text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Brokerage Name
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.brokerage}
                          onChange={(e) => setEditForm({ ...editForm, brokerage: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.city}
                          onChange={(e) => setEditForm({ ...editForm, city: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Instagram Handle
                        </label>
                        <input
                          type="text"
                          value={editForm.handle}
                          onChange={(e) => setEditForm({ ...editForm, handle: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Subscription Plan
                        </label>
                        <select
                          value={editForm.plan}
                          onChange={(e) => setEditForm({ ...editForm, plan: e.target.value })}
                          className="w-full px-3 py-2 rounded-xl bg-white border border-neutral-200 text-[14px] font-semibold text-neutral-900"
                        >
                          <option>Pro Studio ($149/mo)</option>
                          <option>Agency Elite ($299/mo)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                        Target Market & Neighborhoods
                      </label>
                      <input
                        type="text"
                        value={editForm.location}
                        onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Specialties
                        </label>
                        <input
                          type="text"
                          value={editForm.specialties}
                          onChange={(e) =>
                            setEditForm({ ...editForm, specialties: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[14px] font-medium text-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                          Target Clients
                        </label>
                        <input
                          type="text"
                          value={editForm.clientsTarget}
                          onChange={(e) =>
                            setEditForm({ ...editForm, clientsTarget: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[14px] font-medium text-neutral-900"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-bold uppercase text-neutral-500 mb-1">
                        Brand Tone & Voice
                      </label>
                      <input
                        type="text"
                        value={editForm.tone}
                        onChange={(e) => setEditForm({ ...editForm, tone: e.target.value })}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[14px] font-medium text-neutral-900"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[15px] shadow-md shadow-lime-400/25 cursor-pointer transition-all"
                    >
                      Save Client Profile & Sync to Portal
                    </button>
                  </div>

                  {/* Right 5 Columns: Brand Colors & Synced Photos Editor */}
                  <div className="lg:col-span-5 space-y-5">
                    {/* Brand Colors Editor */}
                    <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90">
                      <div className="text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                        CLIENT BRAND KIT COLORS (CLICK TO CHANGE)
                      </div>
                      <div className="flex items-center gap-4">
                        {editForm.brandColors.map((hex, idx) => (
                          <label
                            key={idx}
                            className="flex flex-col items-center gap-1 cursor-pointer"
                          >
                            <input
                              type="color"
                              value={hex}
                              onChange={(e) => {
                                const nextColors = [...editForm.brandColors];
                                nextColors[idx] = e.target.value;
                                setEditForm({ ...editForm, brandColors: nextColors });
                              }}
                              className="w-10 h-10 rounded-full cursor-pointer border border-neutral-300 p-0 overflow-hidden"
                            />
                            <span className="text-[11px] font-mono text-neutral-500">{hex}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Client Photos Manager */}
                    <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200/90">
                      <div className="text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                        CLIENT PHOTOS ({editingClient.photos.length})
                      </div>

                      <div className="flex gap-2 mb-3">
                        <input
                          type="url"
                          placeholder="Paste image URL to add..."
                          value={editForm.newPhotoUrl}
                          onChange={(e) =>
                            setEditForm({ ...editForm, newPhotoUrl: e.target.value })
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 text-[13px]"
                        />
                        <button
                          type="button"
                          onClick={handleAddPhotoToClient}
                          className="px-3.5 py-1.5 rounded-xl bg-neutral-900 text-lime-400 text-[12px] font-bold cursor-pointer shrink-0"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {editingClient.photos.map((img, i) => (
                          <div key={i} className="aspect-square rounded-xl overflow-hidden relative group border border-neutral-200">
                            <img src={img} alt="Client asset" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => handleRemoveClientPhoto(i)}
                              className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                              title="Remove photo"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </form>

                {/* Client's Scheduled Posts Editor */}
                <div className="pt-6 border-t border-neutral-200">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div>
                      <h4 className="text-[18px] md:text-[19px] lg:text-[20px] font-bold text-neutral-900">
                        {editingClient.name}'s October Calendar Posts ({editingClientPosts.length})
                      </h4>
                      <p className="text-[13px] text-neutral-500">
                        Click any post below to edit its title, day, platform, status, or caption—or add a new post
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTargetClientId(editingClient.id);
                        setActiveTab('Content Studio');
                      }}
                      className="px-4 py-2 rounded-full bg-neutral-900 text-lime-400 text-[13px] font-bold cursor-pointer"
                    >
                      + Add New Post for {editingClient.name.split(' ')[0]}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                    {editingClientPosts.map((post) => (
                      <div
                        key={post.id}
                        className="p-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/80 hover:border-neutral-400 transition-all flex items-center justify-between gap-3"
                      >
                        <div
                          onClick={() => setEditingPostModal({ ...post })}
                          className="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
                        >
                          <img
                            src={post.image}
                            alt={post.title}
                            className="w-14 h-16 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[11px] font-bold">
                              <span className="text-neutral-900">OCT {post.day}</span>
                              <span>•</span>
                              <span className="text-emerald-700">{post.platform}</span>
                              <span>•</span>
                              <span
                                className={
                                  post.status === 'Needs Review'
                                    ? 'text-amber-600'
                                    : 'text-neutral-500'
                                }
                              >
                                {post.status}
                              </span>
                            </div>
                            <div className="text-[14px] font-bold text-neutral-900 truncate mt-0.5">
                              {post.title}
                            </div>
                            <div className="text-[12px] text-neutral-500 truncate">
                              {post.caption}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setEditingPostModal({ ...post })}
                            className="p-1.5 rounded-lg bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 cursor-pointer"
                            title="Edit Post"
                          >
                            <Edit3 size={13} />
                          </button>
                          {onDeletePost && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeletePost(post.id);
                                showNotification(`Deleted post "${post.title}"`);
                              }}
                              className="p-1.5 rounded-lg bg-white border border-neutral-200 hover:bg-rose-50 text-rose-600 cursor-pointer"
                              title="Delete Post"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}



            {/* TAB 3: CONTENT STUDIO */}
            {activeTab === 'Content Studio' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      ALIAS Content Studio • Push to Client
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Design and schedule a custom post directly onto a client's calendar
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handlePublishToClient}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                >
                  <div className="lg:col-span-7 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                          Select Client
                        </label>
                        <select
                          value={targetClientId}
                          onChange={(e) => setTargetClientId(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-semibold text-neutral-900 focus:outline-none focus:border-neutral-900"
                        >
                          {clients.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name} ({c.city})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                          October Day (1–31)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={31}
                          value={newPostDay}
                          onChange={(e) => setNewPostDay(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-semibold text-neutral-900 focus:outline-none focus:border-neutral-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                          Format / Tag
                        </label>
                        <select
                          value={newPostType}
                          onChange={(e) => setNewPostType(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                        >
                          <option>Just Listed</option>
                          <option>Buyer Guide</option>
                          <option>Local Intel</option>
                          <option>Market Report</option>
                          <option>Reel Vlog</option>
                          <option>Social Proof</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                          Target Platform
                        </label>
                        <select
                          value={newPostPlatform}
                          onChange={(e) => setNewPostPlatform(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[15px] font-medium text-neutral-900"
                        >
                          <option>Instagram</option>
                          <option>Facebook</option>
                          <option>LinkedIn</option>
                          <option>Google Business</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                        Post Headline
                      </label>
                      <input
                        type="text"
                        required
                        value={newPostTitle}
                        onChange={(e) => setNewPostTitle(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[16px] font-semibold text-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[13px] font-semibold text-neutral-600 mb-1">
                        Caption (Tailored to Client Tone)
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={newPostCaption}
                        onChange={(e) => setNewPostCaption(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[14px] leading-[1.4] text-neutral-800"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[16px] leading-[1.4] shadow-md shadow-lime-400/25 cursor-pointer transition-all"
                    >
                      Push Post to Client's Calendar →
                    </button>
                  </div>

                  {/* Right Live Post Card Preview */}
                  <div className="lg:col-span-5 p-5 rounded-2xl bg-neutral-50 border border-neutral-200/80">
                    <div className="text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                      LIVE CLIENT CARD PREVIEW
                    </div>
                    <div className="aspect-[4/5] rounded-2xl overflow-hidden relative shadow-lg mb-3">
                      <img
                        src={newPostImage}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                      <div className="absolute top-3 left-3">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-lime-400 text-neutral-950">
                          {newPostType}
                        </span>
                      </div>
                      <div className="absolute bottom-4 inset-x-4 text-white">
                        <div className="text-[18px] font-bold leading-snug mb-1">{newPostTitle}</div>
                        <p className="text-[12px] text-neutral-200 line-clamp-2">{newPostCaption}</p>
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 4: APPROVAL QUEUE */}
            {activeTab === 'Approval Queue' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6 flex items-center justify-between">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      QA & Approval Queue ({pendingReviews.length})
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Review drafted posts before they go live on client calendars
                    </p>
                  </div>
                </div>

                {pendingReviews.length === 0 ? (
                  <div className="p-12 text-center rounded-2xl bg-neutral-50 border border-neutral-200">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3 font-bold">
                      ✓
                    </div>
                    <h4 className="text-[18px] md:text-[19px] lg:text-[20px] font-bold text-neutral-900">
                      All client posts are approved!
                    </h4>
                    <p className="text-[13px] md:text-[14px] text-neutral-500 mt-1">
                      Zero posts waiting in the review queue.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingReviews.map((post) => {
                      const postClient = clients.find((c) => c.id === post.clientId) || clients[0];
                      return (
                        <div
                          key={post.id}
                          className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <img
                              src={post.image}
                              alt={post.title}
                              className="w-16 h-20 rounded-xl object-cover shrink-0"
                            />
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
                                  Oct {post.day} • {post.platform}
                                </span>
                                <span className="text-[13px] font-semibold text-neutral-600">
                                  Client: {postClient.name}
                                </span>
                              </div>
                              <h4 className="text-[18px] md:text-[19px] lg:text-[20px] leading-[1.4] font-bold text-neutral-900">
                                {post.title}
                              </h4>
                              <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500 line-clamp-1 mt-0.5">
                                {post.caption}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => setEditingPostModal({ ...post })}
                              className="px-3.5 py-2 rounded-full bg-white border border-neutral-200 text-neutral-700 font-semibold text-[13px] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => {
                                onUpdatePost({ ...post, status: 'Scheduled' });
                                showNotification(`Approved "${post.title}" for ${postClient.name}!`);
                              }}
                              className="px-4 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[13px] md:text-[14px] cursor-pointer"
                            >
                              ✓ Approve & Schedule
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: MASTER CALENDAR */}
            {activeTab === 'Master Calendar' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      Agency Master Schedule • October 2026
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Click any post across all clients to edit it live
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {posts.map((post) => {
                    const c = clients.find((cl) => cl.id === post.clientId) || clients[0];
                    return (
                      <div
                        key={post.id}
                        onClick={() => setEditingPostModal({ ...post })}
                        className="p-3.5 rounded-2xl border border-neutral-200 bg-neutral-50/70 hover:border-neutral-400 cursor-pointer transition-all flex items-center gap-3"
                      >
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-14 h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500">
                            <span>OCT {post.day}</span>
                            <span className="text-emerald-700">{post.platform}</span>
                          </div>
                          <div className="text-[14px] font-bold text-neutral-900 truncate">
                            {post.title}
                          </div>
                          <div className="text-[12px] text-neutral-500 truncate">
                            Agent: {c.name}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}



            {/* TAB 6: TEMPLATES LIBRARY */}
            {activeTab === 'Templates Library' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6">
                  <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                    200+ Real Estate Templates Library
                  </h3>
                  <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                    High-performing real estate formats ready to adapt to any client's brand kit
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {STUDIO_TEMPLATES.map((tpl) => (
                    <div
                      key={tpl.id}
                      className="rounded-2xl border border-neutral-200 overflow-hidden bg-neutral-50 flex flex-col justify-between"
                    >
                      <div className="aspect-[4/3] relative">
                        <img
                          src={tpl.image}
                          alt={tpl.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-white/90 text-neutral-900">
                          {tpl.category}
                        </span>
                        <div className="absolute bottom-2.5 left-3 right-3 text-white font-bold text-[15px] leading-snug">
                          {tpl.name}
                        </div>
                      </div>
                      <div className="p-3.5 flex items-center justify-between">
                        <div className="text-[12px] text-neutral-500">
                          {tpl.format} • <strong className="text-emerald-700">{tpl.conversionRate} CTR</strong>
                        </div>
                        <button
                          onClick={() => {
                            setNewPostTitle(tpl.name);
                            setNewPostType(tpl.category);
                            setNewPostImage(tpl.image);
                            setActiveTab('Content Studio');
                          }}
                          className="px-3 py-1 rounded-full bg-neutral-900 text-lime-400 text-[12px] font-bold cursor-pointer"
                        >
                          Use Template
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}



            {/* TAB 7: REVENUE & ANALYTICS */}
            {activeTab === 'Revenue & Analytics' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6">
                  <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                    Agency Performance & Platform Reach
                  </h3>
                  <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                    Real-time growth metrics across all managed real estate agents
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                    <div className="text-[13px] font-semibold text-neutral-500">
                      Total Client Views (30d)
                    </div>
                    <div className="text-[34px] font-extrabold text-neutral-900 leading-[1.15] mt-1">
                      1.42M
                    </div>
                    <div className="text-[13px] text-emerald-600 font-semibold mt-1">
                      ↑ 38% vs last month
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                    <div className="text-[13px] font-semibold text-neutral-500">
                      Inbound Buyer/Seller Leads
                    </div>
                    <div className="text-[34px] font-extrabold text-[#65a30d] leading-[1.15] mt-1">
                      184
                    </div>
                    <div className="text-[13px] text-emerald-600 font-semibold mt-1">
                      Avg. 46 DMs per agent
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200">
                    <div className="text-[13px] font-semibold text-neutral-500">
                      Auto-Publish Reliability
                    </div>
                    <div className="text-[34px] font-extrabold text-neutral-900 leading-[1.15] mt-1">
                      99.9%
                    </div>
                    <div className="text-[13px] text-neutral-500 mt-1">
                      Direct API sync active
                    </div>
                  </div>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>

      {/* Modal for Editing Any Client's Post Live */}
      {editingPostModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl relative">
            <button
              onClick={() => setEditingPostModal(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-[21px] font-bold text-neutral-900 mb-3">
              Edit Client Post (Oct {editingPostModal.day})
            </h3>

            <div className="space-y-3 mb-5">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                    Oct Day
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    value={editingPostModal.day}
                    onChange={(e) =>
                      setEditingPostModal({ ...editingPostModal, day: Number(e.target.value) })
                    }
                    className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-[14px] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                    Platform
                  </label>
                  <select
                    value={editingPostModal.platform}
                    onChange={(e) =>
                      setEditingPostModal({ ...editingPostModal, platform: e.target.value })
                    }
                    className="w-full px-2 py-1.5 rounded-xl border border-neutral-200 text-[13px] font-semibold"
                  >
                    <option>Instagram</option>
                    <option>Facebook</option>
                    <option>LinkedIn</option>
                    <option>Google Business</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                    Status
                  </label>
                  <select
                    value={editingPostModal.status}
                    onChange={(e) =>
                      setEditingPostModal({ ...editingPostModal, status: e.target.value })
                    }
                    className="w-full px-2 py-1.5 rounded-xl border border-neutral-200 text-[13px] font-semibold"
                  >
                    <option>Scheduled</option>
                    <option>Posted</option>
                    <option>Needs Review</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                  Post Headline
                </label>
                <input
                  type="text"
                  value={editingPostModal.title}
                  onChange={(e) =>
                    setEditingPostModal({ ...editingPostModal, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[15px] font-bold"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                  Image URL
                </label>
                <input
                  type="text"
                  value={editingPostModal.image}
                  onChange={(e) =>
                    setEditingPostModal({ ...editingPostModal, image: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-xl border border-neutral-200 text-[13px]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-neutral-400 mb-1">
                  Caption
                </label>
                <textarea
                  rows={3}
                  value={editingPostModal.caption}
                  onChange={(e) =>
                    setEditingPostModal({ ...editingPostModal, caption: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[14px]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setEditingPostModal(null)}
                className="px-4 py-2 rounded-full bg-neutral-100 text-neutral-700 text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePost(editingPostModal);
                  setEditingPostModal(null);
                  showNotification('Updated client post! Live on Client Portal.');
                }}
                className="px-5 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 text-[13px] font-bold cursor-pointer"
              >
                Save Post Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add New Client Modal */}
      {showNewClientModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl">
            <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold mb-1">
              Onboard New Real Estate Client
            </h3>
            <p className="text-[13px] md:text-[14px] text-neutral-500 mb-4">
              Create a new client workspace and auto-generate their brand kit.
            </p>
            <form onSubmit={handleCreateClient} className="space-y-3">
              <div>
                <label className="block text-[13px] font-semibold text-neutral-700 mb-1">
                  Agent Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Jordan Brooks"
                  value={clientForm.name}
                  onChange={(e) => setClientForm({ ...clientForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-[15px]"
                />
              </div>
              <div>
                <label className="block text-[13px] font-semibold text-neutral-700 mb-1">
                  Brokerage
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sotheby's International Realty"
                  value={clientForm.brokerage}
                  onChange={(e) => setClientForm({ ...clientForm, brokerage: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-[15px]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1">
                    City / Market
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dallas, TX"
                    value={clientForm.city}
                    onChange={(e) => setClientForm({ ...clientForm, city: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-[15px]"
                  />
                </div>
                <div>
                  <label className="block text-[13px] font-semibold text-neutral-700 mb-1">
                    Instagram Handle
                  </label>
                  <input
                    type="text"
                    placeholder="@jordan.dallas"
                    value={clientForm.handle}
                    onChange={(e) => setClientForm({ ...clientForm, handle: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-neutral-300 text-[15px]"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewClientModal(false)}
                  className="px-4 py-2 rounded-full bg-neutral-100 text-neutral-700 text-[13px] font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-lime-400 text-neutral-950 text-[13px] font-bold cursor-pointer"
                >
                  Create Client Workspace
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
