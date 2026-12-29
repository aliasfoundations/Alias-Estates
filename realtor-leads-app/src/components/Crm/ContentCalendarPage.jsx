import React, { useMemo, useState } from 'react';
import { X, CheckCircle2, ChevronLeft, ChevronRight, ExternalLink, FolderOpen } from 'lucide-react';
import { parseCalendarMedia } from '../../lib/calendarMedia';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function ContentCalendarPage({ posts = [], onUpdateStatus, onApproveAll, onOpenRequest }) {
  const [selectedPost, setSelectedPost] = useState(null);
  const [activeWeek, setActiveWeek] = useState(0);

  const slots = useMemo(() => {
    const byDay = new Map();
    for (const p of posts) {
      if (p.day) byDay.set(Number(p.day), p);
    }
    const list = [{ day: null }, { day: null }, { day: null }, { day: null }];
    for (let d = 1; d <= 31; d++) {
      const post = byDay.get(d);
      if (post) {
        list.push({ ...post, hasPost: true });
      } else {
        list.push({ day: d, hasPost: false });
      }
    }
    return list;
  }, [posts]);

  const weeks = useMemo(() => {
    const chunks = [];
    for (let i = 0; i < slots.length; i += 7) {
      const slice = slots.slice(i, i + 7).map((slot, idx) => ({
        ...slot,
        weekday: WEEKDAYS[idx],
      }));
      const validDays = slice.filter((s) => s.day !== null);
      if (validDays.length > 0) {
        const firstDay = validDays[0].day;
        const lastDay = validDays[validDays.length - 1].day;
        chunks.push({
          label: `Week ${chunks.length + 1}`,
          range: `Oct ${firstDay}–${lastDay}`,
          days: slice.filter((s) => s.day !== null),
        });
      }
    }
    return chunks;
  }, [slots]);

  const currentWeek = weeks[activeWeek] || weeks[0];

  const scheduledCount = posts.length;
  const allApproved =
    posts.length > 0 &&
    posts.every((p) => p.status === 'Posted' || p.status === 'Approved');

  return (
    <div className="liquid-glass-card rounded-3xl p-4 sm:p-8 text-neutral-900">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-5 border-b border-neutral-100">
        <div>
          <h1 className="text-[26px] sm:text-[32px] leading-[1.2] font-bold text-neutral-900">
            October 2026
          </h1>
          <p className="text-[13px] leading-[1.4] text-neutral-500 flex items-center gap-1.5 mt-1">
            <span className="pulse-ring w-2 h-2 rounded-full bg-emerald-500" />
            <span>{scheduledCount} posts scheduled • Auto-publishing on</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            className="flex-1 sm:flex-initial px-4 py-2 rounded-full text-[13px] leading-[1.4] font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors cursor-pointer"
          >
            {allApproved ? 'Month approved' : 'All set'}
          </button>
          <button
            type="button"
            onClick={onApproveAll}
            className="flex-1 sm:flex-initial px-5 py-2 rounded-full text-[13px] leading-[1.4] font-bold text-white bg-[#FF184C] hover:bg-[#E01442] shadow-sm shadow-[#FF184C]/25 transition-all cursor-pointer whitespace-nowrap text-center"
          >
            {allApproved ? 'Approved ✓' : 'Approve the month'}
          </button>
        </div>
      </div>

      {/* Mobile Week-by-Week View */}
      <div className="sm:hidden pt-4 space-y-4">
        <div className="liquid-glass-bar flex items-center justify-between gap-2 rounded-2xl p-2">
          <button
            type="button"
            disabled={activeWeek === 0}
            onClick={() => setActiveWeek((w) => Math.max(0, w - 1))}
            className="p-2 rounded-xl bg-white border border-neutral-200 text-neutral-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-center">
            <div className="text-sm font-bold text-neutral-900">{currentWeek?.label}</div>
            <div className="text-xs text-neutral-500">{currentWeek?.range}, 2026</div>
          </div>
          <button
            type="button"
            disabled={activeWeek >= weeks.length - 1}
            onClick={() => setActiveWeek((w) => Math.min(weeks.length - 1, w + 1))}
            className="p-2 rounded-xl bg-white border border-neutral-200 text-neutral-700 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Week Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {weeks.map((wk, idx) => (
            <button
              key={wk.label}
              type="button"
              onClick={() => setActiveWeek(idx)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                activeWeek === idx
                  ? 'bg-[#FF184C] text-white'
                  : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {wk.range}
            </button>
          ))}
        </div>

        {/* Days in Selected Week */}
        <div className="stagger-children space-y-2.5">
          {currentWeek?.days.map((slot) => {
            const isGreen = slot.status === 'Posted' || slot.status === 'Approved';
            const media = parseCalendarMedia(slot.image);
            return (
              <div
                key={`wk-day-${slot.day}`}
                onClick={() => slot.hasPost && setSelectedPost(slot)}
                className={`glass-interactive rounded-2xl border p-3 flex items-center gap-3 transition ${
                  slot.hasPost
                    ? 'bg-white border-neutral-200 hover:border-[#FF184C] cursor-pointer'
                    : 'bg-neutral-50/50 border-neutral-100 opacity-60'
                }`}
              >
                <div className="w-12 shrink-0 text-center">
                  <div className="text-[10px] font-semibold uppercase text-neutral-400">
                    {slot.weekday}
                  </div>
                  <div className="text-lg font-bold text-neutral-900">{slot.day}</div>
                </div>

                {slot.hasPost ? (
                  <>
                    {media.previewImage ? (
                      <img
                        src={media.previewImage}
                        alt={slot.title}
                        className="w-14 h-14 rounded-xl object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-100 flex flex-col items-center justify-center text-[#FF184C] shrink-0 px-1">
                        <FolderOpen className="w-4 h-4" />
                        <span className="text-[8px] font-bold uppercase mt-0.5 truncate max-w-full">
                          {slot.status || 'Posted'}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isGreen ? 'bg-emerald-500' : 'bg-[#FF184C]'
                          }`}
                        />
                        <span className="text-[11px] font-semibold text-neutral-500 truncate">
                          {slot.platform} • {slot.status}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-neutral-900 truncate mt-0.5">
                        {slot.title}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-neutral-400 font-medium">No post scheduled</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Full Month Calendar Grid */}
      <div className="hidden sm:block pt-3 pb-1">
        <div className="grid grid-cols-7 gap-3 text-center text-xs font-semibold text-neutral-400 py-3">
          {WEEKDAYS.map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-3">
          {slots.map((slot, i) => {
            if (!slot.day) {
              return (
                <div
                  key={`empty-${i}`}
                  className="aspect-[4/4.6] rounded-2xl bg-neutral-50/50 border border-neutral-100/50 opacity-40"
                />
              );
            }

            const isGreen = slot.status === 'Posted' || slot.status === 'Approved';
            const media = parseCalendarMedia(slot.image);

            return (
              <div
                key={`day-${slot.day}`}
                onClick={() => slot.hasPost && setSelectedPost(slot)}
                className={`aspect-[4/4.6] rounded-2xl p-2 flex flex-col justify-between border transition-all relative overflow-hidden ${
                  slot.hasPost
                    ? 'bg-neutral-50/70 border-neutral-200/80 hover:border-[#FF184C] hover:shadow-md cursor-pointer group'
                    : 'bg-neutral-50/30 border-neutral-100 text-neutral-300'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-semibold text-neutral-500">
                  <span>{slot.day}</span>
                  {slot.hasPost && (
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isGreen ? 'bg-emerald-500' : 'bg-[#FF184C]'
                      }`}
                    />
                  )}
                </div>

                {slot.hasPost && (
                  <div className="w-full flex-1 mt-1.5 rounded-xl overflow-hidden relative">
                    {media.previewImage ? (
                      <>
                        <img
                          src={media.previewImage}
                          alt={slot.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {media.driveUrl && (
                          <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/90 backdrop-blur-xs flex items-center justify-center text-[#FF184C] shadow-xs">
                            <ExternalLink className="w-2.5 h-2.5" />
                          </span>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent flex items-end p-2">
                          <span className="text-[10px] font-semibold text-white line-clamp-1 leading-tight">
                            {slot.title}
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose-50 via-white to-rose-50/40 border border-rose-200/70 rounded-xl p-2 flex flex-col justify-between text-left">
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md text-white ${
                              isGreen ? 'bg-emerald-500' : 'bg-[#FF184C]'
                            }`}
                          >
                            {slot.status || 'Posted'}
                          </span>
                          {media.driveUrl && <ExternalLink className="w-3 h-3 text-[#FF184C] shrink-0" />}
                        </div>

                        <div className="flex flex-col items-center justify-center my-auto py-1">
                          <div className="w-8 h-8 rounded-xl bg-white border border-rose-200/80 shadow-xs flex items-center justify-center text-[#FF184C]">
                            <FolderOpen className="w-4 h-4" />
                          </div>
                          <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-neutral-700">
                            {slot.type || 'Post'}
                          </span>
                        </div>

                        <span className="text-[10px] font-bold text-neutral-900 line-clamp-1 leading-tight">
                          {slot.title}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {selectedPost && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="modal-pop bg-white rounded-3xl max-w-md w-full p-6 text-neutral-900 text-left shadow-2xl relative">
            <button
              type="button"
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-500 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-[#FF184C]">
                {selectedPost.type}
              </span>
              <span className="text-xs text-neutral-500">
                October {selectedPost.day}, 2026 • {selectedPost.platform}
              </span>
            </div>

            <h2 className="text-2xl font-bold text-neutral-900 mb-3">{selectedPost.title}</h2>

            {(() => {
              const modalMedia = parseCalendarMedia(selectedPost.image);
              return (
                <>
                  {modalMedia.previewImage && (
                    <div className="aspect-video rounded-xl overflow-hidden mb-4 border border-neutral-100">
                      <img
                        src={modalMedia.previewImage}
                        alt={selectedPost.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  {modalMedia.driveUrl && (
                    <a
                      href={modalMedia.driveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mb-4 flex items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-br from-rose-50 via-white to-gray-50 text-neutral-900 border border-rose-200/80 shadow-[0_4px_16px_rgba(255,24,76,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] hover:border-[#FF184C]/50 transition group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#FF184C] flex items-center justify-center shrink-0 shadow-xs">
                          <FolderOpen className="w-5 h-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-bold text-neutral-900">
                            Open in Google Drive
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-2">
                            <span className="text-xs text-neutral-500">
                              View {selectedPost.type || 'content'} assets
                            </span>
                            <span
                              className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                selectedPost.status === 'Posted' || selectedPost.status === 'Approved'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-rose-100 text-[#FF184C]'
                              }`}
                            >
                              {selectedPost.status || 'Posted'}
                            </span>
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FF184C] text-white group-hover:bg-[#E01442] transition">
                        Open
                        <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    </a>
                  )}
                </>
              );
            })()}

            {selectedPost.caption && (
              <div className="bg-neutral-50 rounded-xl p-3.5 border border-neutral-200 mb-5 text-sm text-neutral-700 leading-relaxed">
                {selectedPost.caption}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-neutral-500">
                Status: {selectedPost.status}
              </span>
              <div className="flex items-center gap-2">
                {selectedPost.status !== 'Approved' && selectedPost.status !== 'Posted' && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateStatus(selectedPost.id, 'Approved');
                      setSelectedPost(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold bg-[#FF184C] text-white hover:bg-[#E01442] cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Approve
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPost(null);
                    onOpenRequest();
                  }}
                  className="px-4 py-2 rounded-full text-xs font-medium border border-neutral-200 text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  Request Edit
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
