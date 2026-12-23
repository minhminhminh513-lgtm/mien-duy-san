import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, QrCode, X } from 'lucide-react';

const DEFAULT_SHARED_URL =
  'https://ais-pre-drzss3r6zofvuzzqftognn-1045959168103.asia-southeast1.run.app';

interface QrShareModalProps {
  open: boolean;
  onClose: () => void;
}

function getInitialShareUrl(): string {
  if (typeof window === 'undefined') return DEFAULT_SHARED_URL;
  const host = window.location.hostname;
  if (host.startsWith('ais-dev-') || host === 'localhost' || host === '127.0.0.1') {
    return DEFAULT_SHARED_URL;
  }
  return `${window.location.origin}${window.location.pathname}`;
}

export default function QrShareModal({ open, onClose }: QrShareModalProps) {
  const [url, setUrl] = useState<string>(getInitialShareUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    const target = url.trim() || DEFAULT_SHARED_URL;
    QRCode.toDataURL(target, {
      width: 1024,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#081612',
        light: '#FFFFFF',
      },
    })
      .then((dataUrl) => {
        if (active) setQrDataUrl(dataUrl);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, url]);

  if (!open) return null;

  const handleCopy = async () => {
    const target = url.trim() || DEFAULT_SHARED_URL;
    try {
      await navigator.clipboard.writeText(target);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'kham-pha-lang-nghe-qr.png';
    link.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Mã QR mở web trò chơi"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-2xl border border-[#E6BF5E]/55 bg-[#081612] p-6 text-center shadow-[0_24px_64px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-2 inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.16em] text-[#E6BF5E] uppercase">
          <QrCode className="h-4 w-4" aria-hidden="true" />
          Mã QR Mở Web
        </div>
        <h2 className="font-display text-2xl font-extrabold text-[#F6E4B5]">
          Khám Phá Làng Nghề
        </h2>
        <p className="mt-1 text-xs text-[#C7D3CC]">
          Quét bằng camera điện thoại để vào chơi ngay, hoặc tải ảnh PNG về in ấn.
        </p>

        <div className="mx-auto mt-4 flex h-56 w-56 items-center justify-center rounded-2xl border-2 border-[#E6BF5E]/70 bg-white p-3 shadow-inner">
          {qrDataUrl ? (
            <img
              src={qrDataUrl}
              alt="Mã QR dẫn tới web trò chơi Khám Phá Làng Nghề"
              className="h-full w-full object-contain"
            />
          ) : (
            <span className="text-xs font-medium text-slate-500">Đang tạo mã QR…</span>
          )}
        </div>

        <div className="mt-4 text-left">
          <label
            htmlFor="qr-share-url"
            className="mb-1 block text-[11px] font-semibold text-[#E6BF5E]"
          >
            Đường dẫn web (có thể dán link mới sau khi xuất bản)
          </label>
          <input
            id="qr-share-url"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={DEFAULT_SHARED_URL}
            className="w-full rounded-lg border border-[#E6BF5E]/35 bg-[#0D211B] px-3 py-2 text-xs text-[#F6E4B5] placeholder:text-slate-500 focus:border-[#E6BF5E] focus:outline-none"
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E6BF5E]/45 bg-[#10261F] px-3 py-2.5 text-xs font-bold text-[#F6E4B5] transition-colors hover:bg-[#16332A] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                Đã sao chép
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-[#E6BF5E]" aria-hidden="true" />
                Sao chép link
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-[#F4D986] to-[#C9962B] px-3 py-2.5 text-xs font-extrabold text-[#0A1713] shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Tải ảnh QR
          </button>
        </div>
      </div>
    </div>
  );
}
