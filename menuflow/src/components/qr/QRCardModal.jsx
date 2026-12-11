import { useEffect, useState } from 'react';
import { Download, Printer, ExternalLink } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { generateQRDataUrl, downloadQRPng, getPublicMenuUrl } from '../../utils/qr';

export default function QRCardModal({ open, onClose, restaurant, table = null }) {
  const [qrSrc, setQrSrc] = useState('');
  const targetUrl = restaurant
    ? getPublicMenuUrl(restaurant.slug, table?.table_number ?? null)
    : '';

  useEffect(() => {
    if (!open || !targetUrl) return;
    generateQRDataUrl(targetUrl, { width: 512 }).then(setQrSrc);
  }, [open, targetUrl]);

  const handleDownload = () => {
    const suffix = table ? `table-${table.table_number}` : 'menu';
    downloadQRPng(targetUrl, `${restaurant?.slug || 'menuflow'}-${suffix}.png`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={table ? `Table ${table.table_number} QR Card` : 'Public Menu QR Code'}
      subtitle={table?.label || restaurant?.name}
      maxWidth="max-w-md"
    >
      <div className="space-y-5">
        <div
          id="qr-print-area"
          className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col items-center text-center shadow-subtle"
        >
          {restaurant?.logo_url && (
            <img
              src={restaurant.logo_url}
              alt={restaurant.name}
              className="h-12 w-12 rounded-xl object-cover border border-gray-100 mb-3"
            />
          )}
          <h4 className="text-base font-bold text-gray-900">{restaurant?.name}</h4>
          <p className="text-xs font-medium text-gray-500 mt-0.5">
            {table ? `Table ${table.table_number}${table.label ? ` • ${table.label}` : ''}` : 'Scan to view our digital menu'}
          </p>

          <div className="my-5 p-3 bg-white rounded-2xl border border-gray-100 shadow-subtle">
            {qrSrc ? (
              <img src={qrSrc} alt="QR Code" className="w-52 h-52 object-contain" />
            ) : (
              <div className="w-52 h-52 bg-gray-100 animate-pulse rounded-xl" />
            )}
          </div>

          <p className="text-[11px] text-gray-400 font-medium tracking-wide uppercase">
            Scan with camera • Powered by MenuFlow
          </p>
        </div>

        <div className="rounded-lg bg-gray-50 border border-gray-200/80 px-3 py-2 flex items-center justify-between gap-2">
          <span className="text-xs text-gray-600 truncate font-mono">{targetUrl}</span>
          <a
            href={targetUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue-600 hover:text-blue-700 shrink-0"
            title="Open public menu"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="secondary" onClick={handleDownload}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
          <Button variant="primary" onClick={handlePrint}>
            <Printer className="h-4 w-4" />
            Print Card
          </Button>
        </div>
      </div>
    </Modal>
  );
}
