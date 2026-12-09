import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  PackageCheck,
  PlusCircle,
  ReceiptText,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { LaundryOrder, OrderStatus } from '../types/laundry';
import {
  formatDateShort,
  formatRupiah,
  getNextOrderStatus,
  isSameLocalDay,
  isSameLocalMonth,
} from '../utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface DashboardViewProps {
  orders: LaundryOrder[];
  onQuickCreate: () => void;
  onAdvanceStatus: (orderId: string, nextStatus: OrderStatus) => void;
  onMarkPaid: (orderId: string) => void;
  onOpenReceipt: (order: LaundryOrder) => void;
  onViewAllOrders: () => void;
}

export function DashboardView({
  orders,
  onQuickCreate,
  onAdvanceStatus,
  onMarkPaid,
  onOpenReceipt,
  onViewAllOrders,
}: DashboardViewProps) {
  const [period, setPeriod] = useState<'daily' | 'monthly'>('daily');

  const stats = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'Selesai');
    const processingOrders = orders.filter((o) =>
      o.status === 'Antre' || o.status === 'Dicuci' || o.status === 'Disetrika'
    );
    const readyOrders = orders.filter((o) => o.status === 'Siap Diambil');

    const periodOrders = orders.filter((o) =>
      period === 'daily' ? isSameLocalDay(o.createdAt) : isSameLocalMonth(o.createdAt)
    );

    const paidTotal = periodOrders
      .filter((o) => o.paymentStatus === 'Lunas')
      .reduce((acc, o) => acc + o.totalPrice, 0);
    const unpaidTotal = periodOrders
      .filter((o) => o.paymentStatus === 'Belum Lunas')
      .reduce((acc, o) => acc + o.totalPrice, 0);

    const dailyTotal = orders
      .filter((o) => isSameLocalDay(o.createdAt))
      .reduce((acc, o) => acc + o.totalPrice, 0);
    const monthlyTotal = orders
      .filter((o) => isSameLocalMonth(o.createdAt))
      .reduce((acc, o) => acc + o.totalPrice, 0);

    return {
      activeCount: activeOrders.length,
      processingCount: processingOrders.length,
      readyCount: readyOrders.length,
      paidTotal,
      unpaidTotal,
      periodTotal: paidTotal + unpaidTotal,
      periodOrderCount: periodOrders.length,
      dailyTotal,
      monthlyTotal,
    };
  }, [orders, period]);

  const queueOrders = useMemo(() => {
    return [...orders]
      .filter((o) => o.status !== 'Selesai')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);
  }, [orders]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-aqua-600 via-aqua-500 to-banyu-600 p-5 text-white shadow-soft sm:p-6">
        <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-white/10 blur-xl" />
        <div className="absolute -bottom-12 right-16 h-32 w-32 rounded-full bg-cyan-200/20 blur-lg" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Operasional Harian UMKM
            </div>
            <h3 className="mt-2.5 text-xl font-extrabold tracking-tight sm:text-2xl">
              Selamat Datang di Le&apos;Banyu Laundry
            </h3>
            <p className="mt-1 text-sm text-cyan-50">
              Hari ini omzet tercatat{' '}
              <span className="font-bold text-white">{formatRupiah(stats.dailyTotal)}</span> •
              Bulan ini{' '}
              <span className="font-bold text-white">{formatRupiah(stats.monthlyTotal)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onQuickCreate}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-aqua-700 shadow-md transition hover:bg-aqua-50 active:scale-[0.98]"
          >
            <PlusCircle className="h-5 w-5" />
            Input Order Baru
          </button>
        </div>
      </section>

      {/* Period Toggle + Stats */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">
            Ringkasan Kinerja
          </h4>
          <div className="inline-flex rounded-xl border border-aqua-200 bg-white p-1 shadow-sm">
            <button
              type="button"
              onClick={() => setPeriod('daily')}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                period === 'daily'
                  ? 'bg-aqua-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriod('monthly')}
              className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                period === 'monthly'
                  ? 'bg-aqua-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bulan Ini
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Order Aktif</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-aqua-50 text-aqua-600">
                <Droplets className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.activeCount}</p>
            <p className="mt-0.5 text-xs text-slate-500">Belum diambil pelanggan</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Cucian Diproses</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Sparkles className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.processingCount}</p>
            <p className="mt-0.5 text-xs text-slate-500">Antre, cuci, & setrika</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Siap Diambil</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-banyu-600">
                <PackageCheck className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-banyu-700">{stats.readyCount}</p>
            <p className="mt-0.5 text-xs text-slate-500">Siap kabari via WA</p>
          </div>

          <div className="col-span-2 lg:col-span-1 rounded-2xl border border-aqua-200 bg-gradient-to-br from-white to-aqua-50/70 p-4 shadow-card">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-aqua-800">
                Pendapatan ({period === 'daily' ? 'Hari Ini' : 'Bulan Ini'})
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-xl font-extrabold text-slate-900 sm:text-2xl">
              {formatRupiah(stats.periodTotal)}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold">
              <span className="text-emerald-700">Lunas: {formatRupiah(stats.paidTotal)}</span>
              <span className="text-rose-600">Piutang: {formatRupiah(stats.unpaidTotal)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Queue List with 1-Click Update */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-5">
        <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div>
            <h4 className="text-base font-extrabold text-slate-900">Antrean Cucian Terbaru</h4>
            <p className="text-xs text-slate-500">
              Klik tombol aksi cepat untuk memajukan tahap cucian dalam 1 ketukan
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAllOrders}
            className="inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold text-aqua-700 transition hover:bg-aqua-50"
          >
            Lihat Semua
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {queueOrders.length === 0 ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-aqua-400" />
            <p className="mt-2 text-sm font-bold text-slate-700">
              Semua cucian sudah selesai & diambil!
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Tambahkan order baru dari tombol Kasir di atas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {queueOrders.map((order) => {
              const nextStatus = getNextOrderStatus(order.status);
              return (
                <div
                  key={order.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-aqua-700 bg-aqua-50 px-2 py-0.5 rounded-md">
                        {order.invoiceCode}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <p className="text-sm font-extrabold text-slate-900">
                        {order.customerName}
                      </p>
                      <span className="text-xs text-slate-500">
                        • {order.serviceName} ({order.quantity} {order.unit})
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      Total <strong className="text-slate-800">{formatRupiah(order.totalPrice)}</strong>{' '}
                      • Estimasi selesai: {formatDateShort(order.estimatedDoneAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {order.paymentStatus === 'Belum Lunas' && (
                      <button
                        type="button"
                        onClick={() => onMarkPaid(order.id)}
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        Lunasi
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onOpenReceipt(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
                    >
                      <ReceiptText className="h-3.5 w-3.5 text-aqua-600" />
                      Nota
                    </button>

                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => onAdvanceStatus(order.id, nextStatus)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-aqua-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-aqua-700 active:scale-[0.98]"
                      >
                        Ke: {nextStatus}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
