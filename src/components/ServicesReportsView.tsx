import { FormEvent, useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Store,
  Trash2,
} from 'lucide-react';
import {
  LaundryOrder,
  LaundryService,
  ServiceUnit,
  StorageMode,
  StoreProfile,
} from '../types/laundry';
import {
  exportOrdersToCsv,
  formatDateShort,
  formatRupiah,
  isSameLocalDay,
  isSameLocalMonth,
} from '../utils/format';

interface ServicesReportsViewProps {
  services: LaundryService[];
  orders: LaundryOrder[];
  storeProfile: StoreProfile;
  storageMode: StorageMode;
  onSaveServices: (services: LaundryService[]) => Promise<void>;
  onDeleteService: (serviceId: string) => Promise<void>;
  onSaveProfile: (profile: StoreProfile) => void;
  onResetDemo: () => void;
}

export function ServicesReportsView({
  services,
  orders,
  storeProfile,
  storageMode,
  onSaveServices,
  onDeleteService,
  onSaveProfile,
  onResetDemo,
}: ServicesReportsViewProps) {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState<ServiceUnit>('kg');
  const [price, setPrice] = useState('7000');
  const [estimatedHours, setEstimatedHours] = useState('24');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [profileForm, setProfileForm] = useState<StoreProfile>(storeProfile);
  const [profileSaved, setProfileSaved] = useState(false);

  const report = useMemo(() => {
    const todayOrders = orders.filter((o) => isSameLocalDay(o.createdAt));
    const monthOrders = orders.filter((o) => isSameLocalMonth(o.createdAt));
    const sum = (list: LaundryOrder[]) => list.reduce((a, b) => a + b.totalPrice, 0);
    const sumPaid = (list: LaundryOrder[]) =>
      list.filter((o) => o.paymentStatus === 'Lunas').reduce((a, b) => a + b.totalPrice, 0);
    const totalKg = orders
      .filter((o) => o.unit === 'kg')
      .reduce((a, b) => a + b.quantity, 0);
    const totalPcs = orders
      .filter((o) => o.unit === 'pcs')
      .reduce((a, b) => a + b.quantity, 0);

    return {
      todayTotal: sum(todayOrders),
      todayCount: todayOrders.length,
      monthTotal: sum(monthOrders),
      monthPaid: sumPaid(monthOrders),
      allTotal: sum(orders),
      allPaid: sumPaid(orders),
      totalKg,
      totalPcs,
    };
  }, [orders]);

  const handleServiceSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(0, Number.parseInt(price, 10) || 0);
    const numericHours = Math.max(1, Number.parseInt(estimatedHours, 10) || 24);
    if (!name.trim()) return;

    if (editingId) {
      const updated = services.map((s) =>
        s.id === editingId
          ? {
              ...s,
              name: name.trim(),
              unit,
              price: numericPrice,
              estimatedHours: numericHours,
            }
          : s
      );
      await onSaveServices(updated);
      setEditingId(null);
    } else {
      const newSrv: LaundryService = {
        id: `srv-${Date.now()}`,
        name: name.trim(),
        unit,
        price: numericPrice,
        estimatedHours: numericHours,
        isActive: true,
      };
      await onSaveServices([...services, newSrv]);
    }

    setName('');
    setPrice('7000');
    setEstimatedHours('24');
    setUnit('kg');
  };

  const startEdit = (srv: LaundryService) => {
    setEditingId(srv.id);
    setName(srv.name);
    setUnit(srv.unit);
    setPrice(String(srv.price));
    setEstimatedHours(String(srv.estimatedHours));
  };

  const toggleServiceActive = async (srvId: string) => {
    const updated = services.map((s) =>
      s.id === srvId ? { ...s, isActive: !s.isActive } : s
    );
    await onSaveServices(updated);
  };

  const handleSaveProfileForm = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(profileForm);
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Laporan & Ekspor CSV */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-aqua-600" />
              <h3 className="text-base font-extrabold text-slate-900">
                Laporan Keuangan & Pembukuan UMKM
              </h3>
            </div>
            <p className="mt-0.5 text-xs text-slate-500">
              Rekap otomatis transaksi dan ekspor ke Excel/CSV kapan saja
            </p>
          </div>

          <button
            type="button"
            onClick={() => exportOrdersToCsv(orders)}
            disabled={orders.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-aqua-600 to-banyu-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:brightness-105 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Ekspor Data Order (.CSV)
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-500">Omzet Hari Ini</p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              {formatRupiah(report.todayTotal)}
            </p>
            <p className="text-[11px] text-slate-500">{report.todayCount} order masuk</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-500">Omzet Bulan Ini</p>
            <p className="mt-1 text-lg font-extrabold text-aqua-700">
              {formatRupiah(report.monthTotal)}
            </p>
            <p className="text-[11px] text-emerald-700 font-semibold">
              Lunas: {formatRupiah(report.monthPaid)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-500">Total Akumulasi</p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              {formatRupiah(report.allTotal)}
            </p>
            <p className="text-[11px] text-rose-600 font-semibold">
              Piutang: {formatRupiah(report.allTotal - report.allPaid)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-bold uppercase text-slate-500">Volume Cucian</p>
            <p className="mt-1 text-lg font-extrabold text-slate-900">
              {report.totalKg.toFixed(1)} kg
            </p>
            <p className="text-[11px] text-slate-500">
              + {report.totalPcs} pcs satuan ({orders.length} nota)
            </p>
          </div>
        </div>

        {/* Mini Recap Table */}
        {orders.length > 0 && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <tr>
                  <th className="px-3.5 py-2.5">Nota</th>
                  <th className="px-3.5 py-2.5">Pelanggan</th>
                  <th className="px-3.5 py-2.5">Layanan</th>
                  <th className="px-3.5 py-2.5">Total</th>
                  <th className="px-3.5 py-2.5">Bayar</th>
                  <th className="px-3.5 py-2.5">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.slice(0, 10).map((o) => (
                  <tr key={o.id} className="hover:bg-aqua-50/40">
                    <td className="px-3.5 py-2.5 font-mono font-bold text-aqua-700">
                      {o.invoiceCode}
                    </td>
                    <td className="px-3.5 py-2.5 font-semibold text-slate-800">
                      {o.customerName}
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600">
                      {o.serviceName} ({o.quantity} {o.unit})
                    </td>
                    <td className="px-3.5 py-2.5 font-bold text-slate-900">
                      {formatRupiah(o.totalPrice)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span
                        className={`font-bold ${
                          o.paymentStatus === 'Lunas' ? 'text-emerald-700' : 'text-rose-600'
                        }`}
                      >
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-500">
                      {formatDateShort(o.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Kelola Layanan & Tarif */}
      <section className="grid gap-5 lg:grid-cols-5">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6 lg:col-span-3 space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Daftar Layanan & Tarif Le&apos;Banyu
            </h3>
            <p className="text-xs text-slate-500">
              Atur tarif per kg atau per pcs yang tampil di menu Kasir
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-sm font-extrabold ${
                        srv.isActive ? 'text-slate-900' : 'text-slate-400 line-through'
                      }`}
                    >
                      {srv.name}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                      {srv.estimatedHours} jam
                    </span>
                  </div>
                  <p className="text-xs font-bold text-aqua-700">
                    {formatRupiah(srv.price)} / {srv.unit}
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleServiceActive(srv.id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold ${
                      srv.isActive
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 bg-slate-50 text-slate-500'
                    }`}
                  >
                    {srv.isActive ? 'Aktif' : 'Nonaktif'}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(srv)}
                    title="Ubah layanan"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (services.length <= 1) return;
                      if (window.confirm(`Hapus layanan "${srv.name}"?`)) {
                        void onDeleteService(srv.id);
                      }
                    }}
                    title="Hapus layanan"
                    className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Form Tambah/Edit Layanan */}
        <form
          onSubmit={handleServiceSubmit}
          className="rounded-3xl border border-aqua-200 bg-white p-4 shadow-card sm:p-6 lg:col-span-2 space-y-4 h-fit"
        >
          <h4 className="text-sm font-extrabold text-slate-900">
            {editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}
          </h4>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Nama Layanan</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Cuci Sepatu"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Satuan</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value as ServiceUnit)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none focus:border-aqua-500 focus:bg-white"
              >
                <option value="kg">Per Kg</option>
                <option value="pcs">Per Pcs</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-600">Estimasi (Jam)</label>
              <input
                type="number"
                min="1"
                required
                value={estimatedHours}
                onChange={(e) => setEstimatedHours(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold outline-none focus:border-aqua-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Tarif (Rp)</label>
            <input
              type="number"
              min="500"
              step="500"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-extrabold outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-aqua-600 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-aqua-700"
            >
              {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              {editingId ? 'Simpan Perubahan' : 'Tambah Layanan'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName('');
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      {/* Identitas Outlet & Mode Data */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-card sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <Store className="h-5 w-5 text-aqua-600" />
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Profil Outlet & Pengaturan Nota
              </h3>
              <p className="text-xs text-slate-500">
                Tampil otomatis di header nota digital dan pesan WhatsApp
              </p>
            </div>
          </div>

          {storageMode === 'local' && (
            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Reset data demo lokal ke kondisi awal? Data order yang ada di perangkat ini akan diganti dengan contoh awal.'
                  )
                ) {
                  onResetDemo();
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data Demo
            </button>
          )}
        </div>

        <form onSubmit={handleSaveProfileForm} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Nama Outlet</label>
            <input
              type="text"
              value={profileForm.name}
              onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">No. WA Outlet</label>
            <input
              type="text"
              value={profileForm.phone}
              onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Tagline</label>
            <input
              type="text"
              value={profileForm.tagline}
              onChange={(e) => setProfileForm({ ...profileForm, tagline: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Alamat Outlet</label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-aqua-500 focus:bg-white"
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="mb-1 block text-xs font-bold text-slate-600">
                Catatan Footer Nota
              </label>
              <input
                type="text"
                value={profileForm.receiptFooter}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, receiptFooter: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-aqua-500 focus:bg-white"
              />
            </div>

            <button
              type="submit"
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-slate-800"
            >
              <Save className="h-4 w-4" />
              {profileSaved ? 'Profil Tersimpan!' : 'Simpan Profil Outlet'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
