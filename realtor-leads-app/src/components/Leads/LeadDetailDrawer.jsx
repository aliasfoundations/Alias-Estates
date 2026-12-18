import React, { useEffect, useState } from 'react';
import {
  X,
  Phone,
  Mail,
  MessageSquare,
  Send,
  Trash2,
  Copy,
  Check,
  Clock,
  MapPin,
  Home,
} from 'lucide-react';
import { api } from '../../lib/apiClient';
import {
  PIPELINE_STATUSES,
  TEMPERATURES,
  formatBudgetRange,
  formatRelativeDate,
} from '../../lib/leadScoring';
import { ScorePill, StatusBadge, TemperatureBadge } from './Badges';
import { useAuth } from '../../context/AuthContext';

const QUICK_TEMPLATES = [
  {
    id: 'speed-to-lead',
    label: '5-Min Speed-to-Lead Intro',
    build: (lead, realtor) =>
      `Hi ${lead.full_name.split(' ')[0]}, this is ${realtor?.full_name || 'your ALIAS advisor'} with ALIAS Estates. I just received your inquiry${
        lead.property_interest ? ` regarding ${lead.property_interest}` : ''
      } and wanted to reach out right away. Are you free for a quick 5-minute call today to share private details and availability?`,
  },
  {
    id: 'open-house',
    label: 'Open House / Tour Follow-Up',
    build: (lead, realtor) =>
      `Hi ${lead.full_name.split(' ')[0]}, great connecting with you! I've pulled together a curated shortlist in ${
        lead.target_area || 'your target neighborhood'
      } matching your criteria. Would Thursday or Saturday morning work best for a private tour? — ${
        realtor?.full_name || 'ALIAS Estates'
      }`,
  },
  {
    id: 'valuation',
    label: 'Home Valuation Reply',
    build: (lead, realtor) =>
      `Hi ${lead.full_name.split(' ')[0]}, thank you for requesting an ALIAS Estates valuation & marketing audit. I've prepared comparable sales data and our cinematic launch strategy for your property. When can we walk through the numbers? — ${
        realtor?.full_name || 'ALIAS Estates'
      }`,
  },
];

