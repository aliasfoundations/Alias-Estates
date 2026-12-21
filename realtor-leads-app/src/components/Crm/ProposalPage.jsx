import React, { useState } from 'react';
import { CheckCircle2, FileText, FileCheck, Receipt, Printer } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DOC_TABS = [
  { key: 'PROPOSAL', label: 'Proposal', icon: FileText },
  { key: 'CONTRACT', label: 'Contract', icon: FileCheck },
  { key: 'INVOICE', label: 'Invoice', icon: Receipt },
];

export default function ProposalPage({ documents = [], onUpdateDocStatus }) {
  const { realtor } = useAuth();
  const [activeTab, setActiveTab] = useState('PROPOSAL');

  const doc = documents.find((d) => d.doc_type === activeTab);
  const details = doc?.details || {};

  const isCompleted =
    doc?.status === 'Approved' || doc?.status === 'Signed' || doc?.status === 'Paid';

  // Normalize rows for the PDF table across Proposal, Contract, and Invoice
  const tableRows = (() => {
    if (doc?.doc_type === 'INVOICE' && Array.isArray(details.lineItems) && details.lineItems.length > 0) {
      return details.lineItems.map((r) => ({
        desc: r.item,
        qty: r.qty || '01',
        price: r.price || doc.amount || '$0',
        subtotal: r.price === 'INCLUDED' ? '$0' : r.price || doc.amount || '$0',
      }));
    }
    if (doc?.doc_type === 'PROPOSAL' && Array.isArray(details.deliverables) && details.deliverables.length > 0) {
      return details.deliverables.map((d, i) => ({
        desc: `${d.name}${d.detail ? ` — ${d.detail}` : ''}`,
        qty: '01',
        price: i === 0 ? doc.amount || '$2,400' : 'INCLUDED',
        subtotal: i === 0 ? doc.amount || '$2,400' : '$0',
      }));
    }
    if (doc?.doc_type === 'CONTRACT' && Array.isArray(details.clauses) && details.clauses.length > 0) {
      return details.clauses.map((c, i) => ({
        desc: `${c.heading}${c.text ? ` — ${c.text}` : ''}`,
        qty: '01',
        price: i === 0 ? doc.amount || '$2,400' : 'INCLUDED',
        subtotal: i === 0 ? doc.amount || '$2,400' : '$0',
      }));
    }
    return [
      {
        desc: doc?.title || `${activeTab} — ALIAS Estates`,
        qty: '01',
        price: doc?.amount || 'INCLUDED',
        subtotal: doc?.amount || 'INCLUDED',
      },
    ];
  })();

  const paddedRows = [...tableRows];
  while (paddedRows.length < 4) {
    paddedRows.push({ desc: '', qty: '', price: '', subtotal: '' });
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Your <span className="font-playfair-accent">Proposal &amp; Docs</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Proposal, Contract, and Invoice prepared for {realtor?.full_name || 'Client'} •{' '}
            {realtor?.brokerage || 'ALIAS Estates'}.
          </p>
        </div>

        <div className="inline-flex rounded-full bg-white border border-[#E5E7EB] p-1 self-start sm:self-auto">
          {DOC_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  active ? 'bg-[#FF184C] text-white' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {!doc ? (
        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-8 text-center text-sm text-gray-500">
          No {activeTab.toLowerCase()} has been published yet.
        </div>
      ) : (
        <div className="space-y-3">
          {/* Action Bar above PDF sheet */}
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700">
              <span
                className={`w-2 h-2 rounded-full ${
                  isCompleted ? 'bg-emerald-500' : 'bg-[#FF184C]'
                }`}
              />
              <span>Status: {doc.status}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / PDF
              </button>

              {doc.doc_type !== 'INVOICE' && (
                <button
                  type="button"
                  disabled={isCompleted}
                  onClick={() =>
                    onUpdateDocStatus(
                      doc.id,
                      doc.doc_type === 'CONTRACT' ? 'Signed' : 'Approved'
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                    isCompleted
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-[#FF184C] hover:bg-[#E01442] text-white shadow-xs'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isCompleted
                    ? `${doc.status}`
                    : doc.doc_type === 'CONTRACT'
                    ? 'Sign Contract'
                    : 'Approve Proposal'}
                </button>
              )}
            </div>
          </div>

          {/* ALIAS PDF Document Sheet */}
          <div className="bg-[#F4EFE6] border border-[#E2DBD0] rounded-2xl shadow-[0_12px_36px_rgba(17,24,39,0.08)] p-6 sm:p-10 md:p-12 text-[#1F2937] space-y-7">
            {/* Top Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-3xl sm:text-4xl font-light tracking-wide text-[#FF184C] uppercase">
                  {doc.doc_type}
                </h2>
                <div className="mt-4 space-y-1 text-[11px] sm:text-xs text-gray-700">
                  <div>
                    <span className="font-semibold uppercase tracking-wider text-gray-500">
                      {doc.doc_type} REF:{' '}
                    </span>
                    <span className="font-semibold text-gray-900">
                      {details.invoiceNumber || doc.title}
                    </span>
                  </div>
                  {details.issueDate && (
                    <div>
                      <span className="font-semibold uppercase tracking-wider text-gray-500">
                        DATE:{' '}
                      </span>
                      <span>{details.issueDate}</span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold uppercase tracking-wider text-gray-500">
                      {doc.doc_type === 'INVOICE' ? 'DUE DATE: ' : 'EFFECTIVE / TERM: '}
                    </span>
                    <span>{doc.due_date || 'Monthly'}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-xs sm:text-sm font-medium tracking-[0.14em] text-[#FF184C] uppercase leading-tight">
                  ALIAS
                  <br />
                  FOUNDATIONS
                </div>
                <div className="mt-3 text-[10.5px] sm:text-[11px] text-gray-600 leading-relaxed">
                  <div>{realtor?.city_market || 'Dubai Hills Estate, Dubai'}</div>
                  <div>{details.contactEmail || 'billing@aliasfoundation.org'}</div>
                </div>
              </div>
            </div>

            {/* Bill To / Prepared For & Payment / Status */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-1">
              <div>
                <div className="font-playfair-accent text-base text-gray-900 !not-italic font-serif italic mb-1">
                  {doc.doc_type === 'INVOICE' ? 'Bill To:' : 'Prepared For:'}
                </div>
                <div className="text-xs font-semibold text-gray-900">
                  {realtor?.full_name || 'Client'}
                  {realtor?.brokerage ? ` • ${realtor.brokerage}` : ''}
                </div>
                <div className="text-xs text-gray-600">
                  {realtor?.city_market || 'ALIAS Estates'}
                </div>
                <div className="text-xs text-gray-600">
                  {realtor?.contact_email || realtor?.email}
                </div>
              </div>

              <div className="sm:text-right">
                <div className="font-serif italic text-base text-gray-900 mb-1">
                  {doc.doc_type === 'INVOICE' ? 'Payment Method' : 'Document Status'}
                </div>
                <div className="text-xs font-semibold text-gray-900">
                  {details.issuer || 'ALIAS Foundations Inc.'}
                </div>
                <div className="text-xs text-gray-600">
                  {doc.doc_type === 'INVOICE'
                    ? 'Bank Transfer / Stripe'
                    : `Status: ${doc.status}`}
                </div>
                <div className="text-xs font-semibold text-[#FF184C] mt-0.5">
                  {doc.status}
                </div>
              </div>
            </div>

            {/* Bordered Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-800 text-xs">
                <thead>
                  <tr className="border-b border-gray-800 bg-[#EFE9DE]">
                    <th className="text-left font-semibold uppercase tracking-wider px-3 py-2.5 border-r border-gray-800">
                      Description
                    </th>
                    <th className="text-center font-semibold uppercase tracking-wider px-3 py-2.5 border-r border-gray-800 w-16">
                      Qty
                    </th>
                    <th className="text-right font-semibold uppercase tracking-wider px-3 py-2.5 border-r border-gray-800 w-24">
                      Price
                    </th>
                    <th className="text-right font-semibold uppercase tracking-wider px-3 py-2.5 w-24">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {paddedRows.map((row, idx) => (
                    <tr key={idx} className="border-b border-gray-400/60 h-9">
                      <td className="px-3 py-2 border-r border-gray-800 font-medium text-gray-900">
                        {row.desc}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-800 text-center text-gray-700">
                        {row.qty}
                      </td>
                      <td className="px-3 py-2 border-r border-gray-800 text-right text-gray-800">
                        {row.price}
                      </td>
                      <td className="px-3 py-2 text-right font-medium text-gray-900">
                        {row.subtotal}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-gray-800 border-b border-gray-400/60">
                    <td colSpan={3} className="px-3 py-2 text-right uppercase tracking-wider font-semibold text-gray-700 border-r border-gray-800">
                      Subtotal
                    </td>
                    <td className="px-3 py-2 text-right font-semibold text-gray-900">
                      {doc.amount || '$0'}
                    </td>
                  </tr>
                  <tr className="border-b border-gray-400/60">
                    <td colSpan={3} className="px-3 py-2 text-right uppercase tracking-wider font-semibold text-gray-700 border-r border-gray-800">
                      Tax (0%)
                    </td>
                    <td className="px-3 py-2 text-right text-gray-700">$0</td>
                  </tr>
                  <tr className="border-t border-gray-800 bg-[#EFE9DE]">
                    <td colSpan={3} className="px-3 py-2.5 text-right font-serif italic text-base text-[#FF184C] border-r border-gray-800">
                      Grand Total
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-sm text-[#FF184C]">
                      {doc.amount || '$0'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Signatures */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
              <div>
                <div className="font-serif italic text-sm text-gray-900 mb-3">
                  Authorized Signature
                </div>
                <div className="font-serif italic text-lg text-gray-700 pb-1 border-b border-gray-800">
                  Praveen Bruce
                </div>
                <div className="text-[11px] text-gray-600 mt-1.5">
                  {details.authorizedSignature || 'Praveen Bruce — CEO, ALIAS Foundations'}
                </div>
              </div>

              <div className="sm:text-right">
                <div className="font-serif italic text-sm text-gray-900 mb-3">
                  Client Signature
                </div>
                <div className="font-serif italic text-lg text-gray-800 pb-1 border-b border-gray-800 min-h-[29px]">
                  {isCompleted ? `${realtor?.full_name || 'Client'} ✓` : ''}
                </div>
                <div className="text-[11px] text-gray-600 mt-1.5">
                  {realtor?.full_name || 'Client Name'} / {doc.status}
                </div>
              </div>
            </div>

            {/* Terms & Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-300/70 text-[11px] text-gray-600">
              <div>
                <div className="font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  Terms &amp; Conditions
                </div>
                <p className="leading-relaxed">
                  {doc.summary || 'Covers ALIAS Estates creative production and CRM services.'}
                </p>
              </div>
              <div className="sm:text-right">
                <div className="font-semibold uppercase tracking-wider text-gray-700 mb-1">
                  For Any Questions, Please Contact
                </div>
                <div>{details.contactEmail || 'billing@aliasfoundation.org'}</div>
              </div>
            </div>

            {/* Bottom ALIAS Estates Logo */}
            <div className="pt-4 flex justify-center">
              <img
                src="/crm/assets/alias-logo.png"
                alt="ALIAS Estates"
                className="h-9 sm:h-11 object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
