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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Welcome back, <span className="font-playfair-accent">{realtor?.full_name?.split(' ')[0]}</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Your private ALIAS Estates Client CRM for {realtor?.city_market || 'your market'}.
          </p>
        </div>
        <Link
          to="/app/calendar"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#FF184C] hover:text-[#E01442]"
        >
          Open Content Calendar
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Top KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
            <span>Scheduled Posts</span>
            <CalendarDays className="w-4 h-4 text-[#FF184C]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-gray-900">
            <span className="font-playfair-accent">{calendarPosts.length}</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">{approvedCount} approved / posted</p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
            <span>Content For You</span>
            <Sparkles className="w-4 h-4 text-[#FF184C]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-gray-900">
            <span className="font-playfair-accent">{readyContentCount}</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">Custom reels, scripts &amp; carousels</p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
            <span>Proposal &amp; Contract</span>
            <FileText className="w-4 h-4 text-[#FF184C]" />
          </div>
          <div className="mt-3 text-2xl font-bold text-gray-900">
            <span className="font-playfair-accent">{proposal?.status || 'Pending'}</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Contract: {contract?.status || 'Pending'} • Invoice: {invoice?.status || 'Unpaid'}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5">
          <div className="flex items-center justify-between text-xs font-medium uppercase tracking-wider text-gray-500">
            <span>Message Inbox</span>
            <MessageSquare className="w-4 h-4 text-[#FF184C]" />
          </div>
          <div className="mt-3 text-3xl font-bold text-gray-900">
            <span className="font-playfair-accent">{unreadMessages}</span>
          </div>
          <p className="mt-1 text-xs text-gray-400">Unread messages from ALIAS</p>
        </div>
      </div>

      {/* Upcoming Content + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-white border border-[#E5E7EB] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Upcoming Content Calendar</h2>
            <Link
              to="/app/calendar"
              className="text-xs font-medium text-[#FF184C] hover:text-[#E01442]"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {calendarPosts.slice(0, 4).map((post) => (
              <div key={post.id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-gray-400">
                    Oct {post.day} • {post.platform}
                  </div>
                  <div className="text-sm font-semibold text-gray-900 truncate">{post.title}</div>
                </div>
                <span className="shrink-0 text-[11px] font-medium px-2.5 py-1 rounded-full bg-gray-100 text-gray-700">
                  {post.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-base font-bold text-gray-900">Client Shortcuts</h2>
            <p className="text-xs text-gray-500">
              Review your Proposal, Contract, Invoice, or message ALIAS directly.
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/app/proposal"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFAFA] hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
            >
              <span>Proposal, Contract &amp; Invoice</span>
              <ArrowRight className="w-4 h-4 text-[#FF184C]" />
            </Link>
            <Link
              to="/app/inbox"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFAFA] hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
            >
              <span>Open Message Inbox</span>
              <ArrowRight className="w-4 h-4 text-[#FF184C]" />
            </Link>
            <Link
              to="/app/settings"
              className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#FAFAFA] hover:bg-gray-100 text-xs font-semibold text-gray-800 transition"
            >
              <span>Update Socials &amp; Contact Info</span>
              <ArrowRight className="w-4 h-4 text-[#FF184C]" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
