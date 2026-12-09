export type ServiceUnit = 'kg' | 'pcs';

export type OrderStatus =
  | 'Antre'
  | 'Dicuci'
  | 'Disetrika'
  | 'Siap Diambil'
  | 'Selesai';

export type PaymentStatus = 'Lunas' | 'Belum Lunas';

export interface LaundryService {
  id: string;
  name: string;
  unit: ServiceUnit;
  price: number;
  estimatedHours: number;
  isActive: boolean;
}

export interface LaundryOrder {
  id: string;
  invoiceCode: string;
  customerName: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  unit: ServiceUnit;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  notes: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  estimatedDoneAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoreProfile {
  name: string;
  tagline: string;
  address: string;
  phone: string;
  receiptFooter: string;
}

export type StorageMode = 'supabase' | 'local';

export type AppTab = 'dashboard' | 'kasir' | 'orders' | 'services';

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  'Antre',
  'Dicuci',
  'Disetrika',
  'Siap Diambil',
  'Selesai',
];
