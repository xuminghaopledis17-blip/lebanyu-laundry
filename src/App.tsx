import { useEffect, useMemo, useState } from 'react';
import { Droplets } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { KasirView } from './components/KasirView';
import { Layout } from './components/Layout';
import { OrdersView } from './components/OrdersView';
import { ReceiptModal } from './components/ReceiptModal';
import { ServicesReportsView } from './components/ServicesReportsView';
import {
  DEFAULT_PROFILE,
  deleteServiceRemote,
  loadInitialData,
  removeOrder,
  resetDemoData,
  saveOrder,
  saveServices,
  saveStoreProfile,
} from './lib/storage';
import {
  AppTab,
  LaundryOrder,
  LaundryService,
  OrderStatus,
  PaymentStatus,
  StorageMode,
  StoreProfile,
} from './types/laundry';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [services, setServices] = useState<LaundryService[]>([]);
  const [orders, setOrders] = useState<LaundryOrder[]>([]);
  const [profile, setProfile] = useState<StoreProfile>(DEFAULT_PROFILE);
  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [fallbackReason, setFallbackReason] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [receiptOrder, setReceiptOrder] = useState<LaundryOrder | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    let mounted = true;
    loadInitialData().then((data) => {
      if (!mounted) return;
      setServices(data.services);
      setOrders(data.orders);
      setProfile(data.profile);
      setStorageMode(data.mode);
      setFallbackReason(data.fallbackReason);
      setLoading(false);
    });

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      mounted = false;
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallPwa = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') {
      showToast("Le'Banyu Laundry berhasil ditambahkan ke layar utama!");
    }
    setDeferredPrompt(null);
  };

  const activeOrderCount = useMemo(
    () => orders.filter((o) => o.status !== 'Selesai').length,
    [orders]
  );

  const handleCreateOrder = async (newOrder: LaundryOrder) => {
    setOrders((prev) => [newOrder, ...prev]);
    await saveOrder(newOrder, storageMode);
    setReceiptOrder(newOrder);
    showToast(`Order ${newOrder.invoiceCode} berhasil disimpan!`);
  };

  const handleUpdateStatus = async (orderId: string, nextStatus: OrderStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const updated: LaundryOrder = {
      ...target,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    await saveOrder(updated, storageMode);
    showToast(`${updated.invoiceCode} diperbarui ke "${nextStatus}"`);
  };

  const handleTogglePayment = async (orderId: string, paymentStatus: PaymentStatus) => {
    const target = orders.find((o) => o.id === orderId);
    if (!target) return;
    const updated: LaundryOrder = {
      ...target,
      paymentStatus,
      updatedAt: new Date().toISOString(),
    };
    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    await saveOrder(updated, storageMode);
    showToast(`Pembayaran ${updated.invoiceCode}: ${paymentStatus}`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    await removeOrder(orderId, storageMode);
    showToast('Order telah dihapus.');
  };

  const handleSaveServices = async (nextServices: LaundryService[]) => {
    setServices(nextServices);
    await saveServices(nextServices, storageMode);
    showToast('Daftar layanan & tarif diperbarui.');
  };

  const handleDeleteService = async (serviceId: string) => {
    const nextServices = services.filter((s) => s.id !== serviceId);
    setServices(nextServices);
    await saveServices(nextServices, storageMode);
    await deleteServiceRemote(serviceId, storageMode);
    showToast('Layanan dihapus.');
  };

  const handleSaveProfile = (nextProfile: StoreProfile) => {
    setProfile(nextProfile);
    saveStoreProfile(nextProfile);
    showToast('Profil outlet disimpan.');
  };

  const handleResetDemo = () => {
    const fresh = resetDemoData();
    setServices(fresh.services);
    setOrders(fresh.orders);
    showToast('Data demo berhasil di-reset.');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-aqua-50/70">
        <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-aqua-500 to-banyu-600 text-white shadow-soft">
          <Droplets className="h-7 w-7" />
        </div>
        <p className="mt-3 text-sm font-bold text-aqua-800">Memuat Le&apos;Banyu Laundry...</p>
      </div>
    );
  }

  return (
    <Layout
      activeTab={activeTab}
      onTabChange={setActiveTab}
      storageMode={storageMode}
      fallbackReason={fallbackReason}
      storeProfile={profile}
      canInstallPwa={Boolean(deferredPrompt)}
      onInstallPwa={handleInstallPwa}
      activeOrderCount={activeOrderCount}
    >
      {activeTab === 'dashboard' && (
        <DashboardView
          orders={orders}
          onQuickCreate={() => setActiveTab('kasir')}
          onAdvanceStatus={(id, status) => void handleUpdateStatus(id, status)}
          onMarkPaid={(id) => void handleTogglePayment(id, 'Lunas')}
          onOpenReceipt={setReceiptOrder}
          onViewAllOrders={() => setActiveTab('orders')}
        />
      )}

      {activeTab === 'kasir' && (
        <KasirView
          services={services}
          existingOrders={orders}
          onCreateOrder={handleCreateOrder}
        />
      )}

      {activeTab === 'orders' && (
        <OrdersView
          orders={orders}
          storeProfile={profile}
          onUpdateStatus={(id, status) => void handleUpdateStatus(id, status)}
          onTogglePayment={(id, pay) => void handleTogglePayment(id, pay)}
          onDeleteOrder={(id) => void handleDeleteOrder(id)}
          onOpenReceipt={setReceiptOrder}
        />
      )}

      {activeTab === 'services' && (
        <ServicesReportsView
          services={services}
          orders={orders}
          storeProfile={profile}
          storageMode={storageMode}
          onSaveServices={handleSaveServices}
          onDeleteService={handleDeleteService}
          onSaveProfile={handleSaveProfile}
          onResetDemo={handleResetDemo}
        />
      )}

      <ReceiptModal
        order={receiptOrder}
        storeProfile={profile}
        onClose={() => setReceiptOrder(null)}
      />

      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white shadow-lg md:bottom-6">
          {toastMsg}
        </div>
      )}
    </Layout>
  );
}

export default App;
