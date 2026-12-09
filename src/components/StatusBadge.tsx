import {
  CheckCircle2,
  Clock,
  Droplets,
  Flame,
  PackageCheck,
  Wallet,
} from 'lucide-react';
import { OrderStatus, PaymentStatus } from '../types/laundry';

const STATUS_STYLES: Record<
  OrderStatus,
  { bg: string; text: string; border: string; dot: string }
> = {
  Antre: {
    bg: 'bg-slate-100',
    text: 'text-slate-700',
    border: 'border-slate-200',
    dot: 'bg-slate-500',
  },
  Dicuci: {
    bg: 'bg-aqua-50',
    text: 'text-aqua-700',
    border: 'border-aqua-200',
    dot: 'bg-aqua-500',
  },
  Disetrika: {
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
  'Siap Diambil': {
    bg: 'bg-sky-50',
    text: 'text-banyu-700',
    border: 'border-sky-200',
    dot: 'bg-banyu-500',
  },
  Selesai: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
};

function StatusIcon({ status }: { status: OrderStatus }) {
  const cls = 'w-3.5 h-3.5 shrink-0';
  switch (status) {
    case 'Antre':
      return <Clock className={cls} />;
    case 'Dicuci':
      return <Droplets className={cls} />;
    case 'Disetrika':
      return <Flame className={cls} />;
    case 'Siap Diambil':
      return <PackageCheck className={cls} />;
    case 'Selesai':
      return <CheckCircle2 className={cls} />;
  }
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.bg} ${style.text} ${style.border}`}
    >
      <StatusIcon status={status} />
      {status}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const isPaid = status === 'Lunas';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        isPaid
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-rose-200 bg-rose-50 text-rose-700'
      }`}
    >
      <Wallet className="h-3 w-3 shrink-0" />
      {isPaid ? 'Lunas' : 'Belum Lunas'}
    </span>
  );
}
