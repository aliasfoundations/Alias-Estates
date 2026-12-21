import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Send, MessageSquare, X, Mail, Phone, MapPin, Building2, Globe } from 'lucide-react';
import { api } from '../../lib/apiClient';

function getInitials(name = '') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'A';
}

function renderMessageBody(body, isMine, mode, navigate) {
  const text = String(body || '');
  const tokens = text.split(/(https?:\/\/[^\s]+|\bDocs tab\b|\bInbox tab\b)/g);
  return tokens.map((part, i) => {
    if (/^https?:\/\/[^\s]+$/.test(part)) {
      const appMatch = part.match(/^https?:\/\/(?:www\.)?aliasestates\.site\/crm(\/app(?:\/[^\s]*)?)$/i);
      if (mode === 'client' && appMatch) {
        return (
          <button
            key={i}
            type="button"
            onClick={() => navigate(appMatch[1])}
            className={`underline font-semibold cursor-pointer ${
              isMine ? 'text-white' : 'text-[#FF184C]'
            }`}
          >
            {appMatch[1].includes('proposal') ? 'Docs tab' : 'Open tab'}
          </button>
        );
      }
      return (
        <a
          key={i}
          href={part}
          className={`underline font-medium break-all ${
            isMine ? 'text-white' : 'text-[#FF184C]'
          }`}
        >
          {part}
        </a>
      );
    }
    if (mode === 'client' && part === 'Docs tab') {
      return (
        <button
          key={i}
          type="button"
          onClick={() => navigate('/app/proposal')}
          className={`underline font-semibold cursor-pointer ${
            isMine ? 'text-white' : 'text-[#FF184C]'
          }`}
        >
          Docs tab
        </button>
      );
    }
    if (mode === 'client' && part === 'Inbox tab') {
      return (
        <button
          key={i}
          type="button"
          onClick={() => navigate('/app/inbox')}
          className={`underline font-semibold cursor-pointer ${
            isMine ? 'text-white' : 'text-[#FF184C]'
          }`}
        >
          Inbox tab
        </button>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export default function InboxPage({ mode = 'client', initialPeerId = null, refreshKey = 0, onUnreadChange }) {
  const navigate = useNavigate();
  const [contacts, setContacts] = useState([]);
  const [selectedId, setSelectedId] = useState(initialPeerId || null);
  const [mobileShowChat, setMobileShowChat] = useState(Boolean(initialPeerId));
  const [profilePeer, setProfilePeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [keyboardHeight, setKeyboardHeight] = useState(null);
  const inputFocusedRef = useRef(false);
  const messagesBoxRef = useRef(null);

  const syncKeyboardViewport = useCallback(() => {
    if (window.innerWidth >= 1024) {
      setKeyboardHeight(null);
      document.body.classList.remove('keyboard-open');
      return;
    }
    const vv = window.visualViewport;
    const vh = vv ? vv.height : window.innerHeight;
    if (inputFocusedRef.current) {
      document.body.classList.add('keyboard-open');
      setKeyboardHeight(Math.max(200, Math.round(vh - 76)));
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        if (messagesBoxRef.current) {
          messagesBoxRef.current.scrollTop = messagesBoxRef.current.scrollHeight;
        }
      });
    } else {
      document.body.classList.remove('keyboard-open');
      setKeyboardHeight(null);
    }
  }, []);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    vv.addEventListener('resize', syncKeyboardViewport);
    vv.addEventListener('scroll', syncKeyboardViewport);
    return () => {
      vv.removeEventListener('resize', syncKeyboardViewport);
      vv.removeEventListener('scroll', syncKeyboardViewport);
      document.body.classList.remove('keyboard-open');
    };
  }, [syncKeyboardViewport]);

  const handleInputFocus = () => {
    inputFocusedRef.current = true;
    syncKeyboardViewport();
    setTimeout(syncKeyboardViewport, 120);
    setTimeout(syncKeyboardViewport, 320);
  };

  const handleInputBlur = () => {
    inputFocusedRef.current = false;
    setTimeout(() => {
      if (!inputFocusedRef.current) {
        syncKeyboardViewport();
      }
    }, 80);
  };

  const loadContacts = useCallback(async () => {
    try {
      const res = await api.dm.contacts();
      const list = res.contacts || [];
      setContacts(list);
      onUnreadChange?.(list.reduce((sum, c) => sum + (c.unreadCount || 0), 0));
      setSelectedId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        if (initialPeerId && list.some((c) => c.id === initialPeerId)) return initialPeerId;
        return list[0]?.id || null;
      });
    } catch {
      // ignore transient errors
    } finally {
      setLoadingContacts(false);
    }
  }, [initialPeerId, onUnreadChange]);

  const loadThread = useCallback(async (peerId) => {
    if (!peerId) return;
    try {
      const res = await api.dm.getMessages(peerId);
      setMessages(res.messages || []);
      setContacts((prev) =>
        prev.map((c) => (c.id === peerId ? { ...c, unreadCount: 0 } : c))
      );
    } catch {
      // ignore transient errors
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts, refreshKey]);

  useEffect(() => {
    if (selectedId) {
      loadThread(selectedId);
    }
  }, [selectedId, refreshKey, loadThread]);

  useEffect(() => {
    const el = messagesBoxRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [messages.length, selectedId]);

  const handleSelectContact = (peerId) => {
    setSelectedId(peerId);
    setMobileShowChat(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedId || !draft.trim() || sending) return;
    setSending(true);
    try {
      await api.dm.sendMessage(selectedId, draft.trim());
      setDraft('');
      await Promise.all([loadThread(selectedId), loadContacts()]);
    } finally {
      setSending(false);
    }
  };

  const selectedPeer = contacts.find((c) => c.id === selectedId) || null;
  const filteredContacts = contacts.filter((c) =>
    `${c.full_name} ${c.email} ${c.city_market || ''}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <div
      style={keyboardHeight ? { height: `${keyboardHeight}px` } : undefined}
      className="flex flex-col gap-2.5 h-[calc(100dvh-max(0.75rem,env(safe-area-inset-top,0.75rem))-max(0.75rem,env(safe-area-inset-bottom,0px))-8.75rem)] lg:h-auto lg:block lg:space-y-4 max-w-5xl"
    >
      <div className={`${mobileShowChat ? 'hidden lg:block' : 'block'} shrink-0`}>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
          {mode === 'admin' ? 'Admin ' : 'Message '}
          <span className="font-playfair-accent">Inbox</span>
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-gray-500">
          {mode === 'admin'
            ? 'Direct messages with clients and team admins.'
            : 'Choose Bruce or Deja to message directly.'}
        </p>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-2xl sm:rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-3 flex-1 min-h-0 lg:h-[580px]">
        {/* Left: Instagram-style Conversation List */}
        <div
          className={`border-r border-gray-100 flex flex-col min-h-0 ${
            mobileShowChat ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-gray-100">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search messages..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-gray-100 text-xs sm:text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
            {loadingContacts ? (
              <div className="p-6 text-center text-xs text-gray-400">Loading conversations...</div>
            ) : filteredContacts.length === 0 ? (
              <div className="p-6 text-center text-xs text-gray-400">No contacts found.</div>
            ) : (
              filteredContacts.map((c) => {
                const active = selectedId === c.id;
                const isAdminContact = c.role === 'ADMIN';
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectContact(c.id)}
                    className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition cursor-pointer ${
                      active ? 'bg-rose-50/70' : 'hover:bg-gray-50'
                    }`}
                  >
                    <span
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        e.stopPropagation();
                        setProfilePeer(c);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.stopPropagation();
                          setProfilePeer(c);
                        }
                      }}
                      title={`View ${c.full_name}'s profile`}
                      className={`w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden shrink-0 cursor-pointer hover:ring-2 hover:ring-[#FF184C]/40 transition ${
                        isAdminContact
                          ? 'bg-gray-900 text-white'
                          : 'bg-[#FF184C] text-white'
                      }`}
                    >
                      {c.avatar_url ? (
                        <img src={c.avatar_url} alt={c.full_name} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(c.full_name)
                      )}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-gray-900 truncate">
                          {c.full_name}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                            isAdminContact
                              ? 'bg-gray-900 text-white'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {isAdminContact ? 'Admin' : 'Client'}
                        </span>
                      </div>
                      <div className="text-xs text-gray-500 truncate mt-0.5">
                        {c.lastMessage || c.city_market || c.email}
                      </div>
                    </div>
                    {c.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-[#FF184C] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {c.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Active DM Thread */}
        <div
          className={`lg:col-span-2 flex flex-col min-h-0 min-w-0 ${
            mobileShowChat ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {selectedPeer ? (
            <>
              <div className="px-3.5 sm:px-5 py-3 border-b border-gray-100 flex items-center gap-3 shrink-0 bg-white">
                <button
                  type="button"
                  onClick={() => setMobileShowChat(false)}
                  className="lg:hidden p-1.5 -ml-1 rounded-full hover:bg-gray-100 text-gray-700 cursor-pointer shrink-0"
                  aria-label="Back to conversations"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setProfilePeer(selectedPeer)}
                  className="flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl py-0.5 -mx-1 px-1 hover:bg-gray-50 transition cursor-pointer"
                  title="View profile details"
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold overflow-hidden shrink-0 ${
                      selectedPeer.role === 'ADMIN'
                        ? 'bg-gray-900 text-white'
                        : 'bg-[#FF184C] text-white'
                    }`}
                  >
                    {selectedPeer.avatar_url ? (
                      <img
                        src={selectedPeer.avatar_url}
                        alt={selectedPeer.full_name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      getInitials(selectedPeer.full_name)
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-gray-900 truncate">
                        {selectedPeer.full_name}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600 shrink-0">
                        {selectedPeer.role === 'ADMIN' ? 'ALIAS Admin' : 'Client'}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 truncate">
                      {selectedPeer.city_market || selectedPeer.email}
                    </div>
                  </div>
                </button>
              </div>

              <div ref={messagesBoxRef} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-[#FAFAFA] min-h-0">
                {messages.length === 0 ? (
                  <div className="text-center text-xs sm:text-sm text-gray-400 py-12">
                    No messages with {selectedPeer.full_name} yet. Say hello below!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMine = Boolean(msg.isMine);
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                      >
                        <div className="text-[11px] font-medium text-gray-400 mb-1 px-1">
                          {isMine ? 'You' : msg.sender_name}
                        </div>
                        <div
                          className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words ${
                            isMine
                              ? 'bg-[#FF184C] text-white rounded-br-sm'
                              : 'bg-white border border-gray-200 text-gray-800 rounded-bl-sm'
                          }`}
                        >
                          {renderMessageBody(msg.body, isMine, mode, navigate)}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <form
                onSubmit={handleSubmit}
                className="p-2.5 sm:p-4 bg-white border-t border-gray-100 flex items-center gap-2 sm:gap-3 w-full max-w-full shrink-0"
              >
                <input
                  type="text"
                  value={draft}
                  onFocus={handleInputFocus}
                  onBlur={handleInputBlur}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={`Message ${selectedPeer.full_name}...`}
                  className="min-w-0 flex-1 px-3.5 sm:px-4 py-2.5 rounded-full border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                />
                <button
                  type="submit"
                  disabled={sending || !draft.trim()}
                  className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white disabled:opacity-50 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-6 text-center">
              <MessageSquare className="w-8 h-8 mb-2 opacity-40" />
              <div className="text-sm font-medium">Select a conversation</div>
            </div>
          )}
        </div>
      </div>

      {/* Contact Profile Modal */}
      {profilePeer && (
        <div
          onClick={() => setProfilePeer(null)}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-gray-100 relative space-y-5"
          >
            <button
              type="button"
              onClick={() => setProfilePeer(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
              aria-label="Close profile"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col items-center text-center pt-1">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center text-xl font-bold overflow-hidden border-2 border-gray-100 shadow-sm ${
                  profilePeer.role === 'ADMIN'
                    ? 'bg-[#111827] text-white'
                    : 'bg-[#FF184C] text-white'
                }`}
              >
                {profilePeer.avatar_url ? (
                  <img
                    src={profilePeer.avatar_url}
                    alt={profilePeer.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(profilePeer.full_name)
                )}
              </div>
              <h2 className="mt-3 text-lg font-bold text-gray-900">{profilePeer.full_name}</h2>
              <span
                className={`mt-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                  profilePeer.role === 'ADMIN'
                    ? 'bg-gray-900 text-white'
                    : 'bg-rose-50 text-[#FF184C]'
                }`}
              >
                {profilePeer.role === 'ADMIN' ? 'ALIAS Admin' : 'Client'}
              </span>
            </div>

            <div className="space-y-2.5 text-xs text-gray-700 bg-[#FAFAFA] rounded-2xl p-4 border border-gray-100">
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-[#FF184C] shrink-0" />
                <span className="truncate">{profilePeer.contact_email || profilePeer.email}</span>
              </div>
              {profilePeer.phone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-3.5 h-3.5 text-[#FF184C] shrink-0" />
                  <a href={`tel:${profilePeer.phone}`} className="hover:underline">
                    {profilePeer.phone}
                  </a>
                </div>
              )}
              {profilePeer.city_market && (
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-[#FF184C] shrink-0" />
                  <span>{profilePeer.city_market}</span>
                </div>
              )}
              {profilePeer.brokerage && (
                <div className="flex items-center gap-2.5">
                  <Building2 className="w-3.5 h-3.5 text-[#FF184C] shrink-0" />
                  <span>{profilePeer.brokerage}</span>
                </div>
              )}
              {profilePeer.instagram_handle && (
                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] font-bold text-[#FF184C] w-3.5 text-center shrink-0">IG</span>
                  <span>{profilePeer.instagram_handle}</span>
                </div>
              )}
              {profilePeer.website_url && (
                <div className="flex items-center gap-2.5">
                  <Globe className="w-3.5 h-3.5 text-[#FF184C] shrink-0" />
                  <a
                    href={
                      profilePeer.website_url.startsWith('http')
                        ? profilePeer.website_url
                        : `https://${profilePeer.website_url}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FF184C] hover:underline truncate"
                  >
                    {profilePeer.website_url}
                  </a>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                handleSelectContact(profilePeer.id);
                setProfilePeer(null);
              }}
              className="w-full py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white transition cursor-pointer"
            >
              Message {profilePeer.full_name.split(' ')[0]}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
