import React from 'react';
import { Flame, Sun, Snowflake } from 'lucide-react';

export function TemperatureBadge({ temperature }) {
  if (temperature === 'Hot') {
    return (
      <span className="inline-flex items-center justify-center gap-1 h-6 px-2.5 rounded-full text-xs font-semibold leading-none bg-[#FF184C] text-white">
        <Flame className="w-3 h-3 shrink-0" />
        <span className="leading-none">Hot</span>
      </span>
    );
  }
  if (temperature === 'Warm') {
    return (
      <span className="inline-flex items-center justify-center gap-1 h-6 px-2.5 rounded-full text-xs font-semibold leading-none bg-amber-50 text-amber-700 border border-amber-200">
        <Sun className="w-3 h-3 shrink-0" />
        <span className="leading-none">Warm</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center justify-center gap-1 h-6 px-2.5 rounded-full text-xs font-semibold leading-none bg-slate-100 text-slate-600 border border-slate-200">
      <Snowflake className="w-3 h-3 shrink-0" />
      <span className="leading-none">Cold</span>
    </span>
  );
}

const STATUS_STYLES = {
  New: 'bg-rose-50 text-[#FF184C] border-rose-200',
  Contacted: 'bg-blue-50 text-blue-700 border-blue-200',
  Qualified: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'Tour Scheduled': 'bg-amber-50 text-amber-700 border-amber-200',
  'Under Contract': 'bg-purple-50 text-purple-700 border-purple-200',
  Closed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-gray-100 text-gray-500 border-gray-200',
};

export function StatusBadge({ status }) {
  const cls = STATUS_STYLES[status] || 'bg-gray-100 text-gray-700 border-gray-200';
  return (
    <span className={`inline-flex items-center justify-center h-6 px-2.5 rounded-full text-xs font-medium leading-none border ${cls}`}>
      {status}
    </span>
  );
}

export function ScorePill({ score }) {
  const color =
    score >= 75
      ? 'text-[#FF184C] bg-rose-50 border-rose-200'
      : score >= 45
      ? 'text-amber-700 bg-amber-50 border-amber-200'
      : 'text-gray-600 bg-gray-50 border-gray-200';
  return (
    <span className={`inline-flex items-center justify-center h-6 px-2 rounded-lg text-xs font-bold leading-none border ${color}`}>
      {score}
    </span>
  );
}
