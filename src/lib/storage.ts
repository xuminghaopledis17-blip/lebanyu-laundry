import {
  LaundryOrder,
  LaundryService,
  StorageMode,
  StoreProfile,
} from '../types/laundry';
import { isSupabaseConfigured, supabase } from './supabase';

const KEYS = {
  SERVICES: 'lebanyu_services_v1',
  ORDERS: 'lebanyu_orders_v1',
  PROFILE: 'lebanyu_profile_v1',
  SEEDED: 'lebanyu_seeded_v1',
};

export const DEFAULT_PROFILE: StoreProfile = {
  name: "Le'Banyu Laundry",
  tagline: 'Bersih, Wangi, Higienis & Tepat Waktu',
  address: 'Jl. Tirta Kencana No. 18, Sleman, Yogyakarta',
  phone: '0812-3456-7890',
  receiptFooter: 'Terima kasih telah mempercayakan cucian Anda kepada Le\'Banyu Laundry!',
};

export const DEFAULT_SERVICES: LaundryService[] = [
  {
    id: 'srv-ckl',
    name: 'Cuci Kering Lipat',
    unit: 'kg',
    price: 6000,
    estimatedHours: 48,
    isActive: true,
  },
  {
    id: 'srv-cs',
    name: 'Cuci Setrika',
    unit: 'kg',
    price: 8000,
    estimatedHours: 48,
    isActive: true,
  },
  {
    id: 'srv-ss',
    name: 'Setrika Saja',
    unit: 'kg',
    price: 5000,
    estimatedHours: 24,
    isActive: true,
  },
  {
    id: 'srv-bc',
    name: 'Cuci Bedcover / Selimut',
    unit: 'pcs',
    price: 25000,
    estimatedHours: 72,
    isActive: true,
  },
  {
    id: 'srv-exp',
    name: 'Express 6 Jam',
    unit: 'kg',
    price: 15000,
    estimatedHours: 6,
    isActive: true,
  },
];

function createSeedOrders(): LaundryOrder[] {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const todayStr = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;

  const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString();
  const hoursAhead = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString();

  return [
    {
      id: 'ord-demo-1',
      invoiceCode: `LBY-${todayStr}-001`,
      customerName: 'Ibu Ratna Sari',
      customerPhone: '081392001122',
      serviceId: 'srv-cs',
      serviceName: 'Cuci Setrika',
      unit: 'kg',
      unitPrice: 8000,
      quantity: 4.5,
      totalPrice: 36000,
      notes: 'Pisahkan baju putih, pewangi ocean fresh',
      status: 'Siap Diambil',
      paymentStatus: 'Lunas',
      estimatedDoneAt: hoursAhead(2),
      createdAt: hoursAgo(5),
      updatedAt: hoursAgo(1),
    },
    {
      id: 'ord-demo-2',
      invoiceCode: `LBY-${todayStr}-002`,
      customerName: 'Mas Bagus Pratama',
      customerPhone: '085743218890',
      serviceId: 'srv-exp',
      serviceName: 'Express 6 Jam',
      unit: 'kg',
      unitPrice: 15000,
      quantity: 3,
      totalPrice: 45000,
      notes: 'Kemeja kerja jangan dilipat terlalu keras',
      status: 'Disetrika',
      paymentStatus: 'Belum Lunas',
      estimatedDoneAt: hoursAhead(3),
      createdAt: hoursAgo(3),
      updatedAt: hoursAgo(0.5),
    },
    {
      id: 'ord-demo-3',
      invoiceCode: `LBY-${todayStr}-003`,
      customerName: 'Mbak Dewi Lestari',
      customerPhone: '082134556677',
      serviceId: 'srv-bc',
      serviceName: 'Cuci Bedcover / Selimut',
      unit: 'pcs',
      unitPrice: 25000,
      quantity: 2,
      totalPrice: 50000,
      notes: 'Bedcover king size 2 buah',
      status: 'Dicuci',
      paymentStatus: 'Lunas',
      estimatedDoneAt: hoursAhead(48),
      createdAt: hoursAgo(2),
      updatedAt: hoursAgo(1),
    },
    {
      id: 'ord-demo-4',
      invoiceCode: `LBY-${todayStr}-004`,
      customerName: 'Pak Hendra Wijaya',
      customerPhone: '081227788990',
      serviceId: 'srv-ckl',
      serviceName: 'Cuci Kering Lipat',
      unit: 'kg',
      unitPrice: 6000,
      quantity: 5,
      totalPrice: 30000,
      notes: 'Pakaian santai harian',
      status: 'Antre',
      paymentStatus: 'Belum Lunas',
      estimatedDoneAt: hoursAhead(46),
      createdAt: hoursAgo(0.5),
      updatedAt: hoursAgo(0.5),
    },
    {
      id: 'ord-demo-5',
      invoiceCode: `LBY-${todayStr}-005`,
      customerName: 'Kak Sinta Wulandari',
      customerPhone: '087812340099',
      serviceId: 'srv-ss',
      serviceName: 'Setrika Saja',
      unit: 'kg',
      unitPrice: 5000,
      quantity: 4,
      totalPrice: 20000,
      notes: 'Gunakan pelicin sakura',
      status: 'Selesai',
      paymentStatus: 'Lunas',
      estimatedDoneAt: hoursAgo(1),
      createdAt: hoursAgo(20),
      updatedAt: hoursAgo(2),
    },
  ];
}

