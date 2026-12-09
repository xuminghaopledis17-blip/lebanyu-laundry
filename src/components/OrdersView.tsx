import { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  ReceiptText,
  Search,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  LaundryOrder,
  ORDER_STATUS_FLOW,
  OrderStatus,
  PaymentStatus,
  StoreProfile,
} from '../types/laundry';
import {
  buildWhatsAppUrl,
  formatDateShort,
  formatRupiah,
  getNextOrderStatus,
} from '../utils/format';
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadge';

interface OrdersViewProps {
  orders: LaundryOrder[];
  storeProfile: StoreProfile;
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onTogglePayment: (orderId: string, paymentStatus: PaymentStatus) => void;
  onDeleteOrder: (orderId: string) => void;
  onOpenReceipt: (order: LaundryOrder) => void;
}

type StatusFilter = 'Semua' | OrderStatus;
type PayFilter = 'Semua' | PaymentStatus;

export function OrdersView({
  orders,
  storeProfile,
  onUpdateStatus,
  onTogglePayment,
  onDeleteOrder,
  onOpenReceipt,
}: OrdersViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('Semua');
  const [payFilter, setPayFilter] = useState<PayFilter>('Semua');
  const [searchQuery, setSearchQuery] = useState('');

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      Semua: orders.length,
      Antre: 0,
      Dicuci: 0,
      Disetrika: 0,
      'Siap Diambil': 0,
      Selesai: 0,
    };
    for (const o of orders) {
      counts[o.status] += 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...orders]
      .filter((o) => (statusFilter === 'Semua' ? true : o.status === statusFilter))
      .filter((o) => (payFilter === 'Semua' ? true : o.paymentStatus === payFilter))
      .filter((o) => {
        if (!q) return true;
        return (
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.toLowerCase().includes(q) ||
          o.invoiceCode.toLowerCase().includes(q) ||
          o.serviceName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, statusFilter, payFilter, searchQuery]);

  const filterTabs: StatusFilter[] = ['Semua', ...ORDER_STATUS_FLOW];

  return (
    <div className="space-y-4">
      {/* Search + Payment Filter */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pelanggan, nomor HP, atau kode nota (LBY-...)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition focus:border-aqua-500 focus:bg-white focus:ring-2 focus:ring-aqua-200"
            />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 shrink-0">
            {(['Semua', 'Lunas', 'Belum Lunas'] as PayFilter[]).map((pf) => (
              <button
                key={pf}
                type="button"
                onClick={() => setPayFilter(pf)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  payFilter === pf
                    ? 'bg-white text-aqua-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {pf}
              </button>
            ))}
          </div>
        </div>

        {/* Status Tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {filterTabs.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'border-aqua-600 bg-aqua-600 text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-aqua-300 hover:text-slate-900'
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {statusCounts[tab]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {filteredOrders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-12 text-center">
          <p className="text-sm font-bold text-slate-700">Tidak ada order yang sesuai filter</p>
          <p className="mt-1 text-xs text-slate-500">
            Ubah kata kunci pencarian atau pilih tab status lainnya.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredOrders.map((order) => {
            const nextStatus = getNextOrderStatus(order.status);
            const waUrl = buildWhatsAppUrl(order, storeProfile);
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-card transition hover:border-aqua-200"
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-lg bg-aqua-50 px-2.5 py-0.5 font-mono text-xs font-extrabold text-aqua-700">
                        {order.invoiceCode}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h4 className="text-base font-extrabold text-slate-900">
                        {order.customerName}
                      </h4>
                      <span className="text-xs font-medium text-slate-500">
                        {order.customerPhone}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600">
                      <strong className="text-slate-800">{order.serviceName}</strong> •{' '}
                      {order.quantity} {order.unit} × {formatRupiah(order.unitPrice)} ={' '}
                      <strong className="text-aqua-800">{formatRupiah(order.totalPrice)}</strong>
                    </p>

                    <p className="text-[11px] text-slate-500">
                      Masuk: {formatDateShort(order.createdAt)} • Estimasi selesai:{' '}
                      {formatDateShort(order.estimatedDoneAt)}
                    </p>

                    {order.notes && (
                      <p className="rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600 border border-slate-100">
                        Catatan: {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0 pt-2 border-t border-slate-100 lg:border-t-0 lg:pt-0">
                    <select
                      aria-label={`Ubah status ${order.invoiceCode}`}
                      value={order.status}
                      onChange={(e) =>
                        onUpdateStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 outline-none focus:border-aqua-500"
                    >
                      {ORDER_STATUS_FLOW.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    {nextStatus && (
                      <button
                        type="button"
                        onClick={() => onUpdateStatus(order.id, nextStatus)}
                        className="inline-flex items-center gap-1 rounded-xl bg-aqua-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-aqua-700"
                      >
                        {nextStatus}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onTogglePayment(
                          order.id,
                          order.paymentStatus === 'Lunas' ? 'Belum Lunas' : 'Lunas'
                        )
                      }
                      className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                        order.paymentStatus === 'Lunas'
                          ? 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {order.paymentStatus === 'Lunas' ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Sudah Lunas
                        </>
                      ) : (
                        <>
                          <Wallet className="h-3.5 w-3.5" />
                          Lunasi
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenReceipt(order)}
                      className="inline-flex items-center gap-1 rounded-xl border border-aqua-200 bg-aqua-50 px-3 py-2 text-xs font-bold text-aqua-800 transition hover:bg-aqua-100"
                    >
                      <ReceiptText className="h-3.5 w-3.5" />
                      Nota
                    </button>

                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WA
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(`Hapus order ${order.invoiceCode} (${order.customerName})?`)) {
                          onDeleteOrder(order.id);
                        }
                      }}
                      title="Hapus order"
                      className="rounded-xl border border-rose-200 bg-white p-2 text-rose-600 transition hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
