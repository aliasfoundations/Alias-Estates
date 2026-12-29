import React, { useState } from 'react';
import { Check, Copy, CheckCircle2, Sparkles, MessageSquare } from 'lucide-react';

export default function ContentForYouPage({ items, onUpdateStatus, onOpenRequest }) {
  const [formatFilter, setFormatFilter] = useState('All');
  const [copiedId, setCopiedId] = useState(null);

  const filtered = items.filter((item) =>
    formatFilter === 'All' ? true : item.format === formatFilter
  );

  const handleCopy = (item) => {
    navigator.clipboard?.writeText(`${item.hook}\n\n${item.caption}`).catch(() => {});
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Content <span className="font-playfair-accent">For You</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Custom reels, carousels, scripts, and captions crafted for your brand.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRequest}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white transition cursor-pointer self-start sm:self-auto"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Request Custom Post
        </button>
      </div>

      {/* Format Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Reel', 'Carousel', 'Story', 'Script'].map((fmt) => (
          <button
            key={fmt}
            type="button"
            onClick={() => setFormatFilter(fmt)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition cursor-pointer ${
              formatFilter === fmt
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-600 border-[#E5E7EB] hover:border-gray-300'
            }`}
          >
            {fmt}
          </button>
        ))}
      </div>

      <div className="stagger-children grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="liquid-glass-card glass-interactive rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-rose-50 text-[#FF184C]">
                  {item.format} • {item.duration}
                </span>
                <span className="text-xs font-medium text-gray-500">
                  {item.target_date || item.targetDate ? `${item.target_date || item.targetDate} • ` : ''}
                  {item.status}
                </span>
              </div>

              <h3 className="text-base font-bold text-gray-900">{item.title}</h3>

              <div className="rounded-xl bg-[#FAFAFA] border border-gray-100 p-3 text-xs text-gray-700">
                <span className="font-semibold text-gray-900">Hook: </span>
                {item.hook}
              </div>

              <p className="text-xs text-gray-600 leading-relaxed">{item.caption}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => handleCopy(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                {copiedId === item.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Caption
                  </>
                )}
              </button>

              {item.status !== 'Approved' && (
                <button
                  type="button"
                  onClick={() => onUpdateStatus(item.id, 'Approved')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white transition cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approve
                </button>
              )}

              <button
                type="button"
                onClick={() => onUpdateStatus(item.id, 'Revision Requested')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Request Edit
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
