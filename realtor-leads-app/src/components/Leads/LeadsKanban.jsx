import React, { useState } from 'react';
import { KANBAN_STATUSES, formatBudgetRange } from '../../lib/leadScoring';
import { ScorePill, TemperatureBadge } from './Badges';

export default function LeadsKanban({ leads, onSelectLead, onStatusChange }) {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDrop = (colStatus) => {
    if (draggedId) {
      const targetLead = leads.find((l) => l.id === draggedId);
      if (targetLead && targetLead.status !== colStatus) {
        onStatusChange(draggedId, colStatus);
      }
    }
    setDraggedId(null);
    setDragOverCol(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4 items-start">
      {KANBAN_STATUSES.map((colStatus) => {
        const colLeads = leads.filter((l) => l.status === colStatus);
        const isOver = dragOverCol === colStatus;

        return (
          <div
            key={colStatus}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(colStatus);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={() => handleDrop(colStatus)}
            className={`rounded-2xl border p-3.5 min-h-[380px] transition ${
              isOver
                ? 'bg-rose-50/60 border-[#FF184C]'
                : 'bg-gray-50/80 border-[#E5E7EB]'
            }`}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                {colStatus}
              </h3>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-gray-200 text-gray-600">
                {colLeads.length}
              </span>
            </div>

            <div className="space-y-2.5">
              {colLeads.map((lead) => (
                <div
                  key={lead.id}
                  draggable
                  onDragStart={() => setDraggedId(lead.id)}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverCol(null);
                  }}
                  onClick={() => onSelectLead(lead.id)}
                  className="bg-white border border-[#E5E7EB] hover:border-[#FF184C] rounded-xl p-3.5 shadow-2xs cursor-grab active:cursor-grabbing transition"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-gray-900 leading-snug">
                      {lead.full_name}
                    </div>
                    <ScorePill score={lead.score} />
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 flex-wrap">
                    <TemperatureBadge temperature={lead.temperature} />
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                      {lead.lead_type}
                    </span>
                  </div>

                  <div className="mt-2.5 text-xs font-medium text-gray-800">
                    {formatBudgetRange(lead.budget_min, lead.budget_max)}
                  </div>
                  {lead.target_area && (
                    <div className="mt-0.5 text-[11px] text-gray-500 truncate">
                      {lead.target_area}
                    </div>
                  )}
                  <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                    <span>{lead.source}</span>
                    <span>{lead.timeline || 'Timeline TBD'}</span>
                  </div>
                </div>
              ))}

              {colLeads.length === 0 && (
                <div className="border border-dashed border-gray-200 rounded-xl py-8 text-center text-xs text-gray-400">
                  Drop lead here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
