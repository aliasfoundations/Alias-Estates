import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../lib/apiClient';
import { LEAD_SOURCES, LEAD_TYPES, computeLeadScore } from '../../lib/leadScoring';
import { ScorePill } from './Badges';

export default function AddLeadModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    lead_type: 'Buyer',
    source: 'Website Audit',
    budget_min: '',
    budget_max: '',
    target_area: '',
    timeline: '0-3 months',
    property_interest: '',
    beds_baths: '',
    pre_approved: false,
    notes_summary: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const previewScore = useMemo(() => computeLeadScore(form), [form]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.leads.create(form);
      onCreated(res.lead);
      onClose();
      setForm({
        full_name: '',
        email: '',
        phone: '',
        lead_type: 'Buyer',
        source: 'Website Audit',
        budget_min: '',
        budget_max: '',
        target_area: '',
        timeline: '0-3 months',
        property_interest: '',
        beds_baths: '',
        pre_approved: false,
        notes_summary: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-xl bg-white border border-[#E5E7EB] rounded-2xl shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-bold text-gray-900">Add New Lead</h2>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <span>Smart Score:</span>
              <ScorePill score={previewScore} />
              {previewScore >= 75 && (
                <span className="text-[11px] font-semibold text-[#FF184C]">Auto-Hot</span>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                placeholder="Sophia Kensington"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone (+25 pts)</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+1 (512) 555-0199"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="sophia@example.com"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Intent</label>
                <select
                  value={form.lead_type}
                  onChange={(e) => setForm({ ...form, lead_type: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#FF184C]"
                >
                  {LEAD_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Source</label>
                <select
                  value={form.source}
                  onChange={(e) => setForm({ ...form, source: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#FF184C]"
                >
                  {LEAD_SOURCES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Budget Min ($ +20 pts)
              </label>
              <input
                type="number"
                value={form.budget_min}
                onChange={(e) => setForm({ ...form, budget_min: e.target.value })}
                placeholder="1200000"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Budget Max ($)</label>
              <input
                type="number"
                value={form.budget_max}
                onChange={(e) => setForm({ ...form, budget_max: e.target.value })}
                placeholder="1850000"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Timeline (+25 pts if 0-3m)
              </label>
              <select
                value={form.timeline}
                onChange={(e) => setForm({ ...form, timeline: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:border-[#FF184C]"
              >
                <option value="Immediate">Immediate</option>
                <option value="0-3 months">0-3 months</option>
                <option value="3-6 months">3-6 months</option>
                <option value="6-12 months">6-12 months</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Target Neighborhood (+15 pts)
              </label>
              <input
                type="text"
                value={form.target_area}
                onChange={(e) => setForm({ ...form, target_area: e.target.value })}
                placeholder="South Congress, Zilker"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Property Interest / Listing
            </label>
            <input
              type="text"
              value={form.property_interest}
              onChange={(e) => setForm({ ...form, property_interest: e.target.value })}
              placeholder="4 Bed Modern Home / Villa Luminosa"
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.pre_approved}
              onChange={(e) => setForm({ ...form, pre_approved: e.target.checked })}
              className="w-4 h-4 accent-[#FF184C]"
            />
            <span className="text-xs font-medium text-gray-700">
              Pre-approved / Cash Buyer (+15 pts)
            </span>
          </label>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
            <textarea
              rows={2}
              value={form.notes_summary}
              onChange={(e) => setForm({ ...form, notes_summary: e.target.value })}
              placeholder="Key preferences, relocation details..."
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#FF184C] hover:bg-[#E01442] text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Save Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
