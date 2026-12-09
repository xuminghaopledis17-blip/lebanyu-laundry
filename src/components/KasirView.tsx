import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  Clock,
  FileText,
  Phone,
  Plus,
  Sparkles,
  User,
  Wallet,
} from 'lucide-react';
import { LaundryOrder, LaundryService, PaymentStatus } from '../types/laundry';
import {
  formatRupiah,
  generateInvoiceCode,
  toLocalDateTimeInputValue,
} from '../utils/format';

interface KasirViewProps {
  services: LaundryService[];
  existingOrders: LaundryOrder[];
  onCreateOrder: (order: LaundryOrder) => Promise<void>;
}

export function KasirView({ services, existingOrders, onCreateOrder }: KasirViewProps) {
  const activeServices = useMemo(
    () => services.filter((s) => s.isActive),
    [services]
  );

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    activeServices[0]?.id ?? services[0]?.id ?? ''
  );
  const [quantity, setQuantity] = useState<string>('3');
  const [notes, setNotes] = useState('');
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Belum Lunas');
  const [estimatedInput, setEstimatedInput] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const selectedService = useMemo(
    () =>
      activeServices.find((s) => s.id === selectedServiceId) ??
      activeServices[0] ??
      services[0],
    [activeServices, selectedServiceId, services]
  );

  useEffect(() => {
    if (selectedService) {
      const target = new Date(Date.now() + selectedService.estimatedHours * 3600_000);
      setEstimatedInput(toLocalDateTimeInputValue(target.toISOString()));
    }
  }, [selectedService]);

  const numericQty = useMemo(() => {
    const parsed = Number.parseFloat(quantity.replace(',', '.'));
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }, [quantity]);

  const totalPrice = useMemo(() => {
    if (!selectedService) return 0;
    return Math.round(numericQty * selectedService.price);
  }, [numericQty, selectedService]);

  const previewInvoiceCode = useMemo(
    () => generateInvoiceCode(existingOrders),
    [existingOrders]
  );

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!customerName.trim()) {
      setErrorMsg('Nama pelanggan wajib diisi.');
      return;
    }
    if (!customerPhone.trim()) {
      setErrorMsg('Nomor WhatsApp pelanggan wajib diisi.');
      return;
    }
    if (!selectedService) {
      setErrorMsg('Pilih minimal satu layanan cucian.');
      return;
    }
    if (numericQty <= 0) {
      setErrorMsg(`Masukkan ${selectedService.unit === 'kg' ? 'berat (kg)' : 'jumlah (pcs)'} lebih dari 0.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const now = new Date();
      const estimatedDate = estimatedInput ? new Date(estimatedInput) : new Date(now.getTime() + selectedService.estimatedHours * 3600_000);
      const newOrder: LaundryOrder = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        invoiceCode: generateInvoiceCode(existingOrders, now),
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        unit: selectedService.unit,
        unitPrice: selectedService.price,
        quantity: numericQty,
        totalPrice,
        notes: notes.trim(),
        status: 'Antre',
        paymentStatus,
        estimatedDoneAt: Number.isNaN(estimatedDate.getTime())
          ? new Date(now.getTime() + selectedService.estimatedHours * 3600_000).toISOString()
          : estimatedDate.toISOString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      await onCreateOrder(newOrder);
      setCustomerName('');
      setCustomerPhone('');
      setQuantity('3');
      setNotes('');
      setPaymentStatus('Belum Lunas');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-3">
      {/* Left Form */}
      <div className="space-y-5 lg:col-span-2">
        {/* Customer Info */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-900">1. Data Pelanggan</h3>
            <span className="rounded-lg bg-aqua-50 px-2.5 py-1 font-mono text-xs font-bold text-aqua-700">
              {previewInvoiceCode}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                Nama Pelanggan <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Ibu Ratna"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                Nomor WhatsApp <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812xxxxxxxx"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Service Picker */}
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6">
          <h3 className="mb-3 text-base font-extrabold text-slate-900">2. Pilih Layanan Cucian</h3>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {activeServices.map((srv) => {
              const selected = selectedService?.id === srv.id;
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => setSelectedServiceId(srv.id)}
                  className={`flex items-start justify-between rounded-2xl border p-3.5 text-left transition ${
                    selected
                      ? 'border-aqua-500 bg-aqua-50/80 ring-2 ring-aqua-200'
                      : 'border-slate-200 bg-white hover:border-aqua-300 hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-extrabold text-slate-900">{srv.name}</span>
                      {srv.estimatedHours <= 8 && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                          <Sparkles className="h-2.5 w-2.5" />
                          Kilat
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      Estimasi {srv.estimatedHours} jam
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-aqua-700">
                      {formatRupiah(srv.price)}
                    </span>
                    <p className="text-[11px] font-semibold text-slate-500">/ {srv.unit}</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                {selectedService?.unit === 'pcs' ? 'Jumlah Item (pcs)' : 'Berat Cucian (kg)'}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={selectedService?.unit === 'pcs' ? '1' : '0.1'}
                  min="0.1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-base font-extrabold text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
                />
                <span className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm font-bold text-slate-700">
                  {selectedService?.unit ?? 'kg'}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {[1, 2, 3, 5, 10].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setQuantity(String(preset))}
                    className="rounded-lg border border-aqua-200 bg-aqua-50/70 px-2.5 py-1 text-xs font-bold text-aqua-800 hover:bg-aqua-100"
                  >
                    {preset} {selectedService?.unit ?? 'kg'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-slate-600">
                Estimasi Selesai
              </label>
              <div className="relative">
                <Clock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="datetime-local"
                  value={estimatedInput}
                  onChange={(e) => setEstimatedInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3 text-sm font-semibold text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
                />
              </div>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-xs font-bold text-slate-600">
              Catatan Khusus (Opsional)
            </label>
            <div className="relative">
              <FileText className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Misal: Pisahkan baju putih, tanpa pelembut, pewangi lavender..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Right Summary & Payment */}
      <div className="space-y-4">
        <div className="sticky top-20 rounded-3xl border border-aqua-200 bg-white p-5 shadow-soft">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Calculator className="h-5 w-5 text-aqua-600" />
            <h3 className="text-base font-extrabold text-slate-900">Ringkasan Kasir</h3>
          </div>

          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Kode Nota</span>
              <span className="font-mono font-bold text-slate-900">{previewInvoiceCode}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Layanan</span>
              <span className="font-bold text-slate-900">{selectedService?.name ?? '-'}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Rincian</span>
              <span className="font-semibold text-slate-800">
                {numericQty} {selectedService?.unit ?? 'kg'} ×{' '}
                {formatRupiah(selectedService?.price ?? 0)}
              </span>
            </div>
          </div>

          <div className="my-4 rounded-2xl bg-gradient-to-br from-aqua-50 to-banyu-50 p-4 border border-aqua-100">
            <p className="text-xs font-bold uppercase tracking-wider text-aqua-700">
              Total Tagihan
            </p>
            <p className="mt-1 text-3xl font-extrabold text-slate-900">
              {formatRupiah(totalPrice)}
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-600">Status Pembayaran</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentStatus('Lunas')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition ${
                  paymentStatus === 'Lunas'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-200'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                Lunas
              </button>
              <button
                type="button"
                onClick={() => setPaymentStatus('Belum Lunas')}
                className={`flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-extrabold transition ${
                  paymentStatus === 'Belum Lunas'
                    ? 'border-amber-500 bg-amber-50 text-amber-800 ring-2 ring-amber-200'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Wallet className="h-4 w-4" />
                Bayar Nanti
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-aqua-600 to-banyu-600 px-5 py-3.5 text-sm font-extrabold text-white shadow-soft transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            <Plus className="h-5 w-5" />
            {isSubmitting ? 'Menyimpan...' : 'Simpan Order & Buat Nota'}
          </button>
        </div>
      </div>
    </form>
  );
}
