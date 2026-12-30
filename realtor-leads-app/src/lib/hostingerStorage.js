const HOSTINGER_UPLOAD_URL = 'https://aliasestates.site/crm-upload-media.php';

export async function uploadDataUrlToHostinger(dataUrl, { folder = 'calendar', ownerId = 'shared', filename = 'image.jpg' } = {}) {
  try {
    const blobRes = await fetch(dataUrl);
    const blob = await blobRes.blob();
    const fd = new FormData();
    fd.append('file', blob, filename);
    fd.append('folder', folder);
    fd.append('ownerId', String(ownerId || 'shared'));

    const res = await fetch(HOSTINGER_UPLOAD_URL, {
      method: 'POST',
      body: fd,
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.ok && data?.url) {
        return data.url;
      }
    }
  } catch {
    // Fallback to inline data URL when running offline/localhost
  }
  return dataUrl;
}
