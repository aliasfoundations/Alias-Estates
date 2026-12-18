import React, { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { api } from '../../lib/apiClient';

const SAMPLE_CSV = `full_name,email,phone,lead_type,source,budget_max,target_area,timeline
Aria Montgomery,aria@example.com,+1 512-555-0177,Buyer,Referral,1650000,Zilker,0-3 months
Ethan Cole,ethan@example.com,+1 512-555-0188,Seller,Google,2400000,Westlake,3-6 months`;

export default function CsvImportModal({ open, onClose, onImported }) {
  const [csvText, setCsvText] = useState(SAMPLE_CSV);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);

  if (!open) return null;

  const parseCsv = (text) => {
    const lines = text
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return [];
    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    return lines.slice(1).map((line) => {
      const vals = line.split(',').map((v) => v.trim());
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = vals[i] || '';
      });
      return obj;
    });
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
  };

  const handleImport = async () => {
    setError('');
    const rows = parseCsv(csvText);
    if (rows.length === 0) {
      setError('No valid rows found. Include a header row and at least one lead.');
      return;
    }
    setImporting(true);
    try {
      await api.leads.importBatch(rows);
      onImported();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/30 backdrop-blur-xs" onClick={onClose} />

      <div className="relative z-10 w-full max-w-lg bg-white border border-[#E5E7EB] rounded-2xl shadow-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">CSV Bulk Lead Import</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-gray-500">
          Upload a `.csv` file or paste CSV rows below. Smart Lead Scoring runs automatically on
          every imported row.
        </p>

        {error && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2 text-xs text-red-700">
            {error}
          </div>
        )}

        <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-gray-300 hover:border-[#FF184C] text-xs font-medium text-gray-600 cursor-pointer">
          <Upload className="w-4 h-4 text-[#FF184C]" />
          Choose CSV File
          <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
        </label>

        <textarea
          rows={6}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          className="w-full p-3 rounded-xl border border-gray-200 font-mono text-[11px] focus:outline-none focus:border-[#FF184C]"
        />

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-medium text-gray-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="bg-[#FF184C] hover:bg-[#E01442] text-white px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            {importing ? 'Importing...' : 'Import Leads'}
          </button>
        </div>
      </div>
    </div>
  );
}