function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocal<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan quota error pada mode private browser
  }
}

function mapRowToService(row: Record<string, unknown>): LaundryService {
  return {
    id: String(row.id),
    name: String(row.name),
    unit: row.unit === 'pcs' ? 'pcs' : 'kg',
    price: Number(row.price) || 0,
    estimatedHours: Number(row.estimated_hours) || 24,
    isActive: Boolean(row.is_active),
  };
}

function mapServiceToRow(s: LaundryService) {
  return {
    id: s.id,
    name: s.name,
    unit: s.unit,
    price: Math.round(s.price),
    estimated_hours: s.estimatedHours,
    is_active: s.isActive,
  };
}

function mapRowToOrder(row: Record<string, unknown>): LaundryOrder {
  return {
    id: String(row.id),
    invoiceCode: String(row.invoice_code),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    serviceId: String(row.service_id),
    serviceName: String(row.service_name),
    unit: row.unit === 'pcs' ? 'pcs' : 'kg',
    unitPrice: Number(row.unit_price) || 0,
    quantity: Number(row.quantity) || 0,
    totalPrice: Number(row.total_price) || 0,
    notes: String(row.notes ?? ''),
    status: (row.status as LaundryOrder['status']) || 'Antre',
    paymentStatus: row.payment_status === 'Lunas' ? 'Lunas' : 'Belum Lunas',
    estimatedDoneAt: String(row.estimated_done_at),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function mapOrderToRow(o: LaundryOrder) {
  return {
    id: o.id,
    invoice_code: o.invoiceCode,
    customer_name: o.customerName,
    customer_phone: o.customerPhone,
    service_id: o.serviceId,
    service_name: o.serviceName,
    unit: o.unit,
    unit_price: Math.round(o.unitPrice),
    quantity: o.quantity,
    total_price: Math.round(o.totalPrice),
    notes: o.notes,
    status: o.status,
    payment_status: o.paymentStatus,
    estimated_done_at: o.estimatedDoneAt,
    created_at: o.createdAt,
    updated_at: o.updatedAt,
  };
}

export interface LoadInitialResult {
  services: LaundryService[];
  orders: LaundryOrder[];
  profile: StoreProfile;
  mode: StorageMode;
  fallbackReason?: string;
}

export async function loadInitialData(): Promise<LoadInitialResult> {
  const profile = readLocal<StoreProfile>(KEYS.PROFILE, DEFAULT_PROFILE);

  if (isSupabaseConfigured && supabase) {
    try {
      const [srvRes, ordRes] = await Promise.all([
        supabase.from('laundry_services').select('*').order('created_at', { ascending: true }),
        supabase.from('laundry_orders').select('*').order('created_at', { ascending: false }),
      ]);

      if (srvRes.error) throw srvRes.error;
      if (ordRes.error) throw ordRes.error;

      let services = (srvRes.data ?? []).map(mapRowToService);
      if (services.length === 0) {
        // Seed default services ke Supabase jika tabel masih kosong
        await supabase.from('laundry_services').upsert(DEFAULT_SERVICES.map(mapServiceToRow));
        services = DEFAULT_SERVICES;
      }

      const orders = (ordRes.data ?? []).map(mapRowToOrder);
      writeLocal(KEYS.SERVICES, services);
      writeLocal(KEYS.ORDERS, orders);

      return { services, orders, profile, mode: 'supabase' };
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Koneksi Supabase gagal, beralih ke penyimpanan lokal.';
      const localData = loadLocalBundle();
      return {
        ...localData,
        profile,
        mode: 'local',
        fallbackReason: message,
      };
    }
  }

  const localData = loadLocalBundle();
  return { ...localData, profile, mode: 'local' };
}

function loadLocalBundle(): { services: LaundryService[]; orders: LaundryOrder[] } {
  const alreadySeeded = localStorage.getItem(KEYS.SEEDED) === '1';
  let services = readLocal<LaundryService[]>(KEYS.SERVICES, []);
  let orders = readLocal<LaundryOrder[]>(KEYS.ORDERS, []);

  if (!alreadySeeded && services.length === 0 && orders.length === 0) {
    services = DEFAULT_SERVICES;
    orders = createSeedOrders();
    writeLocal(KEYS.SERVICES, services);
    writeLocal(KEYS.ORDERS, orders);
    localStorage.setItem(KEYS.SEEDED, '1');
  } else if (services.length === 0) {
    services = DEFAULT_SERVICES;
    writeLocal(KEYS.SERVICES, services);
  }

  return { services, orders };
}

export async function saveOrder(order: LaundryOrder, mode: StorageMode): Promise<void> {
  const current = readLocal<LaundryOrder[]>(KEYS.ORDERS, []);
  const exists = current.some((item) => item.id === order.id);
  const next = exists
    ? current.map((item) => (item.id === order.id ? order : item))
    : [order, ...current];
  writeLocal(KEYS.ORDERS, next);

  if (mode === 'supabase' && supabase) {
    const { error } = await supabase.from('laundry_orders').upsert(mapOrderToRow(order));
    if (error) {
      console.warn('Gagal sinkronisasi order ke Supabase, tersimpan di lokal:', error.message);
    }
  }
}

export async function removeOrder(orderId: string, mode: StorageMode): Promise<void> {
  const current = readLocal<LaundryOrder[]>(KEYS.ORDERS, []);
  writeLocal(
    KEYS.ORDERS,
    current.filter((o) => o.id !== orderId)
  );

  if (mode === 'supabase' && supabase) {
    const { error } = await supabase.from('laundry_orders').delete().eq('id', orderId);
    if (error) {
      console.warn('Gagal hapus order di Supabase:', error.message);
    }
  }
}

export async function saveServices(services: LaundryService[], mode: StorageMode): Promise<void> {
  writeLocal(KEYS.SERVICES, services);

  if (mode === 'supabase' && supabase) {
    const { error } = await supabase.from('laundry_services').upsert(services.map(mapServiceToRow));
    if (error) {
      console.warn('Gagal sinkronisasi layanan ke Supabase:', error.message);
    }
  }
}

export async function deleteServiceRemote(serviceId: string, mode: StorageMode): Promise<void> {
  if (mode === 'supabase' && supabase) {
    const { error } = await supabase.from('laundry_services').delete().eq('id', serviceId);
    if (error) {
      console.warn('Gagal hapus layanan di Supabase:', error.message);
    }
  }
}

export function saveStoreProfile(profile: StoreProfile): void {
  writeLocal(KEYS.PROFILE, profile);
}

export function resetDemoData(): { services: LaundryService[]; orders: LaundryOrder[] } {
  const services = DEFAULT_SERVICES;
  const orders = createSeedOrders();
  writeLocal(KEYS.SERVICES, services);
  writeLocal(KEYS.ORDERS, orders);
  localStorage.setItem(KEYS.SEEDED, '1');
  return { services, orders };
}
