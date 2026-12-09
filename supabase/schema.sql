-- Jalankan script SQL ini di Supabase SQL Editor jika Anda ingin mengaktifkan mode Cloud Supabase.
-- Jika tidak dijalankan / env belum diisi, aplikasi otomatis berjalan di Mode Lokal (localStorage).

create table if not exists public.laundry_services (
  id text primary key,
  name text not null,
  unit text not null check (unit in ('kg', 'pcs')),
  price integer not null check (price >= 0),
  estimated_hours integer not null default 24,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.laundry_orders (
  id text primary key,
  invoice_code text not null unique,
  customer_name text not null,
  customer_phone text not null,
  service_id text not null,
  service_name text not null,
  unit text not null check (unit in ('kg', 'pcs')),
  unit_price integer not null,
  quantity numeric(10, 2) not null check (quantity > 0),
  total_price integer not null check (total_price >= 0),
  notes text not null default '',
  status text not null check (status in ('Antre', 'Dicuci', 'Disetrika', 'Siap Diambil', 'Selesai')),
  payment_status text not null check (payment_status in ('Lunas', 'Belum Lunas')),
  estimated_done_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_laundry_orders_created_at on public.laundry_orders (created_at desc);
create index if not exists idx_laundry_orders_status on public.laundry_orders (status);
create index if not exists idx_laundry_orders_invoice on public.laundry_orders (invoice_code);

-- Row Level Security (untuk kasir internal UMKM; sesuaikan dengan Auth jika multi-cabang)
alter table public.laundry_services enable row level security;
alter table public.laundry_orders enable row level security;

drop policy if exists "Allow anon all services" on public.laundry_services;
create policy "Allow anon all services" on public.laundry_services
  for all using (true) with check (true);

drop policy if exists "Allow anon all orders" on public.laundry_orders;
create policy "Allow anon all orders" on public.laundry_orders
  for all using (true) with check (true);
