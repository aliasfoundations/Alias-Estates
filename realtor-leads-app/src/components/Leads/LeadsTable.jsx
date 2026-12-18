import React from 'react';
import { Phone, Mail, Calendar } from 'lucide-react';
import { formatBudgetRange, formatRelativeDate, isFollowUpDueOrOverdue } from '../../lib/leadScoring';
import { ScorePill, StatusBadge, TemperatureBadge } from './Badges';

export default function LeadsTable({ leads, onSelectLead }) {
  if (leads.length === 0) {
    return (
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-12 text-center">
        <p className="text-sm font-medium text-gray-900">No leads match your current filters.</p>
        <p className="text-xs text-gray-500 mt-1">
          Try clearing your search or switching filter pills above.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/60 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
              <th className="py-3.5 px-5">Lead</th>
              <th className="py-3.5 px-4">Intent &amp; Temp</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Budget &amp; Area</th>
              <th className="py-3.5 px-4">Source</th>
              <th className="py-3.5 px-4">Score</th>
              <th className="py-3.5 px-5 text-right">Follow-Up</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-sm">
            {leads.map((lead) => {
              const due = isFollowUpDueOrOverdue(lead);
              return (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead(lead.id)}
                  className="hover:bg-rose-50/30 transition cursor-pointer"
                >
                  <td className="py-4 px-5">
                    <div className="font-semibold text-gray-900">{lead.full_name}</div>
                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-500">
                      {lead.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3" />
                          {lead.phone}
                        </span>
                      )}
                      {lead.email && (
                        <span className="inline-flex items-center gap-1 truncate max-w-[180px]">
                          <Mail className="w-3 h-3" />
                          {lead.email}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-700">{lead.lead_type}</span>
                      <TemperatureBadge temperature={lead.temperature} />
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="py-4 px-4">
                    <div className="font-medium text-gray-900 text-xs">
                      {formatBudgetRange(lead.budget_min, lead.budget_max)}
                    </div>
                    <div className="text-xs text-gray-500 truncate max-w-[190px]">
                      {lead.target_area || lead.property_interest || '—'}
                    </div>
                  </td>
                  <td className="py-4 px-4 text-xs text-gray-600">{lead.source}</td>
                  <td className="py-4 px-4">
                    <ScorePill score={lead.score} />
                  </td>
                  <td className="py-4 px-5 text-right text-xs">
                    {lead.next_follow_up_at ? (
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          due ? 'text-[#FF184C]' : 'text-gray-500'
                        }`}
                      >
                        <Calendar className="w-3 h-3" />
                        {formatRelativeDate(lead.next_follow_up_at)}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
