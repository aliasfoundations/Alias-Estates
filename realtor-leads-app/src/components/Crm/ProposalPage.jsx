import React, { useState } from 'react';
import { CheckCircle2, FileText, FileCheck, Receipt, Sparkles } from 'lucide-react';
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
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
        <>
          <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#FF184C]">
                <span>{doc.doc_type}</span>
                <span>•</span>
                <span
                  className={isCompleted ? 'text-emerald-600' : 'text-[#FF184C]'}
                >
                  {doc.status}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{doc.title}</h2>
              <p className="text-sm text-gray-600 leading-relaxed">{doc.summary}</p>
            </div>

            <div className="rounded-2xl bg-[#FAFAFA] border border-[#E5E7EB] p-5 min-w-[230px] space-y-3">
              <div className="text-xs font-medium uppercase tracking-wider text-gray-500">
                {doc.doc_type === 'INVOICE' ? 'Amount Due' : 'Investment'}
              </div>
              <div className="text-3xl font-bold text-gray-900">
                <span className="font-playfair-accent">{doc.amount || '$2,400'}</span>
              </div>
              <div className="text-xs text-gray-500">{doc.due_date || 'Monthly'}</div>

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
                  className={`w-full py-2.5 px-4 rounded-full text-xs font-semibold transition cursor-pointer ${
                    isCompleted
                      ? 'bg-emerald-600 text-white cursor-default'
                      : 'bg-[#FF184C] hover:bg-[#E01442] text-white'
                  }`}
                >
                  {isCompleted
                    ? `${doc.status} ✓`
                    : doc.doc_type === 'CONTRACT'
                    ? 'Sign Contract'
                    : 'Approve Proposal'}
                </button>
              )}
            </div>
          </div>

          {doc.doc_type === 'PROPOSAL' && Array.isArray(details.deliverables) && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#FF184C]" />
                <h3 className="text-base font-bold text-gray-900">Included Deliverables</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {details.deliverables.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gray-100 bg-[#FAFAFA] p-4 flex items-start gap-3"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#FF184C] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{item.name}</div>
                      <p className="text-xs text-gray-500 mt-1">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {doc.doc_type === 'CONTRACT' && Array.isArray(details.clauses) && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-gray-900">Agreement Terms</h3>
              <div className="space-y-3">
                {details.clauses.map((clause, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-gray-100 bg-[#FAFAFA] p-4"
                  >
                    <div className="text-sm font-semibold text-gray-900">{clause.heading}</div>
                    <p className="text-xs text-gray-600 mt-1 leading-relaxed">{clause.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {doc.doc_type === 'INVOICE' && Array.isArray(details.lineItems) && (
            <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-gray-900">Invoice Breakdown</h3>
              <div className="divide-y divide-gray-100">
                {details.lineItems.map((row, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-medium text-gray-900">{row.item}</div>
                      <div className="text-xs text-gray-400">Qty: {row.qty}</div>
                    </div>
                    <div className="font-semibold text-gray-900">{row.price}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
