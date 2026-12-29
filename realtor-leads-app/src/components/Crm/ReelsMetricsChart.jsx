import React, { useMemo, useState } from 'react';
import { Eye, Heart, MessageCircle, Share2, TrendingUp, BarChart2, PieChart } from 'lucide-react';

const METRIC_META = [
  { key: 'views', label: 'Views', icon: Eye, color: '#FF184C' },
  { key: 'likes', label: 'Likes', icon: Heart, color: '#E01442' },
  { key: 'comments', label: 'Comments', icon: MessageCircle, color: '#111827' },
  { key: 'shares', label: 'Shares', icon: Share2, color: '#6B7280' },
];

function formatCompact(n) {
  const num = Number(n) || 0;
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
}

export default function ReelsMetricsChart({
  entries = [],
  clientBreakdown = [],
  title = 'Reels Performance',
  subtitle = 'Views, likes, comments, and shares for posted reels',
}) {
  const [activeMetric, setActiveMetric] = useState('views');
  const [isMorphing, setIsMorphing] = useState(false);
  const [activeIdx, setActiveIdx] = useState(null);
  const activeMetricIndex = Math.max(0, METRIC_META.findIndex((m) => m.key === activeMetric));

  const handleSelectMetric = (key) => {
    if (key === activeMetric) return;
    setActiveMetric(key);
    setIsMorphing(true);
    setTimeout(() => setIsMorphing(false), 300);
  };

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

  const totalEngagements = totals.likes + totals.comments + totals.shares;
  const engagementRate =
    totals.views > 0 ? ((totalEngagements / totals.views) * 100).toFixed(1) : '0.0';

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

  // Bar chart scaling for per-reel engagement comparison
  const maxEngBar = Math.max(
    ...entries.map((e) =>
      Math.max(Number(e.likes) || 0, Number(e.comments) || 0, Number(e.shares) || 0)
    ),
    1
  );

  // Donut chart segments (Likes, Comments, Shares)
  const donutRadius = 42;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSlices = [
    { key: 'likes', label: 'Likes', value: totals.likes, color: '#FF184C' },
    { key: 'comments', label: 'Comments', value: totals.comments, color: '#111827' },
    { key: 'shares', label: 'Shares', value: totals.shares, color: '#9CA3AF' },
  ];
  let cumulativeOffset = 0;

  const maxClientViews = Math.max(...clientBreakdown.map((c) => Number(c.views) || 0), 1);

  return (
    <div className="liquid-glass-card rounded-[24px] p-5 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-[#FF184C]" />
            <h2 className="text-base sm:text-lg font-bold text-gray-900">{title}</h2>
            {totals.views > 0 && (
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                {engagementRate}% Eng. Rate
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>
        </div>

        <div className="liquid-glass-bar relative grid grid-cols-4 rounded-full p-1 select-none">
          <div
            aria-hidden="true"
            style={{
              width: 'calc((100% - 0.5rem) / 4)',
              transform: `translate3d(${activeMetricIndex * 100}%, 0, 0) scale(${
                isMorphing ? '1.18, 1.12' : '1, 1'
              })`,
              transition: 'transform 400ms cubic-bezier(0.28, 1.48, 0.52, 1), box-shadow 250ms ease',
            }}
            className={`liquid-glass-pill pointer-events-none absolute top-1 bottom-1 left-1 rounded-full ${
              isMorphing ? 'liquid-glass-pill-active' : ''
            }`}
          />
          {METRIC_META.map((m) => {
            const active = activeMetric === m.key;
            return (
              <button
                key={m.key}
                type="button"
                onClick={() => handleSelectMetric(m.key)}
                className={`relative z-10 px-2.5 sm:px-3 py-1.5 rounded-full text-[11px] font-semibold transition-colors duration-200 cursor-pointer ${
                  active ? 'text-[#FF184C]' : 'text-gray-600 hover:text-gray-900'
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
        <div className="space-y-5">
          {/* Selected Reel Callout + Area Trend Line Chart */}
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

            <div className="w-full overflow-hidden rounded-2xl border border-gray-100 bg-[#FCFCFD] p-3">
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

          {/* Secondary Graphs Grid: Grouped Bar Chart + Engagement Donut */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Grouped Engagement Bar Chart */}
            <div className="lg:col-span-2 rounded-2xl border border-gray-100 bg-[#FAFAFB] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                  <BarChart2 className="w-3.5 h-3.5 text-[#FF184C]" />
                  <span>Engagement per Reel</span>
                </div>
                <div className="flex items-center gap-3 text-[11px] text-gray-500">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-[#FF184C]" /> Likes
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-gray-900" /> Comments
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2 h-2 rounded-xs bg-gray-400" /> Shares
                  </span>
                </div>
              </div>

              <div className="flex items-end gap-2 sm:gap-3 h-32 pt-2 overflow-x-auto">
                {entries.slice(-8).map((item, idx) => {
                  const lH = Math.max(4, Math.round(((Number(item.likes) || 0) / maxEngBar) * 92));
                  const cH = Math.max(4, Math.round(((Number(item.comments) || 0) / maxEngBar) * 92));
                  const sH = Math.max(4, Math.round(((Number(item.shares) || 0) / maxEngBar) * 92));
                  return (
                    <div
                      key={item.id || `${item.label}-${idx}`}
                      className="flex-1 min-w-[44px] flex flex-col items-center gap-1.5"
                    >
                      <div className="w-full flex items-end justify-center gap-1 h-24">
                        <div
                          key={`${activeMetric}-l-${item.id}`}
                          style={{ height: `${lH}px` }}
                          title={`Likes: ${item.likes || 0}`}
                          className="bar-rise w-2.5 rounded-t-sm bg-[#FF184C] transition-all"
                        />
                        <div
                          key={`${activeMetric}-c-${item.id}`}
                          style={{ height: `${cH}px`, animationDelay: '60ms' }}
                          title={`Comments: ${item.comments || 0}`}
                          className="bar-rise w-2.5 rounded-t-sm bg-gray-900 transition-all"
                        />
                        <div
                          key={`${activeMetric}-s-${item.id}`}
                          style={{ height: `${sH}px`, animationDelay: '120ms' }}
                          title={`Shares: ${item.shares || 0}`}
                          className="bar-rise w-2.5 rounded-t-sm bg-gray-400 transition-all"
                        />
                      </div>
                      <span className="text-[10px] font-medium text-gray-500 truncate max-w-[56px]">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Engagement Breakdown Donut Chart */}
            <div className="rounded-2xl border border-gray-100 bg-[#FAFAFB] p-4 flex flex-col justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900">
                <PieChart className="w-3.5 h-3.5 text-[#FF184C]" />
                <span>Engagement Mix</span>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative w-24 h-24 shrink-0">
                  <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                    <circle
                      cx="55"
                      cy="55"
                      r={donutRadius}
                      fill="none"
                      stroke="#E5E7EB"
                      strokeWidth="12"
                    />
                    {totalEngagements > 0 &&
                      donutSlices.map((slice) => {
                        const dash = (slice.value / totalEngagements) * donutCircumference;
                        const offset = -cumulativeOffset;
                        cumulativeOffset += dash;
                        return (
                          <circle
                            key={slice.key}
                            cx="55"
                            cy="55"
                            r={donutRadius}
                            fill="none"
                            stroke={slice.color}
                            strokeWidth="12"
                            strokeDasharray={`${dash} ${donutCircumference}`}
                            strokeDashoffset={offset}
                          />
                        );
                      })}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-sm font-bold text-gray-900 leading-none">
                      {formatCompact(totalEngagements)}
                    </span>
                    <span className="text-[9px] text-gray-400 mt-0.5">Total</span>
                  </div>
                </div>

                <div className="flex-1 space-y-2 text-xs">
                  {donutSlices.map((slice) => {
                    const pct =
                      totalEngagements > 0
                        ? Math.round((slice.value / totalEngagements) * 100)
                        : 0;
                    return (
                      <div key={slice.key} className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-gray-600">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: slice.color }}
                          />
                          {slice.label}
                        </span>
                        <span className="font-semibold text-gray-900 tabular-nums">{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Admin Cumulative Client Comparison Horizontal Bar Chart */}
          {clientBreakdown.length > 0 && (
            <div className="rounded-2xl border border-gray-100 bg-[#FAFAFB] p-4 space-y-3">
              <div className="text-xs font-bold text-gray-900">Views by Client</div>
              <div className="space-y-2.5">
                {clientBreakdown.map((c) => {
                  const pct = Math.max(4, Math.round(((Number(c.views) || 0) / maxClientViews) * 100));
                  return (
                    <div key={c.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-800 truncate">{c.name}</span>
                        <span className="text-gray-500 tabular-nums">
                          <strong className="text-gray-900">{formatCompact(c.views)}</strong> views ·{' '}
                          {formatCompact(c.engagements)} eng.
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200/80 overflow-hidden">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-[#FF184C] to-[#E01442] transition-all"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
