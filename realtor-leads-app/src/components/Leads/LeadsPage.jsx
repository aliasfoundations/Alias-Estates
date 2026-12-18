import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, LayoutGrid, List, Upload, Plus } from 'lucide-react';
import { LEAD_SOURCES, isFollowUpDueOrOverdue } from '../../lib/leadScoring';
import LeadsTable from './LeadsTable';
import LeadsKanban from './LeadsKanban';

const QUICK_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'hot', label: 'Hot' },
  { id: 'buyers', label: 'Buyers' },
  { id: 'sellers', label: 'Sellers' },
  { id: 'followup', label: 'Needs Follow-Up' },
];

export default function LeadsPage({
  leads,
  onSelectLead,
  onStatusChange,
  onOpenAddLead,
  onOpenCsvImport,
}) {
  const [searchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'all';

  const [view, setView] = useState('table');
  const [quickFilter, setQuickFilter] = useState(initialFilter);
  const [sourceFilter, setSourceFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('newest');

  const filteredLeads = useMemo(() => {
    let list = [...leads];

    if (quickFilter === 'hot') {
      list = list.filter((l) => l.temperature === 'Hot');
    } else if (quickFilter === 'buyers') {
      list = list.filter((l) => l.lead_type === 'Buyer' || l.lead_type === 'Both');
    } else if (quickFilter === 'sellers') {
      list = list.filter((l) => l.lead_type === 'Seller' || l.lead_type === 'Both');
    } else if (quickFilter === 'followup') {
      list = list.filter(isFollowUpDueOrOverdue);
    }

    if (sourceFilter !== 'All') {
      list = list.filter((l) => l.source === sourceFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (l) =>
          l.full_name.toLowerCase().includes(q) ||
          (l.email || '').toLowerCase().includes(q) ||
          (l.target_area || '').toLowerCase().includes(q) ||
          (l.property_interest || '').toLowerCase().includes(q)
      );
    }

    if (sort === 'score') {
      list.sort((a, b) => b.score - a.score);
    } else if (sort === 'budget') {
      list.sort((a, b) => (b.budget_max || b.budget_min || 0) - (a.budget_max || a.budget_min || 0));
    } else if (sort === 'temp') {
      const rank = { Hot: 1, Warm: 2, Cold: 3 };
      list.sort((a, b) => (rank[a.temperature] || 9) - (rank[b.temperature] || 9) || b.score - a.score);
    } else {
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return list;
  }, [leads, quickFilter, sourceFilter, search, sort]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Leads <span className="font-playfair-accent">Pipeline</span>
          </h1>
          <p className="text-sm text-gray-500">
            {filteredLeads.length} of {leads.length} leads shown
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onOpenCsvImport}
            className="px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-medium text-gray-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Import CSV
          </button>

          <div className="inline-flex rounded-xl border border-gray-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setView('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition ${
                view === 'table' ? 'bg-[#FF184C] text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
            <button
              type="button"
              onClick={() => setView('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer transition ${
                view === 'kanban' ? 'bg-[#FF184C] text-white' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Kanban
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenAddLead}
            className="bg-[#FF184C] hover:bg-[#E01442] text-white text-xs font-medium px-3.5 py-2 rounded-xl inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Lead
          </button>
        </div>
      </div>

      {/* Filters & Search Bar */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {QUICK_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setQuickFilter(f.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                quickFilter === f.id
                  ? 'bg-[#FF184C] text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, area, listing..."
              className="pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs w-full sm:w-56 focus:outline-none focus:ring-2 focus:ring-[#FF184C]/20 focus:border-[#FF184C]"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-gray-700 focus:outline-none focus:border-[#FF184C]"
          >
            <option value="All">All Sources</option>
            {LEAD_SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white text-gray-700 focus:outline-none focus:border-[#FF184C]"
          >
            <option value="newest">Sort: Newest</option>
            <option value="score">Sort: Lead Score</option>
            <option value="budget">Sort: Budget</option>
            <option value="temp">Sort: Temperature</option>
          </select>
        </div>
      </div>

      {view === 'table' ? (
        <LeadsTable leads={filteredLeads} onSelectLead={onSelectLead} />
      ) : (
        <LeadsKanban
          leads={filteredLeads}
          onSelectLead={onSelectLead}
          onStatusChange={onStatusChange}
        />
      )}
    </div>
  );
}
