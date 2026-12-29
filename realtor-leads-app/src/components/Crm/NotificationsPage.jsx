import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  Sparkles,
  FileText,
  CheckCheck,
  ArrowUpRight,
  Megaphone,
} from 'lucide-react';

function formatRelativeTime(iso) {
  if (!iso) return '';
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function parseCustomNotification(body = '') {
  const match = String(body).match(/^\[NOTIFY:([^\]]+)\]\s*\n?([\s\S]*)$/);
  if (match) {
    return { title: match[1].trim(), message: match[2].trim() };
  }
  return { title: 'Notification from ALIAS Estates', message: String(body).trim() };
}

export default function NotificationsPage({
  messages = [],
  calendarPosts = [],
  contentItems = [],
  documents = [],
  lastSeenAt = 0,
  onMarkAllRead,
  isActive = true,
}) {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (isActive && onMarkAllRead) onMarkAllRead();
  }, [isActive, onMarkAllRead]);

  const notifications = useMemo(() => {
    const list = [];

    for (const m of messages) {
      if (m.sender_role !== 'ADMIN') continue;
      const parsed = parseCustomNotification(m.body);
      const ts = new Date(m.created_at || Date.now()).getTime();
      list.push({
        id: `msg-${m.id}`,
        category: 'alerts',
        title: parsed.title,
        body: parsed.message,
        time: m.created_at,
        ts,
        unread: !m.is_read,
        icon: Megaphone,
        accent: 'bg-[#FF184C]/10 text-[#FF184C]',
        to: null,
      });
    }

    for (const post of calendarPosts) {
      const rawDate = post.updated_at || post.created_at || post.scheduled_date;
      const ts = new Date(rawDate || Date.now()).getTime();
      const statusLabel =
        post.status === 'POSTED'
          ? 'Posted'
          : post.status === 'APPROVED'
          ? 'Approved'
          : 'New Post Scheduled';
      list.push({
        id: `cal-${post.id}`,
        category: 'posts',
        title: `${statusLabel}: ${post.title || post.topic || 'Calendar Post'}`,
        body: `${post.platform || 'Instagram'}${post.scheduled_date ? ` • ${post.scheduled_date}` : ''}`,
        time: rawDate,
        ts,
        unread: ts > lastSeenAt,
        icon: CalendarDays,
        accent: 'bg-sky-50 text-sky-600',
        to: '/app/calendar',
      });
    }

    for (const item of contentItems) {
      const rawDate = item.updated_at || item.created_at || item.target_date;
      const ts = new Date(rawDate || Date.now()).getTime();
      list.push({
        id: `cnt-${item.id}`,
        category: 'posts',
        title: `New Content: ${item.title || 'Reel / Script'}`,
        body: `${item.format || 'Reel'}${item.status ? ` • ${item.status}` : ''}`,
        time: rawDate,
        ts,
        unread: ts > lastSeenAt,
        icon: Sparkles,
        accent: 'bg-amber-50 text-amber-600',
        to: '/app/content',
      });
    }

    for (const doc of documents) {
      const rawDate = doc.updated_at || doc.created_at;
      const ts = new Date(rawDate || Date.now()).getTime();
      list.push({
        id: `doc-${doc.id}`,
        category: 'docs',
        title: `${doc.doc_type || 'Document'} Updated`,
        body: `${doc.title || doc.doc_type || 'Document'}${doc.status ? ` • ${doc.status}` : ''}`,
        time: rawDate,
        ts,
        unread: ts > lastSeenAt,
        icon: FileText,
        accent: 'bg-emerald-50 text-emerald-600',
        to: '/app/proposal',
      });
    }

    return list.sort((a, b) => (b.ts || 0) - (a.ts || 0));
  }, [messages, calendarPosts, contentItems, documents, lastSeenAt]);

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  const filterTabs = [
    { id: 'all', label: 'All' },
    { id: 'alerts', label: 'Announcements' },
    { id: 'posts', label: 'Posts & Content' },
    { id: 'docs', label: 'Docs' },
  ];

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Notifications <span className="font-playfair-accent">&amp; Updates</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            New posts, content drops, and direct updates from ALIAS Estates.
          </p>
        </div>
        {onMarkAllRead && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:border-[#FF184C] hover:text-[#FF184C] transition shrink-0 cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark read
          </button>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
              filter === tab.id
                ? 'bg-[#FF184C] text-white shadow-xs'
                : 'bg-white border border-gray-200 text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="liquid-glass-card rounded-2xl p-10 text-center space-y-2">
          <div className="float-soft w-11 h-11 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center mx-auto">
            <Bell className="w-5 h-5" />
          </div>
          <div className="text-sm font-semibold text-gray-800">No notifications yet</div>
          <p className="text-xs text-gray-500">
            When ALIAS Estates posts new content or sends you an update, it will appear here.
          </p>
        </div>
      ) : (
        <div className="stagger-children space-y-2.5">
          {filtered.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                onClick={() => item.to && navigate(item.to)}
                className={`liquid-glass-card glass-interactive rounded-2xl p-4 flex items-start gap-3.5 transition ${
                  item.to ? 'cursor-pointer hover:border-[#FF184C]/30 active:scale-[0.99]' : ''
                } ${item.unread ? 'ring-1 ring-[#FF184C]/25' : ''}`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${item.accent} ${item.unread ? 'pulse-ring' : ''}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-sm font-semibold text-gray-900 leading-snug">
                      {item.title}
                    </div>
                    <span className="text-[11px] text-gray-400 whitespace-nowrap shrink-0">
                      {formatRelativeTime(item.time)}
                    </span>
                  </div>
                  {item.body && (
                    <p className="text-xs text-gray-600 mt-1 whitespace-pre-line leading-relaxed">
                      {item.body}
                    </p>
                  )}
                </div>
                {item.to && (
                  <ArrowUpRight className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