export default function LeadDetailDrawer({ leadId, onClose, onLeadUpdated, onLeadDeleted }) {
  const { realtor } = useAuth();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);

  const [activityType, setActivityType] = useState('NOTE');
  const [activityText, setActivityText] = useState('');
  const [savingActivity, setSavingActivity] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!leadId) {
      setLead(null);
      setActivities([]);
      return;
    }
    setLoading(true);
    api.leads
      .get(leadId)
      .then((res) => {
        setLead(res.lead);
        setActivities(res.activities || []);
      })
      .finally(() => setLoading(false));
  }, [leadId]);

  if (!leadId) return null;

  const handlePatch = async (patch) => {
    const res = await api.leads.update(leadId, patch);
    setLead(res.lead);
    setActivities(res.activities || activities);
    onLeadUpdated(res.lead);
  };

  const handleAddActivity = async (e) => {
    e.preventDefault();
    if (!activityText.trim()) return;
    setSavingActivity(true);
    try {
      const res = await api.leads.addActivity(leadId, {
        activity_type: activityType,
        content: activityText.trim(),
      });
      setActivities((prev) => [res.activity, ...prev]);
      setActivityText('');
    } finally {
      setSavingActivity(false);
    }
  };

  const handleDelete = async () => {
    await api.leads.remove(leadId);
    onLeadDeleted(leadId);
    onClose();
  };

  const cleanPhone = (lead?.phone || '').replace(/[^\d+]/g, '');
  const whatsappUrl = cleanPhone ? `https://wa.me/${cleanPhone.replace(/^\+/, '')}` : null;

  const copyTemplate = async (tpl) => {
    const text = tpl.build(lead, realtor);
    await navigator.clipboard.writeText(text);
    setCopiedId(tpl.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white h-full shadow-2xl border-l border-[#E5E7EB] flex flex-col">
        {/* Header */}
        <div className="px-6 pb-4 pt-[calc(var(--safe-top)+0.25rem)] sm:pt-4 border-b border-gray-100 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-gray-900 truncate">
                {lead?.full_name || 'Loading...'}
              </h2>
              {lead && <TemperatureBadge temperature={lead.temperature} />}
              {lead && <ScorePill score={lead.score} />}
            </div>
            {lead && (
              <p className="text-xs text-gray-500 mt-0.5">
                {lead.lead_type} • Captured via {lead.source} • {formatRelativeDate(lead.created_at)}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading || !lead ? (
            <div className="py-12 text-center text-sm text-gray-400">Loading lead details...</div>
          ) : (
            <>
              {/* 1-Click Contact Actions */}
              <div className="grid grid-cols-3 gap-2.5">
                <a
                  href={lead.phone ? `tel:${lead.phone}` : undefined}
                  onClick={(e) => !lead.phone && e.preventDefault()}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                    lead.phone
                      ? 'bg-[#FF184C] text-white border-[#FF184C] hover:bg-[#E01442]'
                      : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  Call
                </a>

                <a
                  href={lead.email ? `mailto:${lead.email}` : undefined}
                  onClick={(e) => !lead.email && e.preventDefault()}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                    lead.email
                      ? 'bg-white text-gray-800 border-gray-200 hover:border-[#FF184C]'
                      : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  Email
                </a>

                <a
                  href={whatsappUrl || undefined}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => !whatsappUrl && e.preventDefault()}
                  className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs font-semibold border transition ${
                    whatsappUrl
                      ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                      : 'bg-gray-50 text-gray-400 border-gray-200 cursor-not-allowed'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>

              {/* Status, Temperature & Follow-up */}
              <div className="bg-[#FAFAFA] border border-[#E5E7EB] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Pipeline Status
                  </label>
                  <select
                    value={lead.status}
                    onChange={(e) => handlePatch({ status: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium focus:outline-none focus:border-[#FF184C]"
                  >
                    {PIPELINE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Temperature
                  </label>
                  <select
                    value={lead.temperature}
                    onChange={(e) => handlePatch({ temperature: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-medium focus:outline-none focus:border-[#FF184C]"
                  >
                    {TEMPERATURES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1">
                    Next Follow-Up
                  </label>
                  <input
                    type="datetime-local"
                    value={
                      lead.next_follow_up_at
                        ? new Date(lead.next_follow_up_at).toISOString().slice(0, 16)
                        : ''
                    }
                    onChange={(e) =>
                      handlePatch({
                        next_follow_up_at: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : null,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:outline-none focus:border-[#FF184C]"
                  />
                </div>
              </div>

              {/* Property Criteria */}
              <div className="border border-[#E5E7EB] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Property &amp; Qualification Criteria
                  </h3>
                  <StatusBadge status={lead.status} />
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-gray-400 block">Budget Range</span>
                    <span className="font-semibold text-gray-900">
                      {formatBudgetRange(lead.budget_min, lead.budget_max)}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Timeline</span>
                    <span className="font-semibold text-gray-900 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#FF184C]" />
                      {lead.timeline || 'Not specified'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Target Neighborhoods</span>
                    <span className="font-medium text-gray-800 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                      {lead.target_area || '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block">Property / Beds &amp; Baths</span>
                    <span className="font-medium text-gray-800 flex items-center gap-1">
                      <Home className="w-3 h-3 text-gray-400 shrink-0" />
                      {lead.beds_baths || lead.property_interest || '—'}
                    </span>
                  </div>
                </div>

                {lead.property_interest && (
                  <div className="text-xs bg-gray-50 rounded-xl p-3 text-gray-700">
                    <span className="font-semibold text-gray-900">Interest: </span>
                    {lead.property_interest}
                  </div>
                )}

                {lead.notes_summary && (
                  <div className="text-xs text-gray-600 leading-relaxed">{lead.notes_summary}</div>
                )}
              </div>

              {/* Quick-Reply Templates */}
              <div className="border border-[#E5E7EB] rounded-2xl p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Quick-Reply Realtor Scripts
                </h3>
                <div className="space-y-2">
                  {QUICK_TEMPLATES.map((tpl) => {
                    const text = tpl.build(lead, realtor);
                    const isCopied = copiedId === tpl.id;
                    return (
                      <div
                        key={tpl.id}
                        className="p-3 rounded-xl bg-[#FAFAFA] border border-gray-200 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-gray-900">{tpl.label}</div>
                          <p className="text-[11px] text-gray-500 mt-1 line-clamp-2">{text}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyTemplate(tpl)}
                          className="shrink-0 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white hover:border-[#FF184C] text-xs font-medium text-gray-700 inline-flex items-center gap-1 cursor-pointer"
                        >
                          {isCopied ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Log Activity */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Activity Timeline
                </h3>

                <form onSubmit={handleAddActivity} className="space-y-2">
                  <div className="flex gap-2">
                    <select
                      value={activityType}
                      onChange={(e) => setActivityType(e.target.value)}
                      className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-medium bg-white focus:outline-none focus:border-[#FF184C]"
                    >
                      <option value="NOTE">Note</option>
                      <option value="CALL">Call</option>
                      <option value="SMS">SMS / WhatsApp</option>
                      <option value="EMAIL">Email</option>
                      <option value="SHOWING">Showing</option>
                    </select>
                    <input
                      type="text"
                      value={activityText}
                      onChange={(e) => setActivityText(e.target.value)}
                      placeholder="Log call outcome, showing feedback, or next step..."
                      className="flex-1 px-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#FF184C]"
                    />
                    <button
                      type="submit"
                      disabled={savingActivity}
                      className="bg-[#FF184C] hover:bg-[#E01442] text-white px-3.5 py-2 rounded-xl text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Log
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5 pt-1">
                  {activities.map((act) => (
                    <div
                      key={act.id}
                      className="p-3 rounded-xl border border-gray-100 bg-gray-50/70 text-xs"
                    >
                      <div className="flex items-center justify-between text-[11px] text-gray-400 mb-1">
                        <span className="font-bold uppercase tracking-wider text-gray-600">
                          {act.activity_type}
                        </span>
                        <span>{formatRelativeDate(act.created_at)}</span>
                      </div>
                      <p className="text-gray-700 leading-relaxed">{act.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {lead && (
          <div className="px-6 py-3.5 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
            <button
              type="button"
              onClick={handleDelete}
              className="text-xs font-medium text-gray-500 hover:text-red-600 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Lead
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
