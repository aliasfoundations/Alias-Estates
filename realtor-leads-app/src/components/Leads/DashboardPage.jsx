import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Sparkles, FileText, MessageSquare, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function DashboardPage({
  calendarPosts = [],
  contentItems = [],
  documents = [],
  messages = [],
}) {
  const { realtor } = useAuth();

  const approvedCount = calendarPosts.filter(
    (p) => p.status === 'Approved' || p.status === 'Posted'
  ).length;
  const readyContentCount = contentItems.filter(
    (c) => c.status === 'Ready to Post' || c.status === 'Approved'
  ).length;
  const unreadMessages = messages.filter(
    (m) => m.sender_role === 'ADMIN' && !m.is_read
  ).length;
  const proposal = documents.find((d) => d.doc_type === 'PROPOSAL');
  const contract = documents.find((d) => d.doc_type === 'CONTRACT');
  const invoice = documents.find((d) => d.doc_type === 'INVOICE');

  return (
    <div className="space-y-4">
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-3 py-1">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            to="/app/settings"
            className="w-11 h-11 rounded-full bg-[#111827] text-white text-xs font-semibold flex items-center justify-center overflow-hidden shrink-0 shadow-[0_4px_12px_rgba(17,24,39,0.15)]"
            title="Profile & Settings"
          >
            {realtor?.avatar_url ? (
              <img src={realtor.avatar_url} alt={realtor.full_name} className="w-full h-full object-cover" />
            ) : (
              (realtor?.full_name || 'AE')
                .split(' ')
                .map((n) => n[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()
            )}
          </Link>
          <h1 className="text-[22px] sm:text-3xl font-bold tracking-tight text-gray-900 truncate">
            Welcome back,{' '}
            <span className="font-playfair-accent">{realtor?.full_name?.split(' ')[0]}</span>
          </h1>
        </div>

        <Link
          to="/app/inbox"
          aria-label="Open Inbox"
          className="relative w-10 h-10 rounded-full bg-white border border-gray-200/90 shadow-[0_2px_10px_rgba(17,24,39,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] flex items-center justify-center text-gray-700 hover:border-gray-300 transition shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          {unreadMessages > 0 && (
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF184C]" />
          )}
        </Link>
      </div>

      {/* Beveled Pill Filter Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
        <span className="px-4 py-1.5 rounded-full text-xs font-semibold bg-[#FF184C] text-white shadow-[0_6px_16px_-4px_rgba(255,24,76,0.45)] shrink-0">
          Overview
        </span>
        <Link
          to="/app/calendar"
          className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition shrink-0"
        >
          Calendar
        </Link>
        <Link
          to="/app/content"
          className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition shrink-0"
        >
          Content
        </Link>
        <Link
          to="/app/proposal"
          className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition shrink-0"
        >
          Docs
        </Link>
        <Link
          to="/app/settings"
          className="px-4 py-1.5 rounded-full text-xs font-medium bg-white border border-gray-200/80 text-gray-600 shadow-[0_2px_6px_rgba(17,24,39,0.03),inset_0_1px_0_rgba(255,255,255,0.9)] hover:text-gray-900 transition shrink-0"
        >
          Settings
        </Link>
      </div>

      {/* ALIAS Bento 2x2 Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <Link
          to="/app/calendar"
          className="rounded-[24px] p-4 sm:p-5 bg-gradient-to-br from-[#FF184C] to-[#E01442] text-white border border-white/15 shadow-[0_12px_28px_-8px_rgba(255,24,76,0.42),inset_0_1px_0_rgba(255,255,255,0.28)] flex flex-col justify-between min-h-[132px] active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between text-xs font-medium text-white/85">
            <span>Posts</span>
            <ArrowUpRight className="w-4 h-4 text-white/80" />
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                {calendarPosts.length}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/20 text-white">
                {approvedCount} ok
              </span>
            </div>
            <div className="text-xs text-white/80 mt-1">Content Calendar</div>
          </div>
        </Link>

        <Link
          to="/app/content"
          className="rounded-[24px] p-4 sm:p-5 bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between min-h-[132px] active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between text-xs font-medium text-gray-500">
            <span>Content</span>
            <ArrowUpRight className="w-4 h-4 text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 leading-none">
                {readyContentCount}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-rose-50 text-[#FF184C]">
                ready
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-1">Reels &amp; scripts</div>
          </div>
        </Link>

        <Link
          to="/app/proposal"
          className="rounded-[24px] p-4 sm:p-5 bg-[#111827] text-white border border-white/10 shadow-[0_10px_24px_-6px_rgba(17,24,39,0.28),inset_0_1px_0_rgba(255,255,255,0.12)] flex flex-col justify-between min-h-[132px] active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between text-xs font-medium text-gray-300">
            <span>Docs</span>
            <ArrowUpRight className="w-4 h-4 text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="text-xl sm:text-2xl font-bold tracking-tight leading-none truncate">
              {proposal?.status || 'Pending'}
            </div>
            <div className="text-xs text-gray-400 mt-1.5">
              Invoice: {invoice?.status || 'Unpaid'}
            </div>
          </div>
        </Link>

        <Link
          to="/app/inbox"
          className="rounded-[24px] p-4 sm:p-5 bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] flex flex-col justify-between min-h-[132px] active:scale-[0.98] transition"
        >
          <div className="flex items-center justify-between text-xs font-medium text-gray-500">
            <span>Inbox</span>
            <ArrowUpRight className="w-4 h-4 text-gray-400" />
          </div>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <span
                className={`text-2xl sm:text-3xl font-bold tracking-tight leading-none ${
                  unreadMessages > 0 ? 'text-[#FF184C]' : 'text-gray-900'
                }`}
              >
                {unreadMessages}
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                unread
              </span>
            </div>
            <div className="text-xs text-gray-400 mt-1">ALIAS Team</div>
          </div>
        </Link>
      </div>

      {/* Upcoming Content + Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-[24px] bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Upcoming Content</h2>
            <Link
              to="/app/calendar"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#FF184C] hover:text-[#E01442]"
            >
              View all
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {calendarPosts.length === 0 ? (
              <div className="px-5 py-8 text-center text-xs text-gray-400">
                No upcoming posts scheduled.
              </div>
            ) : (
              calendarPosts.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  to="/app/calendar"
                  className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/70 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#FF184C] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{post.title}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        Oct {post.day} · {post.platform}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-600">
                    {post.status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-[24px] bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04),inset_0_1px_0_rgba(255,255,255,0.95)] overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Shortcuts</h2>
          </div>

          <div className="divide-y divide-gray-100">
            <Link
              to="/app/proposal"
              className="px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Proposal, Contract &amp; Invoice</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
            <Link
              to="/app/inbox"
              className="px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Message ALIAS Team</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
            <Link
              to="/app/settings"
              className="px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Socials &amp; Contact Info</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
