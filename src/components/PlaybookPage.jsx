import React, { useEffect, useRef, useState } from 'react';
import { FileText, Download, ArrowLeft, ExternalLink } from 'lucide-react';

const GOOGLE_FORM_EMBED_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSf4f7Qq_P0eppleWl7YdTX9xCHHixLFXucPy_haHnKEz24zHA/viewform?embedded=true';
const PLAYBOOK_PDF_URL = '/playbook.pdf';

export default function PlaybookPage() {
  const loadCountRef = useRef(0);
  const [loadingPlaybook, setLoadingPlaybook] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (!loadingPlaybook || unlocked) return undefined;

    const timer = setTimeout(() => {
      setUnlocked(true);
      setLoadingPlaybook(false);
      const opened = window.open(PLAYBOOK_PDF_URL, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = PLAYBOOK_PDF_URL;
      }
    }, 2500);

    return () => clearTimeout(timer);
  }, [loadingPlaybook, unlocked]);

  const handleIframeLoad = () => {
    loadCountRef.current += 1;
    // 1st load = initial form render; 2nd+ load = formResponse confirmation after Submit
    if (loadCountRef.current >= 2 && !loadingPlaybook && !unlocked) {
      setLoadingPlaybook(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex flex-col">
      {loadingPlaybook && (
        <div className="fixed inset-0 z-[100] bg-[#FAFAFA] flex flex-col items-center justify-center">
          <style>{`
            @keyframes aliasLogoReveal {
              0% {
                opacity: 0;
                transform: scale(0.84) translateY(8px);
                clip-path: inset(0 100% 0 0);
              }
              55% {
                opacity: 1;
                transform: scale(1.03) translateY(0);
                clip-path: inset(0 0% 0 0);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0);
                clip-path: inset(0 0% 0 0);
              }
            }
            @keyframes aliasSubFade {
              0% { opacity: 0; transform: translateY(6px); }
              100% { opacity: 1; transform: translateY(0); }
            }
            @keyframes aliasBarSweep {
              0% { transform: scaleX(0); opacity: 0.35; }
              55% { transform: scaleX(1); opacity: 1; }
              100% { transform: scaleX(1); opacity: 0.85; }
            }
          `}</style>
          <div className="flex flex-col items-center gap-3.5 px-6">
            <div style={{ animation: 'aliasLogoReveal 700ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }}>
              <img
                src="/crm/assets/alias-logo.png"
                alt="ALIAS Estates"
                className="h-11 sm:h-12 w-auto object-contain"
              />
            </div>
            <div
              className="w-24 h-0.5 rounded-full bg-gradient-to-r from-[#FF184C] via-rose-400 to-[#FF184C] origin-left"
              style={{ animation: 'aliasBarSweep 1600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms infinite' }}
            />
            <div
              className="text-sm font-semibold tracking-widest uppercase text-[#FF184C]"
              style={{ animation: 'aliasSubFade 450ms ease-out 240ms both' }}
            >
              Playbook
            </div>
          </div>
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-gray-200/80">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to ALIAS Estates
          </a>
          <div className="flex items-center gap-2">
            <img src="/crm/assets/alias-logo.png" alt="ALIAS Estates" className="h-6 object-contain" />
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF184C]">
              Playbook
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 border border-rose-100 text-[#FF184C] text-[11px] font-bold uppercase tracking-wider">
            <FileText className="w-3.5 h-3.5" />
            Exclusive Resource
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
            Get the ALIAS <span className="font-serif italic text-[#FF184C]">Playbook</span>
          </h1>
          <p className="text-sm text-gray-500 max-w-lg mx-auto">
            Fill out the quick form below to unlock and open the ALIAS Playbook PDF.
          </p>
        </div>

        {unlocked && (
          <div className="rounded-3xl bg-white border border-gray-200/90 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm sm:text-base font-bold text-gray-900">
                Your ALIAS Playbook is ready
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Use the buttons below if it didn&apos;t open automatically.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={PLAYBOOK_PDF_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] text-white transition"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open PDF
              </a>
              <a
                href={PLAYBOOK_PDF_URL}
                download="ALIAS-Playbook.pdf"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold bg-gray-900 hover:bg-gray-800 text-white transition"
              >
                <Download className="w-3.5 h-3.5" />
                Download
              </a>
            </div>
          </div>
        )}

        <div className="rounded-3xl bg-white border border-gray-200/90 shadow-[0_8px_30px_rgba(17,24,39,0.04)] overflow-hidden">
          <iframe
            src={GOOGLE_FORM_EMBED_URL}
            title="ALIAS Playbook Request Form"
            onLoad={handleIframeLoad}
            className="w-full h-[780px] sm:h-[840px] border-0"
          >
            Loading…
          </iframe>
        </div>
      </main>
    </div>
  );
}
