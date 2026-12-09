import { LaundryOrder, OrderStatus, StoreProfile } from '../types/laundry';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatDateShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function toLocalDateTimeInputValue(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function generateInvoiceCode(existingOrders: LaundryOrder[], now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const prefix = `LBY-${datePart}-`;

  let maxSeq = 0;
  for (const order of existingOrders) {
    if (order.invoiceCode.startsWith(prefix)) {
      const suffix = order.invoiceCode.slice(prefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}

export function normalizeWhatsAppPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('62')) {
    return digits;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  switch (current) {
    case 'Antre':
      return 'Dicuci';
    case 'Dicuci':
      return 'Disetrika';
    case 'Disetrika':
      return 'Siap Diambil';
    case 'Siap Diambil':
      return 'Selesai';
    case 'Selesai':
      return null;
  }
}

export function buildReceiptText(order: LaundryOrder, store: StoreProfile): string {
  const lines = [
    `*${store.name.toUpperCase()}*`,
    store.tagline,
    store.address,
    `WA Outlet: ${store.phone}`,
    '--------------------------------',
    `No. Nota : *${order.invoiceCode}*`,
    `Tanggal  : ${formatDateTime(order.createdAt)}`,
    `Pelanggan: ${order.customerName}`,
    `No. HP   : ${order.customerPhone}`,
    '--------------------------------',
    `Layanan  : ${order.serviceName}`,
    `Qty/Berat: ${order.quantity} ${order.unit} x ${formatRupiah(order.unitPrice)}`,
    `Total    : *${formatRupiah(order.totalPrice)}*`,
    `Bayar    : *${order.paymentStatus.toUpperCase()}*`,
    `Status   : *${order.status}*`,
    `Estimasi : ${formatDateTime(order.estimatedDoneAt)}`,
  ];

  if (order.notes.trim()) {
    lines.push(`Catatan  : ${order.notes.trim()}`);
  }

  lines.push('--------------------------------');
  lines.push(store.receiptFooter);
  return lines.join('\n');
}

export function buildWhatsAppUrl(order: LaundryOrder, store: StoreProfile): string {
  const phone = normalizeWhatsAppPhone(order.customerPhone);
  const greeting = `Halo Kak *${order.customerName}*, berikut nota digital cucian Anda di *${store.name}*:\n\n`;
  const message = encodeURIComponent(greeting + buildReceiptText(order, store));
  return phone ? `https://wa.me/${phone}?text=${message}` : `https://wa.me/?text=${message}`;
}

export function isSameLocalDay(isoA: string, dateB = new Date()): boolean {
  const a = new Date(isoA);
  return (
    a.getFullYear() === dateB.getFullYear() &&
    a.getMonth() === dateB.getMonth() &&
    a.getDate() === dateB.getDate()
  );
}

export function isSameLocalMonth(isoA: string, dateB = new Date()): boolean {
  const a = new Date(isoA);
  return a.getFullYear() === dateB.getFullYear() && a.getMonth() === dateB.getMonth();
}

export function exportOrdersToCsv(orders: LaundryOrder[]): void {
  const headers = [
    'Kode Nota',
    'Tanggal Masuk',
    'Nama Pelanggan',
    'No WhatsApp',
    'Layanan',
    'Jumlah',
    'Satuan',
    'Harga Satuan (Rp)',
    'Total Harga (Rp)',
    'Status Cucian',
    'Status Pembayaran',
    'Estimasi Selesai',
    'Catatan',
  ];

  const escapeCsv = (value: string | number) => {
    const str = String(value ?? '');
    if (/[",\n;]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = orders.map((o) =>
    [
      o.invoiceCode,
      formatDateTime(o.createdAt),
      o.customerName,
      o.customerPhone,
      o.serviceName,
      o.quantity,
      o.unit,
      o.unitPrice,
      o.totalPrice,
      o.status,
      o.paymentStatus,
      formatDateTime(o.estimatedDoneAt),
      o.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `laporan-lebanyu-laundry-${today}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
