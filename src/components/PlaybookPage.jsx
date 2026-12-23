import React, { useEffect, useRef, useState } from 'react';
import { FileText, Download, ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';

const GOOGLE_FORM_EMBED_URL =
  'https://docs.google.com/forms/d/e/1FAIpQLSf4f7Qq_P0eppleWl7YdTX9xCHHixLFXucPy_haHnKEz24zHA/viewform?embedded=true';
const PLAYBOOK_PDF_URL = '/playbook.pdf';

export default function PlaybookPage() {
  const loadCountRef = useRef(0);
  const [submitted, setSubmitted] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [unlocked, setUnlocked] = useState(false);

  useEffect(() => {
    if (!submitted || unlocked) return undefined;

    if (countdown <= 0) {
      setUnlocked(true);
      const opened = window.open(PLAYBOOK_PDF_URL, '_blank', 'noopener,noreferrer');
      if (!opened) {
        window.location.href = PLAYBOOK_PDF_URL;
      }
      return undefined;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [submitted, countdown, unlocked]);

  const handleIframeLoad = () => {
    loadCountRef.current += 1;
    // 1st load = initial form render; 2nd+ load = formResponse confirmation after Submit
    if (loadCountRef.current >= 2 && !submitted) {
      setSubmitted(true);
      setCountdown(3);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111827] flex flex-col">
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
            Fill out the quick form below. As soon as you hit Submit, your Playbook PDF will open automatically in a few seconds.
          </p>
        </div>

        {submitted && (
          <div className="rounded-3xl bg-white border border-emerald-200 shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-gray-900">
                  {unlocked
                    ? 'Your ALIAS Playbook is ready!'
                    : `Form submitted! Opening your Playbook in ${countdown}s...`}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  If it didn&apos;t open automatically, use the button to open or download the PDF.
                </p>
              </div>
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
