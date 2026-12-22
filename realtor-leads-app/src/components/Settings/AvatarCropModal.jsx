import React, { useEffect, useRef, useState } from 'react';
import { X, ZoomIn, ZoomOut, Check } from 'lucide-react';

const CROP_SIZE = 240;

function exportCroppedAvatar(img, { offsetX, offsetY, zoom }) {
  const baseScale = CROP_SIZE / Math.min(img.naturalWidth, img.naturalHeight);
  const scaleTotal = baseScale * zoom;
  const dispW = img.naturalWidth * scaleTotal;
  const dispH = img.naturalHeight * scaleTotal;
  const imgLeft = (CROP_SIZE - dispW) / 2 + offsetX;
  const imgTop = (CROP_SIZE - dispH) / 2 + offsetY;

  const sx = Math.max(0, -imgLeft / scaleTotal);
  const sy = Math.max(0, -imgTop / scaleTotal);
  const sSize = CROP_SIZE / scaleTotal;

  const sizes = [128, 96, 72, 64];
  const qualities = [0.8, 0.65, 0.5, 0.38, 0.28];
  let best = '';

  for (const size of sizes) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, size, size);

    for (const q of qualities) {
      const url = canvas.toDataURL('image/jpeg', q);
      best = url;
      if (url.length <= 5000) {
        return url;
      }
    }
  }
  return best;
}

export default function AvatarCropModal({ imageSrc, onCancel, onConfirm, saving }) {
  const imgRef = useRef(null);
  const dragRef = useRef(null);
  const [imgSize, setImgSize] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setImgSize(null);
  }, [imageSrc]);

  const clampOffset = (x, y, z, size = imgSize) => {
    if (!size) return { x: 0, y: 0 };
    const baseScale = CROP_SIZE / Math.min(size.w, size.h);
    const dispW = size.w * baseScale * z;
    const dispH = size.h * baseScale * z;
    const maxX = Math.max(0, (dispW - CROP_SIZE) / 2);
    const maxY = Math.max(0, (dispH - CROP_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handleZoomChange = (nextZoom) => {
    const z = Math.min(3, Math.max(1, Number(nextZoom)));
    setZoom(z);
    setOffset((prev) => clampOffset(prev.x, prev.y, z));
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset(clampOffset(dragRef.current.origX + dx, dragRef.current.origY + dy, zoom));
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const handleSave = () => {
    if (!imgRef.current) return;
    const dataUrl = exportCroppedAvatar(imgRef.current, {
      offsetX: offset.x,
      offsetY: offset.y,
      zoom,
    });
    onConfirm(dataUrl);
  };

  const baseScale = imgSize ? CROP_SIZE / Math.min(imgSize.w, imgSize.h) : 1;
  const dispW = imgSize ? imgSize.w * baseScale * zoom : CROP_SIZE;
  const dispH = imgSize ? imgSize.h * baseScale * zoom : CROP_SIZE;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-sm rounded-3xl bg-white border border-gray-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Adjust Profile Photo</h3>
            <p className="text-[11px] text-gray-500">Drag to position &amp; zoom inside the circle</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex flex-col items-center gap-5 bg-[#FAFAFB]">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: CROP_SIZE, height: CROP_SIZE }}
            className="relative overflow-hidden rounded-full bg-gray-900 touch-none select-none cursor-grab active:cursor-grabbing ring-4 ring-white shadow-lg"
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              onLoad={(e) => {
                const w = e.currentTarget.naturalWidth;
                const h = e.currentTarget.naturalHeight;
                setImgSize({ w, h });
              }}
              style={{
                width: dispW,
                height: dispH,
                maxWidth: 'none',
                position: 'absolute',
                left: (CROP_SIZE - dispW) / 2 + offset.x,
                top: (CROP_SIZE - dispH) / 2 + offset.y,
              }}
              className="pointer-events-none select-none"
            />
            <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-black/15 pointer-events-none" />
          </div>

          <div className="w-full flex items-center gap-3 px-2">
            <button
              type="button"
              onClick={() => handleZoomChange(zoom - 0.15)}
              className="p-1.5 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 transition cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <input
              type="range"
              min="1"
              max="3"
              step="0.02"
              value={zoom}
              onChange={(e) => handleZoomChange(e.target.value)}
              className="flex-1 accent-[#FF184C] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => handleZoomChange(zoom + 0.15)}
              className="p-1.5 rounded-full text-gray-500 hover:text-gray-900 hover:bg-gray-200/70 transition cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-gray-100 bg-white flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={saving}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!imgSize || saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold bg-[#FF184C] hover:bg-[#E01442] disabled:opacity-50 text-white transition cursor-pointer"
          >
            <Check className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Photo'}
          </button>
        </div>
      </div>
    </div>
  );
}
