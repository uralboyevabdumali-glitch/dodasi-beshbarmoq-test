import QRCode from 'qrcode';

export function getPublicMenuUrl(restaurantSlug, tableNumber = null) {
  const baseUrl = (import.meta.env.VITE_APP_URL || window.location.origin).replace(/\/$/, '');
  const path = `/menu/${restaurantSlug}`;
  if (tableNumber !== null && tableNumber !== undefined && String(tableNumber).trim() !== '') {
    return `${baseUrl}${path}?table=${encodeURIComponent(String(tableNumber).trim())}`;
  }
  return `${baseUrl}${path}`;
}

export async function generateQRDataUrl(url, options = {}) {
  return QRCode.toDataURL(url, {
    width: options.width || 512,
    margin: 2,
    color: {
      dark: '#111827',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'H',
  });
}

export async function downloadQRPng(url, filename = 'menuflow-qr.png') {
  const dataUrl = await generateQRDataUrl(url, { width: 1024 });
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
