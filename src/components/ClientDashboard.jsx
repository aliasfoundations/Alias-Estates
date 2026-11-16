import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  User,
  Lightbulb,
  FileText,
  Share2,
  Image as ImageIcon,
  Video,
  CheckCircle,
  Check,
  Sparkles,
  Plus,
  X,
  ArrowLeft,
  Shield,
  Sliders,
  Upload,
  ExternalLink
} from 'lucide-react';
import { InstagramIcon, FacebookIcon, LinkedinIcon, GoogleIcon } from './BrandIcons';

export default function ClientDashboard({
  clients,
  selectedClientId,
  onSelectClient,
  posts,
  onUpdatePost,
  onAddPost,
  onApproveMonth,
  onUpdateClient,
  onSwitchView,
  embedded = false
}) {
  const client = clients.find((c) => c.id === selectedClientId) || clients[0];
  const clientPosts = posts.filter((p) => p.clientId === client.id);

  const [activeTab, setActiveTab] = useState('Calendar');
  const [selectedPost, setSelectedPost] = useState(null);
  const [editingCaption, setEditingCaption] = useState('');
  const [editingTitle, setEditingTitle] = useState('');
  const [toast, setToast] = useState('');

  // Modal state for clicking "Add your idea" on an empty calendar date
  const [ideaDay, setIdeaDay] = useState(null);
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaType, setIdeaType] = useState('Client Idea');
  const [ideaPlatform, setIdeaPlatform] = useState('Instagram');
  const [ideaNotes, setIdeaNotes] = useState('');

  // Profile edit state
  const [profileLocation, setProfileLocation] = useState(client.location);
  const [profileSpecialties, setProfileSpecialties] = useState(client.specialties);
  const [profileClients, setProfileClients] = useState(client.clientsTarget);
  const [profileTone, setProfileTone] = useState(client.tone);

  useEffect(() => {
    setProfileLocation(client.location);
    setProfileSpecialties(client.specialties);
    setProfileClients(client.clientsTarget);
    setProfileTone(client.tone);
  }, [client]);

  const showNotification = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Sync local profile form when switching client
  const handleClientSwitch = (id) => {
    const next = clients.find((c) => c.id === id);
    if (next) {
      setProfileLocation(next.location);
      setProfileSpecialties(next.specialties);
      setProfileClients(next.clientsTarget);
      setProfileTone(next.tone);
    }
    onSelectClient(id);
  };

  const openPostModal = (post) => {
    setSelectedPost(post);
    setEditingTitle(post.title);
    setEditingCaption(post.caption);
  };

  const handleSavePostChanges = () => {
    if (!selectedPost) return;
    onUpdatePost({
      ...selectedPost,
      title: editingTitle,
      caption: editingCaption,
      status: 'Scheduled'
    });
    setSelectedPost(null);
    showNotification('Post updated and approved for publishing!');
  };

  const handleApproveAll = () => {
    onApproveMonth(client.id);
    showNotification(`All ${clientPosts.length} October posts approved for ${client.name}!`);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    onUpdateClient({
      ...client,
      location: profileLocation,
      specialties: profileSpecialties,
      clientsTarget: profileClients,
      tone: profileTone
    });
    showNotification('Brand profile saved! Future posts will use these settings.');
  };

  // Build 35-slot October 2026 calendar (Oct 1 is Thursday -> 4 empty slots)
  const calendarSlots = [
    { day: null },
    { day: null },
    { day: null },
    { day: null },
    ...Array.from({ length: 31 }, (_, idx) => {
      const dayNum = idx + 1;
      const post = clientPosts.find((p) => p.day === dayNum);
      return { day: dayNum, post };
    })
  ];

  const menuItems = [
    { name: 'My profile', icon: User },
    { name: 'Post ideas', icon: Lightbulb },
    { name: 'Calendar', icon: CalendarIcon },
    { name: 'My content', icon: FileText },
    { name: 'My accounts', icon: Share2 },
    { name: 'Photo editing', icon: ImageIcon },
    { name: 'Video tours', icon: Video }
  ];

  const postIdeasList = [
    {
      title: `Top 5 Hidden Gem Streets in ${client.city}`,
      type: 'Local Intel Carousel',
      hook: `Why locals are quietly buying in these 5 ${client.city} pockets before 2027.`,
      image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'How Much Income Do You Need for a $750K Home?',
      type: 'Buyer Math Breakdown',
      hook: 'Monthly payment breakdown including principal, interest, taxes, and insurance.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: '3 Inspection Red Flags I Always Check First',
      type: 'Reel Script + Cover',
      hook: 'Walk into any showing like a seasoned pro—here is where I look in the first 60 seconds.',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=400&q=80'
    },
    {
      title: 'Should You Sell Before Buying or Buy First?',
      type: 'Seller Strategy Guide',
      hook: 'Pros, cons, and bridge loan options for move-up homeowners this quarter.',
      image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80'
    }
  ];

  return (
    <div
      className={
        embedded
          ? 'w-full relative'
          : 'min-h-screen bg-[#08090d] text-white flex flex-col relative overflow-x-hidden'
      }
    >
      {/* Ambient Multi-Layer Neon & Aurora Glow Background */}
      {!embedded && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {/* Top-center warm lime/amber halo */}
          <div className="absolute -top-28 left-1/2 -translate-x-1/2 w-[950px] h-[440px] rounded-full bg-gradient-to-r from-lime-400/25 via-emerald-400/20 to-amber-300/20 blur-[135px] animate-pulse-glow" />
          {/* Left emerald/indigo ambient orb */}
          <div className="absolute top-1/3 -left-32 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-lime-500/20 via-emerald-500/15 to-cyan-500/10 blur-[140px]" />
          {/* Right warm rose/indigo glow */}
          <div className="absolute bottom-0 -right-32 w-[620px] h-[560px] rounded-full bg-gradient-to-bl from-lime-400/20 via-indigo-500/15 to-emerald-400/15 blur-[150px]" />
        </div>
      )}

      {/* Top Portal Bar when running in full-page mode */}
      {!embedded && (
        <header className="sticky top-0 z-40 bg-[#0e1017]/80 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => onSwitchView('landing')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[13px] md:text-[14px] leading-[1.4] text-neutral-300 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft size={14} />
              <span>Back to Website</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/10">
              <span className="w-2 h-2 rounded-full bg-lime-400"></span>
              <span className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-white">
                Client Portal
              </span>
            </div>
          </div>

          {/* Center Badge: Client Portal (No link to Owner HQ) */}
          <div className="inline-flex px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-300">
            <span>ALIAS Client Workspace • {client.name}</span>
          </div>

          {/* Right: Active Client Identity Badge (No client-switching dropdown exposed to clients) */}
          <div className="flex items-center gap-2.5 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <img
              src={client.avatar}
              alt={client.name}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="text-[13px] md:text-[14px] leading-[1.4] font-medium text-white">
              {client.name}
            </span>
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

      {/* Main Dashboard Frame — Full Wide Layout with Glowing Halo */}
      <div className={embedded ? 'w-full relative z-10' : 'flex-1 w-full p-3 sm:p-6 md:p-8 flex flex-col relative z-10'}>
        <div className="w-full rounded-2xl sm:rounded-3xl bg-[#12141c]/95 backdrop-blur-xl border border-lime-400/20 shadow-[0_0_90px_-15px_rgba(163,230,53,0.22),0_30px_90px_rgba(0,0,0,0.7)] overflow-hidden text-left flex flex-col md:flex-row min-h-[calc(100vh-110px)] flex-1">
          {/* Left Dark Sidebar matching screenshot 4 */}
          <div className="w-full md:w-64 bg-[#0e1017]/95 p-4 sm:p-6 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between shrink-0">
            <div>
              {/* Brand Logo */}
              <div className="flex items-center justify-between md:justify-start gap-2 mb-4 md:mb-8">
                <img
                  src="/assets/alias-logo-light.png"
                  alt="ALIAS"
                  className="h-5 sm:h-6 w-auto"
                />
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-lime-400/15 text-lime-400 border border-lime-400/30">
                  Client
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
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                        isActive
                          ? 'bg-white/10 text-white font-semibold shadow-xs'
                          : 'text-neutral-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Icon size={15} className={isActive ? 'text-lime-400' : 'text-neutral-400'} />
                      <span>{item.name}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Bottom Agent Profile Card matching screenshot 4 */}
            <div className="pt-4 border-t border-white/5 hidden md:flex items-center justify-between gap-2 mt-6">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={client.avatar}
                  alt={client.name}
                  className="w-9 h-9 rounded-full object-cover ring-1 ring-white/20 shrink-0"
                />
                <div className="truncate">
                  <div className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-white truncate">
                    {client.name}
                  </div>
                  <div className="text-[12px] text-neutral-400 truncate">{client.city}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right White Workspace Area */}
          <div className="flex-1 bg-white p-4 sm:p-7 text-neutral-900 flex flex-col justify-between overflow-x-auto">
            {/* TAB 1: CALENDAR (Exact match to screenshot 4) */}
            {activeTab === 'Calendar' && (
              <div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 sm:pb-5 border-b border-neutral-100">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      October 2026
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500 flex items-center gap-1.5 mt-0.5">
                      <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse"></span>
                      <span>
                        {clientPosts.length} posts scheduled • auto-publishing{' '}
                        {client.autoPublish ? 'on' : 'paused'}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <span className="px-3 py-1.5 rounded-full text-[13px] md:text-[14px] leading-[1.4] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200">
                      {client.monthApproved ? '✓ Month approved' : 'All set'}
                    </span>
                    <button
                      onClick={handleApproveAll}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded-full text-[13px] md:text-[14px] leading-[1.4] font-bold text-neutral-950 bg-lime-400 hover:bg-lime-300 shadow-sm shadow-lime-400/25 transition-all cursor-pointer whitespace-nowrap text-center"
                    >
                      {client.monthApproved ? 'Approved ✓' : 'Approve the month'}
                    </button>
                  </div>
                </div>

                {/* Calendar Grid */}
                <div className="overflow-x-auto no-scrollbar pt-2 pb-1">
                  <div className="min-w-[520px] sm:min-w-0">
                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-[12px] md:text-[14px] leading-[1.4] font-semibold text-neutral-400 py-2.5">
                      <div>SUN</div>
                      <div>MON</div>
                      <div>TUE</div>
                      <div>WED</div>
                      <div>THU</div>
                      <div>FRI</div>
                      <div>SAT</div>
                    </div>

                    <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                      {calendarSlots.map((slot, i) => {
                        if (!slot.day) {
                          return (
                            <div
                              key={`empty-${i}`}
                              className="aspect-[4/5] rounded-xl bg-neutral-50/60 border border-neutral-100/60"
                            />
                          );
                        }

                        const post = slot.post;
                        return (
                          <div
                            key={`day-${slot.day}`}
                            onClick={() => {
                              if (post) {
                                openPostModal(post);
                              } else {
                                setIdeaDay(slot.day);
                                setIdeaTitle('');
                                setIdeaNotes('');
                                setIdeaType('Client Idea');
                                setIdeaPlatform('Instagram');
                              }
                            }}
                            className={`aspect-[4/5] rounded-xl p-1 sm:p-1.5 flex flex-col justify-between border transition-all relative overflow-hidden cursor-pointer group ${
                              post
                                ? 'bg-neutral-50 border-neutral-200/90 hover:border-neutral-900 hover:shadow-md'
                                : 'bg-white border-neutral-100 hover:border-lime-400 hover:bg-lime-50/25'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-500">
                              <span>{slot.day}</span>
                              {post && (
                                <span
                                  className={`w-1.5 h-1.5 rounded-full ${
                                    post.status === 'Posted'
                                      ? 'bg-emerald-500'
                                      : post.status === 'Needs Review'
                                      ? 'bg-amber-500'
                                      : 'bg-blue-500'
                                  }`}
                                />
                              )}
                            </div>

                            {post ? (
                              <>
                                <div className="w-full h-full my-0.5 rounded-lg overflow-hidden relative">
                                  <img
                                    src={post.image}
                                    alt={post.title}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex items-end p-1">
                                    <span className="text-[9px] font-bold text-white line-clamp-2 leading-tight">
                                      {post.title}
                                    </span>
                                  </div>
                                </div>
                                <div
                                  className={`text-center py-0.5 rounded text-[9px] font-bold ${
                                    post.status === 'Posted'
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : post.status === 'Needs Review'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-blue-50 text-blue-700'
                                  }`}
                                >
                                  {post.status}
                                </div>
                              </>
                            ) : (
                              <div className="flex-1 flex flex-col items-center justify-center gap-1.5 text-center px-1">
                                <span className="w-7 h-7 rounded-full bg-neutral-100 group-hover:bg-lime-400 text-neutral-400 group-hover:text-neutral-950 flex items-center justify-center transition-colors shadow-2xs">
                                  <Plus size={14} />
                                </span>
                                <span className="text-[11px] sm:text-[12px] font-semibold text-neutral-400 group-hover:text-neutral-900 leading-tight transition-colors">
                                  Add your idea
                                </span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: MY PROFILE (Exact match to Kodeoo screenshot 5) */}
            {activeTab === 'My profile' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 mb-6">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      My profile
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      What ALIAS uses to personalize your posts
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full text-[13px] md:text-[14px] leading-[1.4] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    ✓ Profile complete
                  </span>
                </div>

                <form onSubmit={handleSaveProfile} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Left: Your Profile Card */}
                  <div className="lg:col-span-7 p-5 rounded-2xl bg-neutral-50/70 border border-neutral-200/80 space-y-4">
                    <div className="text-[12px] md:text-[14px] leading-[1.4] font-bold uppercase tracking-wider text-neutral-400">
                      YOUR PROFILE
                    </div>

                    <div className="flex items-center gap-3.5 pb-3 border-b border-neutral-200/70">
                      <img
                        src={client.avatar}
                        alt={client.name}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-sm"
                      />
                      <div>
                        <h4 className="text-[18px] md:text-[19px] lg:text-[20px] leading-[1.4] font-bold text-neutral-900">
                          {client.name}
                        </h4>
                        <div className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                          {client.role} • {client.brokerage}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="block text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-500 mb-1">
                          Market
                        </label>
                        <input
                          type="text"
                          value={profileLocation}
                          onChange={(e) => setProfileLocation(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[16px] leading-[1.5] text-neutral-900 font-medium focus:outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-500 mb-1">
                          Specialties
                        </label>
                        <input
                          type="text"
                          value={profileSpecialties}
                          onChange={(e) => setProfileSpecialties(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[16px] leading-[1.5] text-neutral-900 font-medium focus:outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-500 mb-1">
                          Clients
                        </label>
                        <input
                          type="text"
                          value={profileClients}
                          onChange={(e) => setProfileClients(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[16px] leading-[1.5] text-neutral-900 font-medium focus:outline-none focus:border-neutral-900"
                        />
                      </div>

                      <div>
                        <label className="block text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-500 mb-1">
                          Tone
                        </label>
                        <input
                          type="text"
                          value={profileTone}
                          onChange={(e) => setProfileTone(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-white border border-neutral-200 text-[16px] leading-[1.5] text-neutral-900 font-medium focus:outline-none focus:border-neutral-900"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[13px] md:text-[14px] leading-[1.4] shadow-sm cursor-pointer transition-all"
                    >
                      Save profile changes
                    </button>
                  </div>

                  {/* Right: Brand Kit + Synced Photos matching screenshot 5 */}
                  <div className="lg:col-span-5 space-y-5">
                    <div className="p-5 rounded-2xl bg-neutral-50/70 border border-neutral-200/80">
                      <div className="text-[12px] md:text-[14px] leading-[1.4] font-bold uppercase tracking-wider text-neutral-400 mb-3">
                        YOUR BRAND KIT
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-[#1b2533] text-white font-bold text-[13px] flex items-center justify-center shadow-sm">
                          {client.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')}
                        </div>
                        <div className="flex items-center gap-2">
                          {client.brandColors.map((hex, i) => (
                            <span
                              key={i}
                              style={{ backgroundColor: hex }}
                              className="w-7 h-7 rounded-full border border-neutral-300 shadow-xs"
                              title={hex}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-5 rounded-2xl bg-neutral-50/70 border border-neutral-200/80">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-[12px] md:text-[14px] leading-[1.4] font-bold uppercase tracking-wider text-neutral-400">
                          YOUR PHOTOS ({client.photos.length})
                        </div>
                        <button
                          type="button"
                          onClick={() => showNotification('Photo uploader opened!')}
                          className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-lime-700 hover:underline cursor-pointer"
                        >
                          + Add photos
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {client.photos.map((img, i) => (
                          <img
                            key={i}
                            src={img}
                            alt={`Brand asset ${i + 1}`}
                            className="aspect-square rounded-xl object-cover border border-neutral-200"
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 3: POST IDEAS */}
            {activeTab === 'Post ideas' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 mb-6">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      Post ideas for {client.city}
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Fresh weekly formats tailored to {client.specialties}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {postIdeasList.map((idea, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/90 flex gap-4 items-center"
                    >
                      <img
                        src={idea.image}
                        alt={idea.title}
                        className="w-20 h-24 rounded-xl object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="inline-block px-2 py-0.5 rounded-full text-[11px] font-bold bg-lime-100 text-lime-800 mb-1">
                          {idea.type}
                        </span>
                        <h4 className="text-[18px] md:text-[19px] lg:text-[20px] leading-[1.4] font-bold text-neutral-900 truncate">
                          {idea.title}
                        </h4>
                        <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500 line-clamp-2 mt-1 mb-2.5">
                          {idea.hook}
                        </p>
                        <button
                          onClick={() => {
                            const freeDay = [4, 11, 18, 25, 31].find(
                              (d) => !clientPosts.some((p) => p.day === d)
                            ) || 25;
                            onAddPost({
                              id: `post-${Date.now()}`,
                              clientId: client.id,
                              day: freeDay,
                              title: idea.title,
                              type: idea.type,
                              status: 'Scheduled',
                              platform: 'Instagram',
                              image: idea.image,
                              caption: idea.hook
                            });
                            showNotification(`Added "${idea.title}" to October ${freeDay}!`);
                          }}
                          className="px-3.5 py-1.5 rounded-full bg-neutral-900 hover:bg-black text-white text-[13px] md:text-[14px] leading-[1.4] font-semibold cursor-pointer transition-colors"
                        >
                          + Add to my calendar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: MY CONTENT */}
            {activeTab === 'My content' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-100 mb-6">
                  <div>
                    <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                      My content library ({clientPosts.length})
                    </h3>
                    <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                      Click any post to review or edit its caption
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {clientPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={() => openPostModal(post)}
                      className="rounded-2xl border border-neutral-200 overflow-hidden bg-neutral-50 hover:shadow-md transition-all cursor-pointer group"
                    >
                      <div className="aspect-[4/5] relative overflow-hidden">
                        <img
                          src={post.image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/60 text-white backdrop-blur-xs">
                          Oct {post.day}
                        </div>
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime-400 text-neutral-950">
                          {post.platform}
                        </div>
                      </div>
                      <div className="p-3">
                        <div className="text-[13px] md:text-[14px] leading-[1.4] font-bold text-neutral-900 truncate">
                          {post.title}
                        </div>
                        <div className="text-[12px] text-neutral-500 truncate mt-0.5">
                          {post.caption}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: MY ACCOUNTS */}
            {activeTab === 'My accounts' && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6">
                  <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                    Connected social accounts
                  </h3>
                  <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                    ALIAS automatically formats and publishes approved posts to these channels
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      key: 'instagram',
                      label: 'Instagram Business',
                      icon: <InstagramIcon size={18} />,
                      bg: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white'
                    },
                    {
                      key: 'facebook',
                      label: 'Facebook Page',
                      icon: <FacebookIcon size={18} />,
                      bg: 'bg-[#1877F2] text-white'
                    },
                    {
                      key: 'linkedin',
                      label: 'LinkedIn Profile',
                      icon: <LinkedinIcon size={18} />,
                      bg: 'bg-[#0A66C2] text-white'
                    },
                    {
                      key: 'google',
                      label: 'Google Business Profile',
                      icon: <GoogleIcon size={18} />,
                      bg: 'bg-white border border-neutral-200'
                    }
                  ].map((item) => {
                    const info = client.connectedAccounts[item.key];
                    return (
                      <div
                        key={item.key}
                        className="p-5 rounded-2xl bg-neutral-50 border border-neutral-200 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bg}`}
                          >
                            {item.icon}
                          </div>
                          <div>
                            <h4 className="text-[18px] md:text-[19px] lg:text-[20px] leading-[1.4] font-bold text-neutral-900">
                              {item.label}
                            </h4>
                            <div className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                              {info.handle} • {info.followers}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-[12px] font-bold ${
                            info.connected
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {info.connected ? '✓ Connected' : 'Connect'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 6 & 7: PHOTO EDITING & VIDEO TOURS */}
            {(activeTab === 'Photo editing' || activeTab === 'Video tours') && (
              <div>
                <div className="pb-4 border-b border-neutral-100 mb-6">
                  <h3 className="text-[21px] md:text-[22px] lg:text-[26px] leading-[1.35] font-bold text-neutral-900">
                    {activeTab} Studio
                  </h3>
                  <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-500">
                    {activeTab === 'Photo editing'
                      ? 'Automatic sky replacement, twilight conversion, and brand color grading for your listing photos.'
                      : 'Turn listing walkthrough clips into captioned Instagram Reels with trending audio.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {client.photos.slice(0, 3).map((photo, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-50"
                    >
                      <div className="aspect-[4/3] relative">
                        <img src={photo} alt="Listing" className="w-full h-full object-cover" />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-lime-400 text-neutral-950">
                          {activeTab === 'Photo editing' ? 'Enhanced HDR' : 'Reel Ready (0:28)'}
                        </span>
                      </div>
                      <div className="p-3.5 flex items-center justify-between">
                        <span className="text-[13px] md:text-[14px] leading-[1.4] font-semibold text-neutral-800">
                          Listing Asset #{idx + 1}
                        </span>
                        <button
                          onClick={() => showNotification(`${activeTab} preset applied!`)}
                          className="text-[13px] font-bold text-neutral-900 hover:text-lime-700 cursor-pointer"
                        >
                          Use in post →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Post Inspection & Edit Modal */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl relative">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-lime-100 text-lime-800">
                {selectedPost.type}
              </span>
              <span className="text-[13px] text-neutral-500">
                October {selectedPost.day}, 2026 • {selectedPost.platform}
              </span>
            </div>

            <div className="aspect-video rounded-xl overflow-hidden mb-4">
              <img
                src={selectedPost.image}
                alt={selectedPost.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3 mb-5">
              <div>
                <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                  Post Headline
                </label>
                <input
                  type="text"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[16px] font-bold text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div>
                <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                  Caption
                </label>
                <textarea
                  rows={3}
                  value={editingCaption}
                  onChange={(e) => setEditingCaption(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[14px] leading-[1.4] text-neutral-700 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => setSelectedPost(null)}
                className="px-4 py-2 rounded-full bg-neutral-100 text-neutral-700 text-[13px] md:text-[14px] font-semibold hover:bg-neutral-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSavePostChanges}
                className="px-5 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 text-[13px] md:text-[14px] font-bold cursor-pointer shadow-sm"
              >
                Save & Approve Post
              </button>
            </div>
          </div>
        </div>
      )}

      {/* "Add Your Idea" Modal when clicking an empty date */}
      {ideaDay && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl relative">
            <button
              onClick={() => setIdeaDay(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[12px] font-bold bg-lime-100 text-lime-800">
                October {ideaDay}, 2026
              </span>
              <span className="text-[13px] text-neutral-500">New Post Idea</span>
            </div>

            <h3 className="text-[21px] md:text-[22px] font-bold text-neutral-900 mb-1">
              Add your idea
            </h3>
            <p className="text-[13px] md:text-[14px] text-neutral-500 mb-4">
              Tell us what you want to share on October {ideaDay}—our studio will design and write it for you.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ideaTitle.trim()) return;
                const fallbackPhoto =
                  client.photos[0] ||
                  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=500&q=80';
                onAddPost({
                  id: `post-${Date.now()}`,
                  clientId: client.id,
                  day: ideaDay,
                  title: ideaTitle.trim(),
                  type: ideaType,
                  status: 'Needs Review',
                  platform: ideaPlatform,
                  image: fallbackPhoto,
                  caption:
                    ideaNotes.trim() ||
                    `Custom post requested by ${client.name} for October ${ideaDay}.`
                });
                setIdeaDay(null);
                showNotification(
                  `Added your idea for October ${ideaDay}! Sent to ESTATE DASHBOARD for design.`
                );
              }}
              className="space-y-3.5"
            >
              <div>
                <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                  Topic or Listing Headline
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. New Listing on Barton Springs Rd / Open House"
                  value={ideaTitle}
                  onChange={(e) => setIdeaTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-[15px] font-semibold text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                    Format
                  </label>
                  <select
                    value={ideaType}
                    onChange={(e) => setIdeaType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[14px] font-medium text-neutral-900"
                  >
                    <option>Client Idea</option>
                    <option>Just Listed</option>
                    <option>Sold Feature</option>
                    <option>Reel Vlog</option>
                    <option>Market Tip</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                    Platform
                  </label>
                  <select
                    value={ideaPlatform}
                    onChange={(e) => setIdeaPlatform(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-neutral-200 text-[14px] font-medium text-neutral-900"
                  >
                    <option>Instagram</option>
                    <option>Facebook</option>
                    <option>LinkedIn</option>
                    <option>Google Business</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-bold uppercase text-neutral-400 mb-1">
                  Notes or Key Details for ALIAS Studio
                </label>
                <textarea
                  rows={3}
                  placeholder="Include price, beds/baths, neighborhood highlights, or talking points..."
                  value={ideaNotes}
                  onChange={(e) => setIdeaNotes(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-neutral-200 text-[14px] leading-[1.4] text-neutral-700 focus:outline-none focus:border-neutral-900"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setIdeaDay(null)}
                  className="px-4 py-2 rounded-full bg-neutral-100 text-neutral-700 text-[13px] font-semibold hover:bg-neutral-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 text-[13px] md:text-[14px] font-bold cursor-pointer shadow-sm"
                >
                  Add Idea to Oct {ideaDay} →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
