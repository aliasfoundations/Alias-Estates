import React, { useState } from 'react';
import { CheckCircle2, FileText, FileCheck, Receipt, Printer, Download } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DocumentTemplateView from './DocumentTemplateView';

const DOC_TABS = [
  { key: 'PROPOSAL', label: 'Proposal', icon: FileText },
  { key: 'CONTRACT', label: 'Contract', icon: FileCheck },
  { key: 'INVOICE', label: 'Invoice', icon: Receipt },
];

export default function ProposalPage({ documents = [], onUpdateDocStatus }) {
  const { realtor } = useAuth();
  const [activeTab, setActiveTab] = useState('PROPOSAL');

  const doc = documents.find((d) => d.doc_type === activeTab);

  const isCompleted =
    doc?.status === 'Approved' || doc?.status === 'Signed' || doc?.status === 'Paid';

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

          {(() => {
            const pdfSrc = doc?.details?.pdfDataUrl || doc?.details?.pdfUrl;
            if (pdfSrc) {
              return (
                <div className="space-y-3">
                  <div className="flex justify-end print:hidden">
                    <a
                      href={pdfSrc}
                      download={`${doc.doc_type.toLowerCase()}-${doc.details?.invoiceNumber || 'alias'}.pdf`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gray-900 hover:bg-[#FF184C] text-white transition"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Open / Download PDF
                    </a>
                  </div>
                  <iframe
                    src={`${pdfSrc}#view=FitH`}
                    title={doc.title || doc.doc_type}
                    className="w-full h-[78vh] min-h-[540px] rounded-2xl border border-[#E5E7EB] bg-white shadow-sm"
                  />
                </div>
              );
            }
            return (
              <DocumentTemplateView
                docType={activeTab}
                doc={doc}
                client={realtor}
                editable={false}
              />
            );
          })()}
        </div>
      )}
    </div>
  );
}
