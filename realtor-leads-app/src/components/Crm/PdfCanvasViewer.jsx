import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function PdfCanvasViewer({ src }) {
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!src) return;
    let cancelled = false;
    let loadingTask = null;

    async function renderPdf() {
      setLoading(true);
      setError('');
      const container = containerRef.current;
      if (container) container.innerHTML = '';

      try {
        const res = await fetch(src, { credentials: 'same-origin' });
        if (!res.ok) {
          throw new Error(`Failed to fetch PDF (${res.status})`);
        }
        const arrayBuf = await res.arrayBuffer();
        if (cancelled || !containerRef.current) return;

        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuf) });
        const pdf = await loadingTask.promise;
        if (cancelled || !containerRef.current) return;

        const dpr = Math.min(window.devicePixelRatio || 2, 3);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          const page = await pdf.getPage(pageNum);
          if (cancelled || !containerRef.current) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const targetWidth = Math.max(containerRef.current.clientWidth - 24, 320);
          const fitScale = (targetWidth / baseViewport.width) * dpr;
          const renderScale = Math.max(fitScale, 2);
          const viewport = page.getViewport({ scale: renderScale });

          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          canvas.className = 'w-full h-auto block rounded-xl shadow-[0_4px_20px_rgba(17,24,39,0.08)] bg-white';

          const ctx = canvas.getContext('2d');
          await page.render({ canvasContext: ctx, viewport }).promise;
          if (cancelled || !containerRef.current) return;

          containerRef.current.appendChild(canvas);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || 'Could not render PDF preview.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    renderPdf();
    return () => {
      cancelled = true;
      if (loadingTask) {
        loadingTask.destroy().catch(() => {});
      }
    };
  }, [src]);

  return (
    <div className="flex-1 overflow-y-auto overscroll-contain bg-[#EAEAEA] px-3 py-4 sm:p-6">
      {loading && (
        <div className="max-w-3xl mx-auto py-16 text-center text-xs font-medium text-gray-500">
          Loading document...
        </div>
      )}
      {error && (
        <div className="max-w-md mx-auto my-12 rounded-2xl bg-white border border-gray-200 p-6 text-center text-sm text-gray-600">
          {error} Please use the Download button above to open the PDF.
        </div>
      )}
      <div
        ref={containerRef}
        className="max-w-3xl mx-auto space-y-4"
      />
    </div>
  );
}
