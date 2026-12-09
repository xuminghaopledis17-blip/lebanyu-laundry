import { ReactNode } from 'react';
import {
  ClipboardList,
  Cloud,
  Download,
  Droplets,
  HardDrive,
  LayoutDashboard,
  PlusCircle,
  Settings2,
} from 'lucide-react';
import { AppTab, StorageMode, StoreProfile } from '../types/laundry';

interface LayoutProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  storageMode: StorageMode;
  fallbackReason?: string;
  storeProfile: StoreProfile;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  activeOrderCount: number;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppTab; label: string; shortLabel: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Beranda', icon: LayoutDashboard },
  { id: 'kasir', label: 'Kasir / Input', shortLabel: 'Kasir', icon: PlusCircle },
  { id: 'orders', label: 'Pelacakan Order', shortLabel: 'Order', icon: ClipboardList },
  { id: 'services', label: 'Layanan & Laporan', shortLabel: 'Laporan', icon: Settings2 },
];

export function Layout({
  activeTab,
  onTabChange,
  storageMode,
  fallbackReason,
  storeProfile,
  canInstallPwa,
  onInstallPwa,
  activeOrderCount,
  children,
}: LayoutProps) {
  const currentTitle = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? storeProfile.name;

  return (
    <div className="min-h-screen bg-gradient-to-br from-aqua-50/60 via-slate-50 to-banyu-50/60 md:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-aqua-100 bg-white/95 backdrop-blur">
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-100">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-500 to-banyu-600 text-white shadow-soft">
            <Droplets className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900">
              {storeProfile.name}
            </h1>
            <p className="truncate text-xs font-medium text-aqua-700">Kasir & Operasional</p>
          </div>
        </div>

        <div className="px-4 pt-4">
          <button
            type="button"
            onClick={() => onTabChange('kasir')}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-aqua-500 to-banyu-600 px-4 py-3 text-sm font-bold text-white shadow-soft transition hover:brightness-105 active:scale-[0.99]"
          >
            <PlusCircle className="h-4 w-4" />
            Input Order Baru
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-aqua-50 text-aqua-800 ring-1 ring-aqua-200'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-5 w-5 ${isActive ? 'text-aqua-600' : 'text-slate-400'}`}
                  />
                  {item.label}
                </span>
                {item.id === 'orders' && activeOrderCount > 0 && (
                  <span className="rounded-full bg-aqua-600 px-2 py-0.5 text-[11px] font-bold text-white">
                    {activeOrderCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-100 p-4 space-y-2.5">
          <div
            title={fallbackReason || undefined}
            className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs font-medium ${
              storageMode === 'supabase'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-aqua-200 bg-aqua-50/70 text-aqua-800'
            }`}
          >
            {storageMode === 'supabase' ? (
              <Cloud className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <HardDrive className="h-4 w-4 shrink-0 text-aqua-600" />
            )}
            <div className="min-w-0">
              <div className="font-bold">
                {storageMode === 'supabase' ? 'Supabase Cloud' : 'Mode Lokal (Demo)'}
              </div>
              <div className="truncate text-[11px] opacity-80">
                {storageMode === 'supabase'
                  ? 'Sinkronisasi otomatis'
                  : 'Tersimpan di perangkat'}
              </div>
            </div>
          </div>

          {canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-aqua-200 bg-white px-3 py-2 text-xs font-bold text-aqua-700 transition hover:bg-aqua-50"
            >
              <Download className="h-3.5 w-3.5" />
              Install Aplikasi (PWA)
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <header className="sticky top-0 z-20 border-b border-aqua-100/80 bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-aqua-500 to-banyu-600 text-white shadow-sm md:hidden">
                <Droplets className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-wider text-aqua-600 md:hidden">
                  {storeProfile.name}
                </p>
                <h2 className="truncate text-base font-extrabold text-slate-900 sm:text-lg">
                  {currentTitle}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {canInstallPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center gap-1.5 rounded-full border border-aqua-200 bg-aqua-50 px-3 py-1.5 text-xs font-bold text-aqua-700 transition hover:bg-aqua-100 md:hidden"
                >
                  <Download className="h-3.5 w-3.5" />
                  Install
                </button>
              )}

              <div
                title={
                  fallbackReason
                    ? `Fallback ke lokal: ${fallbackReason}`
                    : storageMode === 'supabase'
                      ? 'Terhubung ke database cloud Supabase'
                      : 'Env Supabase belum diisi — data disimpan aman di localStorage browser'
                }
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold sm:px-3 sm:text-xs ${
                  storageMode === 'supabase'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-amber-200 bg-amber-50 text-amber-800'
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    storageMode === 'supabase' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                <span className="hidden sm:inline">
                  {storageMode === 'supabase' ? 'Cloud Supabase' : 'Penyimpanan Lokal (Demo)'}
                </span>
                <span className="sm:hidden">
                  {storageMode === 'supabase' ? 'Cloud' : 'Lokal'}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 md:pb-8">
          {children}
        </main>
      </div>

      {/* Bottom Navigation Mobile */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-aqua-100 bg-white/95 backdrop-blur-md pb-safe md:hidden">
        <div className="grid grid-cols-4 gap-1 px-2 pt-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold transition ${
                  isActive ? 'text-aqua-700' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <div
                  className={`mb-0.5 flex h-8 w-12 items-center justify-center rounded-full transition ${
                    isActive ? 'bg-aqua-100 text-aqua-700' : ''
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span>{item.shortLabel}</span>
                {item.id === 'orders' && activeOrderCount > 0 && (
                  <span className="absolute right-3 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-aqua-600 px-1 text-[10px] font-extrabold text-white">
                    {activeOrderCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
