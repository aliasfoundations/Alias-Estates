export function isDirectImageUrl(url) {
  if (!url) return false;
  const lower = String(url).toLowerCase().trim();
  if (lower.includes('drive.google.com') || lower.includes('docs.google.com')) return false;
  if (lower.startsWith('data:image/')) return true;
  if (lower.includes('images.unsplash.com')) return true;
  return /\.(png|jpe?g|webp|gif|svg|avif)(\?.*)?$/i.test(lower);
}

export function parseCalendarMedia(raw) {
  if (!raw) return { driveUrl: '', previewImage: '' };
  const str = String(raw).trim();
  if (str.startsWith('{')) {
    try {
      const parsed = JSON.parse(str);
      return {
        driveUrl: parsed.driveUrl ? String(parsed.driveUrl).trim() : '',
        previewImage: parsed.previewImage ? String(parsed.previewImage).trim() : '',
      };
    } catch {
      // fall through to plain string handling
    }
  }
  if (isDirectImageUrl(str)) {
    return { driveUrl: '', previewImage: str };
  }
  return { driveUrl: str, previewImage: '' };
}

export function serializeCalendarMedia(driveUrl, previewImage) {
  const drive = String(driveUrl || '').trim();
  const preview = String(previewImage || '').trim();
  if (drive && preview) {
    return JSON.stringify({ driveUrl: drive, previewImage: preview });
  }
  return preview || drive || '';
}

/**
 * Compresses a showcase image to a minimal ~2-4 KB WebP/JPEG data URL
 * strictly for calendar card display.
 */
export function compressCalendarThumbnail(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const tryEncode = (maxDim, mime, quality) => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          return canvas.toDataURL(mime, quality);
        };

        const attempts = [
          [220, 'image/webp', 0.6],
          [200, 'image/webp', 0.42],
          [180, 'image/webp', 0.3],
          [150, 'image/webp', 0.25],
          [180, 'image/jpeg', 0.45],
          [150, 'image/jpeg', 0.32],
          [120, 'image/jpeg', 0.25],
        ];

        let best = '';
        for (const [dim, mime, q] of attempts) {
          const out = tryEncode(dim, mime, q);
          if (!best || out.length < best.length) best = out;
          if (out.startsWith(`data:${mime}`) && out.length <= 5500) {
            resolve(out);
            return;
          }
        }
        resolve(best);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
