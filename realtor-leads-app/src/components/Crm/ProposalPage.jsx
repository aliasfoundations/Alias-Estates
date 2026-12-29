import React, { Suspense, lazy, useState, useEffect } from 'react';
import { CheckCircle2, FileText, FileCheck, Receipt, Printer, Download, Eye, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import DocumentTemplateView from './DocumentTemplateView';

const PdfCanvasViewer = lazy(() => import('./PdfCanvasViewer'));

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
    <div className="stagger-children space-y-6 max-w-3xl mx-auto">
      <div className="space-y-4 print:hidden">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Your <span className="font-playfair-accent">Proposal &amp; Docs</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Prepared for {realtor?.full_name || 'Client'} &middot; {realtor?.brokerage || 'ALIAS Estates'}
          </p>
        </div>

        <div className="liquid-glass-bar relative grid grid-cols-3 sm:inline-grid sm:grid-cols-3 rounded-full p-1 select-none">
          <div
            aria-hidden="true"
            style={{
              width: 'calc((100% - 0.5rem) / 3)',
              transform: `translate3d(${Math.max(0, DOC_TABS.findIndex((t) => t.key === activeTab)) * 100}%, 0, 0)`,
              transition: 'transform 380ms cubic-bezier(0.28, 1.48, 0.52, 1)',
            }}
            className="liquid-glass-pill pointer-events-none absolute top-1 bottom-1 left-1 rounded-full"
          />
          {DOC_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3 sm:px-5 py-2 rounded-full text-xs font-semibold transition-colors duration-200 cursor-pointer ${
                  active ? 'text-[#FF184C]' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${active ? 'text-[#FF184C]' : ''}`} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {!doc ? (
        <div key={`empty-${activeTab}`} className="tab-enter bg-white border border-gray-200/80 rounded-3xl p-10 text-center text-sm text-gray-500">
          No {activeTab.toLowerCase()} has been published yet.
        </div>
      ) : (() => {
        const pdfSrc = doc?.details?.pdfDataUrl || doc?.details?.pdfUrl;
        const filename = `${doc.doc_type.toLowerCase()}-${doc.details?.invoiceNumber || 'alias'}.pdf`;

        if (pdfSrc) {
          return (
            <div className="liquid-glass-card rounded-3xl overflow-hidden">
              <div className="px-5 py-3.5 sm:px-7 border-b border-gray-100 flex items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.08em] text-gray-400">
                  {doc.doc_type === 'INVOICE' ? (
                    <Receipt className="w-3.5 h-3.5 text-[#FF184C]" />
                  ) : doc.doc_type === 'CONTRACT' ? (
                    <FileCheck className="w-3.5 h-3.5 text-[#FF184C]" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-[#FF184C]" />
                  )}
                  <span>{doc.doc_type}</span>
                </div>

                {doc.doc_type !== 'CONTRACT' && (
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-[#FF184C]'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        isCompleted ? 'bg-emerald-500' : 'bg-[#FF184C]'
                      }`}
                    />
                    {doc.status}
                  </div>
                )}
              </div>

              <div className="p-5 sm:p-7 space-y-5">
                <div className="space-y-1.5">
                  <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-gray-900">
                    {doc.title}
                  </h2>
                  {doc.summary && (
                    <p className="text-sm text-gray-500 leading-relaxed">{doc.summary}</p>
                  )}
                </div>

                {(doc.amount || doc.due_date) && (
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                    {doc.amount && (
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                          Amount
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-gray-900">
                          {doc.amount}
                        </div>
                      </div>
                    )}
                    {doc.due_date && (
                      <div>
                        <div className="text-[11px] font-medium uppercase tracking-wider text-gray-400">
                          {doc.doc_type === 'INVOICE' ? 'Due Date' : 'Date'}
                        </div>
                        <div className="mt-0.5 text-sm font-semibold text-gray-900">
                          {doc.due_date}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="px-5 py-4 sm:px-7 bg-[#FAFAFB] border-t border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setViewerDoc({
                        src: pdfSrc,
                        title: doc.title || doc.doc_type,
                        filename,
                      })
                    }
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Document
                  </button>
                  <button
                    type="button"
                    disabled={downloading}
                    onClick={() => handleDownload(pdfSrc, filename)}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white border border-gray-200 hover:bg-gray-50 disabled:opacity-60 text-gray-800 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {downloading ? 'Preparing...' : 'Download'}
                  </button>
                </div>

                {doc.doc_type === 'PROPOSAL' && (
                  <button
                    type="button"
                    disabled={isCompleted}
                    onClick={() => onUpdateDocStatus(doc.id, 'Approved')}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-50 text-emerald-700 cursor-default'
                        : 'bg-[#FF184C] hover:bg-[#E01442] text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isCompleted ? doc.status : 'Approve Proposal'}
                  </button>
                )}
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
              {doc.doc_type !== 'CONTRACT' && (
                <div className="inline-flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-white border border-gray-200 text-gray-700">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 'bg-[#FF184C]'
                    }`}
                  />
                  <span>Status: {doc.status}</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 transition cursor-pointer"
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
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      isCompleted
                        ? 'bg-emerald-600 text-white cursor-default'
                        : 'bg-[#FF184C] hover:bg-[#E01442] text-white'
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

            <DocumentTemplateView
              docType={activeTab}
              doc={doc}
              client={realtor}
              editable={false}
            />
          </div>
        );
      })()}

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
          <Suspense fallback={<div className="flex-1 flex items-center justify-center text-sm text-neutral-400">Loading PDF viewer...</div>}>
            <PdfCanvasViewer src={viewerDoc.src} />
          </Suspense>
        </div>
      )}
    </div>
  );
}
