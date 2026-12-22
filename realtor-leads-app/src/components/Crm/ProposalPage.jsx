import React, { useState, useEffect } from 'react';
import { CheckCircle2, FileText, FileCheck, Receipt, Printer, Download, Eye, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DocumentTemplateView from './DocumentTemplateView';
import PdfCanvasViewer from './PdfCanvasViewer';

const DOC_TABS = [
  { key: 'PROPOSAL', label: 'Proposal', icon: FileText },
  { key: 'CONTRACT', label: 'Contract', icon: FileCheck },
  { key: 'INVOICE', label: 'Invoice', icon: Receipt },
];

export default function ProposalPage({ documents = [], onUpdateDocStatus }) {
  const { realtor } = useAuth();
  const [activeTab, setActiveTab] = useState('PROPOSAL');
  const [viewerDoc, setViewerDoc] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async (src, filename) => {
    if (!src || downloading) return;
    setDownloading(true);
    try {
      const res = await fetch(src, { credentials: 'same-origin' });
      if (!res.ok) throw new Error(`Download failed (${res.status})`);
      const blob = new Blob([await res.arrayBuffer()], { type: 'application/pdf' });
      const file = new File([blob], filename, { type: 'application/pdf' });

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }

      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
    } catch (err) {
      if (err?.name !== 'AbortError') {
        window.open(src, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setDownloading(false);
    }
  };

  useEffect(() => {
    if (!viewerDoc) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewerDoc(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewerDoc]);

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
                <div className="rounded-[24px] bg-white border border-gray-200/90 shadow-[0_4px_16px_rgba(17,24,39,0.04)] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 text-[#FF184C] flex items-center justify-center shrink-0">
                      {doc.doc_type === 'INVOICE' ? (
                        <Receipt className="w-6 h-6" />
                      ) : doc.doc_type === 'CONTRACT' ? (
                        <FileCheck className="w-6 h-6" />
                      ) : (
                        <FileText className="w-6 h-6" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-[#FF184C]">
                        {doc.doc_type} • {doc.amount || '$1,000'}
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                        {doc.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-gray-500">
                        {doc.summary || `${doc.doc_type} PDF document`}
                        {doc.due_date ? ` • ${doc.due_date}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setViewerDoc({
                          src: pdfSrc,
                          title: doc.title || doc.doc_type,
                          filename: `${doc.doc_type.toLowerCase()}-${doc.details?.invoiceNumber || 'alias'}.pdf`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white shadow-xs transition cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View Doc
                    </button>
                    <button
                      type="button"
                      disabled={downloading}
                      onClick={() =>
                        handleDownload(
                          pdfSrc,
                          `${doc.doc_type.toLowerCase()}-${doc.details?.invoiceNumber || 'alias'}.pdf`
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-gray-900 hover:bg-gray-800 disabled:opacity-60 text-white transition cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {downloading ? 'Preparing...' : 'Download'}
                    </button>
                  </div>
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

      {viewerDoc && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-[#F5F5F7] print:hidden">
          <div className="pt-[env(safe-area-inset-top)] bg-white border-b border-gray-200 shadow-xs shrink-0">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <button
                type="button"
                onClick={() => setViewerDoc(null)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>
              <div className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                {viewerDoc.title}
              </div>
              <button
                type="button"
                disabled={downloading}
                onClick={() => handleDownload(viewerDoc.src, viewerDoc.filename)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] disabled:opacity-60 text-white transition shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{downloading ? 'Preparing...' : 'Download'}</span>
              </button>
            </div>
          </div>
          <PdfCanvasViewer src={viewerDoc.src} />
        </div>
      )}
    </div>
  );
}
