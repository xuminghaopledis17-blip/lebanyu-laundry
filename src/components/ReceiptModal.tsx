import { useState } from 'react';
import {
  Check,
  Copy,
  Droplets,
  MessageCircle,
  Printer,
  X,
} from 'lucide-react';
import { LaundryOrder, StoreProfile } from '../types/laundry';
import {
  buildReceiptText,
  buildWhatsAppUrl,
  formatDateTime,
  formatRupiah,
} from '../utils/format';

interface ReceiptModalProps {
  order: LaundryOrder | null;
  storeProfile: StoreProfile;
  onClose: () => void;
}

export function ReceiptModal({ order, storeProfile, onClose }: ReceiptModalProps) {
  const [copied, setCopied] = useState(false);

  if (!order) return null;

  const waUrl = buildWhatsAppUrl(order, storeProfile);
  const receiptText = buildReceiptText(order, storeProfile);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback sederhana jika clipboard API dibatasi
      const textarea = document.createElement('textarea');
      textarea.value = receiptText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-sm font-extrabold text-slate-900">Nota Digital Pelanggan</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto bg-slate-50 p-4 sm:p-5">
          {/* Struk Thermal / Printable */}
          <div
            id="printable-receipt"
            className="mx-auto max-w-[340px] rounded-2xl border border-dashed border-slate-300 bg-white p-5 font-mono text-xs text-slate-800 shadow-sm"
          >
            <div className="text-center space-y-1 border-b border-dashed border-slate-300 pb-3">
              <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-full bg-aqua-100 text-aqua-700 print:hidden">
                <Droplets className="h-5 w-5" />
              </div>
              <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                {storeProfile.name}
              </h4>
              <p className="text-[11px] text-slate-500">{storeProfile.tagline}</p>
              <p className="text-[11px] text-slate-500">{storeProfile.address}</p>
              <p className="text-[11px] font-bold text-slate-700">WA: {storeProfile.phone}</p>
            </div>

            <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">No. Nota</span>
                <span className="font-bold text-slate-900">{order.invoiceCode}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tanggal</span>
                <span className="text-right">{formatDateTime(order.createdAt)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pelanggan</span>
                <span className="font-bold text-right">{order.customerName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">No. HP</span>
                <span>{order.customerPhone}</span>
              </div>
            </div>

            <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3">
              <p className="font-bold text-slate-900">{order.serviceName}</p>
              <div className="flex justify-between">
                <span>
                  {order.quantity} {order.unit} × {formatRupiah(order.unitPrice)}
                </span>
                <span className="font-bold">{formatRupiah(order.totalPrice)}</span>
              </div>
              {order.notes && (
                <p className="pt-1 text-[11px] text-slate-600">Catatan: {order.notes}</p>
              )}
            </div>

            <div className="space-y-1.5 border-b border-dashed border-slate-300 py-3">
              <div className="flex justify-between text-sm font-extrabold text-slate-900">
                <span>TOTAL</span>
                <span>{formatRupiah(order.totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Pembayaran</span>
                <span
                  className={`font-bold ${
                    order.paymentStatus === 'Lunas' ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {order.paymentStatus.toUpperCase()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-bold">{order.status}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Estimasi</span>
                <span className="text-right">{formatDateTime(order.estimatedDoneAt)}</span>
              </div>
            </div>

            <p className="pt-3 text-center text-[11px] leading-relaxed text-slate-600">
              {storeProfile.receiptFooter}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5 border-t border-slate-100 p-4">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <MessageCircle className="h-5 w-5" />
            Kirim Nota via WhatsApp
          </a>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-aqua-600" />
              Cetak Struk
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-aqua-200 bg-aqua-50 px-3 py-2.5 text-xs font-bold text-aqua-800 transition hover:bg-aqua-100"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  Tersalin!
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Salin Teks
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
