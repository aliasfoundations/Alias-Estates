import React from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Sparkles, FileText, MessageSquare, ArrowRight } from 'lucide-react';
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
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Welcome back, <span className="font-playfair-accent">{realtor?.full_name?.split(' ')[0]}</span>
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-gray-400">
            {realtor?.city_market || realtor?.brokerage || 'ALIAS Estates'}
          </p>
        </div>
        <Link
          to="/app/calendar"
          className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF184C] hover:text-[#E01442]"
        >
          Calendar
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Minimalistic 2x2 KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          to="/app/calendar"
          className="bg-white border border-gray-200/80 hover:border-gray-300 rounded-2xl p-4 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-gray-400">
            <span>Posts</span>
            <CalendarDays className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tracking-tight text-gray-900">
              {calendarPosts.length}
            </span>
            <span className="text-[11px] text-gray-400">{approvedCount} approved</span>
          </div>
        </Link>

        <Link
          to="/app/content"
          className="bg-white border border-gray-200/80 hover:border-gray-300 rounded-2xl p-4 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-gray-400">
            <span>Content</span>
            <Sparkles className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span className="text-2xl font-semibold tracking-tight text-gray-900">
              {readyContentCount}
            </span>
            <span className="text-[11px] text-gray-400">ready</span>
          </div>
        </Link>

        <Link
          to="/app/proposal"
          className="bg-white border border-gray-200/80 hover:border-gray-300 rounded-2xl p-4 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-gray-400">
            <span>Docs</span>
            <FileText className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between gap-2">
            <span className="text-lg sm:text-xl font-semibold tracking-tight text-gray-900 truncate">
              {proposal?.status || 'Pending'}
            </span>
            <span className="text-[11px] text-gray-400 shrink-0">{invoice?.status || 'Unpaid'}</span>
          </div>
        </Link>

        <Link
          to="/app/inbox"
          className="bg-white border border-gray-200/80 hover:border-gray-300 rounded-2xl p-4 transition"
        >
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-gray-400">
            <span>Inbox</span>
            <MessageSquare className="w-3.5 h-3.5 text-gray-400" />
          </div>
          <div className="mt-2.5 flex items-baseline justify-between">
            <span
              className={`text-2xl font-semibold tracking-tight ${
                unreadMessages > 0 ? 'text-[#FF184C]' : 'text-gray-900'
              }`}
            >
              {unreadMessages}
            </span>
            <span className="text-[11px] text-gray-400">unread</span>
          </div>
        </Link>
      </div>

      {/* Upcoming Content + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-gray-200/80 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Upcoming Content</h2>
            <Link
              to="/app/calendar"
              className="text-xs font-medium text-[#FF184C] hover:text-[#E01442]"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {calendarPosts.length === 0 ? (
              <div className="px-4 sm:px-5 py-8 text-center text-xs text-gray-400">
                No upcoming posts scheduled.
              </div>
            ) : (
              calendarPosts.slice(0, 4).map((post) => (
                <Link
                  key={post.id}
                  to="/app/calendar"
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-gray-50/70 transition"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900 truncate">{post.title}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      Oct {post.day} · {post.platform}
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

        <div className="bg-white border border-gray-200/80 rounded-2xl overflow-hidden">
          <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100">
            <h2 className="text-sm font-semibold text-gray-900">Shortcuts</h2>
          </div>

          <div className="divide-y divide-gray-100">
            <Link
              to="/app/proposal"
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Proposal, Contract &amp; Invoice</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
            <Link
              to="/app/inbox"
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Message ALIAS Team</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
            <Link
              to="/app/settings"
              className="px-4 sm:px-5 py-3.5 flex items-center justify-between text-xs font-medium text-gray-700 hover:bg-gray-50/70 transition"
            >
              <span>Socials &amp; Contact Info</span>
              <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
