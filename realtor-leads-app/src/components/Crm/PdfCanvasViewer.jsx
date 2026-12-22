import React, { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL}pdf.worker.min.js`;

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

export default function PdfCanvasViewer({ src }) {
  const scrollRef = useRef(null);
  const containerRef = useRef(null);
  const pinchRef = useRef(null);
  const lastTapRef = useRef(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(1);

  const clampZoom = (val) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(val * 100) / 100));

  useEffect(() => {
    setZoom(1);
  }, [src]);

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
        let pdfBytes;
        if (src.startsWith('data:')) {
          const base64 = src.split(',')[1] || '';
          const binary = atob(base64);
          pdfBytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) {
            pdfBytes[i] = binary.charCodeAt(i);
          }
        } else {
          const res = await fetch(src, { credentials: 'same-origin' });
          if (!res.ok) {
            throw new Error(`Failed to fetch PDF (${res.status})`);
          }
          pdfBytes = new Uint8Array(await res.arrayBuffer());
        }
        if (cancelled || !containerRef.current) return;

        loadingTask = pdfjsLib.getDocument({ data: pdfBytes });
        const pdf = await loadingTask.promise;
        if (cancelled || !containerRef.current) return;

        const dpr = Math.min(window.devicePixelRatio || 2, 3);

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
          const page = await pdf.getPage(pageNum);
          if (cancelled || !containerRef.current) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const targetWidth = Math.max(containerRef.current.clientWidth - 24, 320);
          const fitScale = (targetWidth / baseViewport.width) * dpr;
          const renderScale = Math.max(fitScale * 1.5, 3);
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

  const getTouchDistance = (touches) => {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      pinchRef.current = {
        startDist: getTouchDistance(e.touches),
        startZoom: zoom,
      };
    } else if (e.touches.length === 1) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        setZoom((z) => (z > 1.1 ? 1 : 2));
        lastTapRef.current = 0;
      } else {
        lastTapRef.current = now;
      }
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current) {
      e.preventDefault();
      const dist = getTouchDistance(e.touches);
      const ratio = dist / pinchRef.current.startDist;
      setZoom(clampZoom(pinchRef.current.startZoom * ratio));
    }
  };

  const handleTouchEnd = (e) => {
    if (e.touches.length < 2) {
      pinchRef.current = null;
    }
  };

  return (
    <div className="relative flex-1 flex flex-col min-h-0 bg-[#EAEAEA]">
      <div
        ref={scrollRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="flex-1 overflow-auto overscroll-contain px-3 py-4 pb-20 sm:p-6 sm:pb-20"
      >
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
        <div className="max-w-3xl mx-auto">
          <div
            ref={containerRef}
            style={{ width: `${zoom * 100}%` }}
            className="space-y-4 transition-[width] duration-75 ease-out"
          />
        </div>
      </div>

      {!loading && !error && (
        <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2 z-10 inline-flex items-center gap-1 rounded-full bg-gray-900/90 backdrop-blur-md text-white px-2 py-1.5 shadow-lg border border-white/10">
          <button
            type="button"
            onClick={() => setZoom((z) => clampZoom(z - 0.25))}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            className="p-1.5 rounded-full hover:bg-white/15 disabled:opacity-40 transition cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Reset zoom"
            className="px-2.5 py-1 text-xs font-semibold tabular-nums hover:bg-white/15 rounded-full transition cursor-pointer inline-flex items-center gap-1"
          >
            <span>{Math.round(zoom * 100)}%</span>
            {zoom > 1 && <RotateCcw className="w-3 h-3 opacity-75" />}
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => clampZoom(z + 0.25))}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            className="p-1.5 rounded-full hover:bg-white/15 disabled:opacity-40 transition cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
