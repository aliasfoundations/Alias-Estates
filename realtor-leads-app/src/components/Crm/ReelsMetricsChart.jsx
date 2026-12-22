import React, { useMemo, useState } from 'react';
import { Eye, Heart, MessageCircle, Share2, TrendingUp } from 'lucide-react';

const METRIC_META = [
  { key: 'views', label: 'Views', icon: Eye, color: '#FF184C' },
  { key: 'likes', label: 'Likes', icon: Heart, color: '#E01442' },
  { key: 'comments', label: 'Comments', icon: MessageCircle, color: '#111827' },
  { key: 'shares', label: 'Shares', icon: Share2, color: '#4B5563' },
];

function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
}

export default function ReelsMetricsChart({
  entries = [],
  title = 'Reels Performance',
  subtitle = 'Views, likes, comments, and shares for posted reels',
}) {
  const [activeMetric, setActiveMetric] = useState('views');
  const [activeIdx, setActiveIdx] = useState(null);

  const totals = useMemo(() => {
    return entries.reduce(
      (acc, item) => ({
        views: acc.views + (Number(item.views) || 0),
        likes: acc.likes + (Number(item.likes) || 0),
        comments: acc.comments + (Number(item.comments) || 0),
        shares: acc.shares + (Number(item.shares) || 0),
      }),
      { views: 0, likes: 0, comments: 0, shares: 0 }
    );
  }, [entries]);

  const meta = METRIC_META.find((m) => m.key === activeMetric) || METRIC_META[0];
  const values = entries.map((e) => Number(e[activeMetric]) || 0);
  const maxVal = Math.max(...values, 1);

  const W = 640;
  const H = 200;
  const padX = 28;
  const padTop = 20;
  const padBottom = 30;
  const plotW = W - padX * 2;
  const plotH = H - padTop - padBottom;

  const points = entries.map((e, i) => {
    const x =
      entries.length === 1
        ? padX + plotW / 2
        : padX + (i / (entries.length - 1)) * plotW;
    const y = padTop + plotH - ((Number(e[activeMetric]) || 0) / maxVal) * plotH;
    return { x, y, entry: e, val: Number(e[activeMetric]) || 0 };
  });

  const linePath =
    points.length > 0
      ? points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ')
      : '';

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const selected =
    activeIdx !== null && points[activeIdx]
      ? points[activeIdx]
      : points.length > 0
      ? points[points.length - 1]
      : null;

  return (
    <div className="rounded-[24px] bg-white border border-gray-200/85 shadow-[0_4px_16px_rgba(17,24,39,0.04)] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#FF184C]" />
            <h2 className="text-base sm:text-lg font-bold text-gray-900">{title}</h2>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="grid grid-cols-4 sm:inline-flex rounded-xl bg-[#EFEFF2] p-1">
          {METRIC_META.map((m) => {
            const active = activeMetric === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => setActiveMetric(m.key)}
                className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-white text-gray-900 shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Totals */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {METRIC_META.map((m) => {
          const Icon = m.icon;
          const isSelected = activeMetric === m.key;
          return (
            <button
              key={m.key}
              type="button"
              onClick={() => setActiveMetric(m.key)}
              className={`text-left rounded-2xl p-3 border transition cursor-pointer ${
                isSelected
                  ? 'bg-rose-50/60 border-[#FF184C]/30'
                  : 'bg-[#FAFAFB] border-gray-100 hover:border-gray-200'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-medium text-gray-500">
                <span>{m.label}</span>
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-[#FF184C]' : 'text-gray-400'}`} />
              </div>
              <div className="mt-1 text-lg sm:text-xl font-bold tracking-tight text-gray-900">
                {formatCompact(totals[m.key])}
              </div>
            </button>
          );
        })}
      </div>

      {entries.length === 0 ? (
        <div className="rounded-2xl bg-[#FAFAFB] border border-dashed border-gray-200 py-10 text-center text-xs text-gray-400">
          No reel metrics logged yet.
        </div>
      ) : (
        <div className="space-y-3">
          {selected && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-[#FAFAFB] border border-gray-100 text-xs">
              <div className="font-semibold text-gray-900">
                {selected.entry.label}
                {selected.entry.date ? (
                  <span className="ml-2 font-normal text-gray-400">{selected.entry.date}</span>
                ) : null}
              </div>
              <div className="flex items-center gap-3 text-gray-600 tabular-nums">
                <span><strong className="text-gray-900">{formatCompact(selected.entry.views)}</strong> views</span>
                <span><strong className="text-gray-900">{formatCompact(selected.entry.likes)}</strong> likes</span>
                <span><strong className="text-gray-900">{formatCompact(selected.entry.comments)}</strong> comments</span>
                <span><strong className="text-gray-900">{formatCompact(selected.entry.shares)}</strong> shares</span>
              </div>
            </div>
          )}

          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-44 sm:h-52 overflow-visible">
              <defs>
                <linearGradient id="reelsChartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={meta.color} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={meta.color} stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((frac) => {
                const y = padTop + plotH * (1 - frac);
                const val = Math.round(maxVal * frac);
                return (
                  <g key={frac}>
                    <line
                      x1={padX}
                      x2={W - padX}
                      y1={y}
                      y2={y}
                      stroke="#E5E7EB"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-gray-400 text-[9px] font-medium"
                    >
                      {formatCompact(val)}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#reelsChartGrad)" />}

              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke={meta.color}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((p, idx) => {
                const isActive = selected?.entry === p.entry;
                return (
                  <g
                    key={p.entry.id || `${p.entry.label}-${idx}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    className="cursor-pointer"
                  >
                    <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? '5.5' : '3.8'}
                      fill="#FFFFFF"
                      stroke={meta.color}
                      strokeWidth={isActive ? '3' : '2'}
                    />
                    <text
                      x={p.x}
                      y={H - 8}
                      textAnchor="middle"
                      className={`text-[9.5px] ${
                        isActive ? 'fill-gray-900 font-semibold' : 'fill-gray-400'
                      }`}
                    >
                      {String(p.entry.label || '').slice(0, 10)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
