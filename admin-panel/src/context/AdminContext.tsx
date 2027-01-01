import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CMS_BANNERS,
  INITIAL_CMS_PAGES,
  INITIAL_COUPONS,
  INITIAL_CUSTOMERS,
  INITIAL_INVENTORY_MOVEMENTS,
  INITIAL_MEMBERS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_REFUNDS,
  INITIAL_REVIEWS,
  INITIAL_ROLES,
  INITIAL_SETTINGS,
  INITIAL_SHIPMENTS,
} from '@/data/seed';
import {
  AdminCoupon,
  AdminCustomer,
  AdminMember,
  AdminNotification,
  AdminOrder,
  AdminPayment,
  AdminProduct,
  AdminRefund,
  AdminReview,
  AdminRole,
  AdminRoleKey,
  AdminSettings,
  AdminShipment,
  CmsBanner,
  CmsPage,
  InventoryMovement,
  OrderStatus,
  PermissionAction,
  PermissionModule,
  RefundStatus,
  ShipmentStatus,
  ToastItem,
} from '@/types/admin';

const STORAGE_KEY = 'aaranya_admin_workspace_v1';

interface PersistedAdminState {
  products: AdminProduct[];
  customers: AdminCustomer[];
  orders: AdminOrder[];
  payments: AdminPayment[];
  refunds: AdminRefund[];
  shipments: AdminShipment[];
  movements: InventoryMovement[];
  coupons: AdminCoupon[];
  reviews: AdminReview[];
  banners: CmsBanner[];
  pages: CmsPage[];
  roles: AdminRole[];
  members: AdminMember[];
  notifications: AdminNotification[];
  settings: AdminSettings;
}

function loadState(): PersistedAdminState {
  const defaults: PersistedAdminState = {
    products: INITIAL_PRODUCTS,
    customers: INITIAL_CUSTOMERS,
    orders: INITIAL_ORDERS,
    payments: INITIAL_PAYMENTS,
    refunds: INITIAL_REFUNDS,
    shipments: INITIAL_SHIPMENTS,
    movements: INITIAL_INVENTORY_MOVEMENTS,
    coupons: INITIAL_COUPONS,
    reviews: INITIAL_REVIEWS,
    banners: INITIAL_CMS_BANNERS,
    pages: INITIAL_CMS_PAGES,
    roles: INITIAL_ROLES,
    members: INITIAL_MEMBERS,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedAdminState>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

interface AdminContextValue extends PersistedAdminState {
  toasts: ToastItem[];
  notify: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  unreadNotificationCount: number;
  resetPreviewData: () => void;

  // Products & Media
  upsertProduct: (product: AdminProduct) => void;
  deleteProduct: (id: string) => void;
  updateProductMedia: (
    productId: string,
    patch: Partial<Pick<AdminProduct, 'gallery' | 'sequence360' | 'model3D'>>
  ) => void;

  // Inventory
  adjustStock: (
    productId: string,
    delta: number,
    type: InventoryMovement['type'],
    reference: string
  ) => void;

  // Orders & Fulfillment
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  updateShipment: (id: string, patch: Partial<AdminShipment>) => void;
  createRefund: (refund: Omit<AdminRefund, 'id' | 'refundNumber' | 'requestedAt'>) => void;
  updateRefundStatus: (id: string, status: RefundStatus) => void;
  verifyPaymentWebhook: (paymentId: string) => void;

  // Customers & Marketing
  toggleCustomerStatus: (customerId: string) => void;
  upsertCoupon: (coupon: AdminCoupon) => void;
  deleteCoupon: (id: string) => void;
  updateReviewStatus: (id: string, status: AdminReview['status'], reply?: string) => void;

  // CMS
  upsertBanner: (banner: CmsBanner) => void;
  deleteBanner: (id: string) => void;
  upsertPage: (page: CmsPage) => void;

  // Governance & Settings
  toggleRolePermission: (
    roleId: string,
    module: PermissionModule,
    action: PermissionAction
  ) => void;
  inviteMember: (name: string, email: string, roleKey: AdminRoleKey, department: string) => void;
  updateMemberStatus: (id: string, status: AdminMember['status']) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<AdminSettings>) => void;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedAdminState>(loadState);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const notify = (title: string, description?: string, tone: ToastItem['tone'] = 'default') => {
    const id = `t_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3600);
  };

  const dismissToast = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const resetPreviewData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(loadState());
    notify('Preview data reset', 'Workspace restored to default preview records.', 'success');
  };

  const upsertProduct = (product: AdminProduct) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const products = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev.products];
      return { ...prev, products };
    });
    notify('Product saved', `${product.name} (${product.sku}) updated.`, 'success');
  };

  const deleteProduct = (id: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.filter((p) => p.id !== id),
    }));
    notify('Product removed', 'Item deleted from catalog.', 'default');
  };

  const updateProductMedia = (
    productId: string,
    patch: Partial<Pick<AdminProduct, 'gallery' | 'sequence360' | 'model3D'>>
  ) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p
      ),
    }));
    notify('Media updated', 'Asset configuration saved to catalog.', 'success');
  };

  const adjustStock = (
    productId: string,
    delta: number,
    type: InventoryMovement['type'],
    reference: string
  ) => {
    setState((prev) => {
      const target = prev.products.find((p) => p.id === productId);
      if (!target) return prev;
      const resultingStock = Math.max(0, target.stockCount + delta);
      const movement: InventoryMovement = {
        id: `mov_${Date.now()}`,
        productId,
        sku: target.sku,
        productName: target.name,
        type,
        delta,
        resultingStock,
        reference: reference || 'MANUAL-ADJ',
        actor: 'Aarav Rao',
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId
            ? { ...p, stockCount: resultingStock, updatedAt: new Date().toISOString() }
            : p
        ),
        movements: [movement, ...prev.movements],
      };
    });
    notify('Inventory adjusted', 'Stock ledger updated.', 'success');
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status, updatedAt: new Date().toISOString() } : o
      ),
    }));
    notify('Order status updated', `Order transitioned to ${status}.`, 'success');
  };

  const updateShipment = (id: string, patch: Partial<AdminShipment>) => {
    setState((prev) => ({
      ...prev,
      shipments: prev.shipments.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
    notify('Shipment updated', 'Dispatch record saved.', 'success');
  };

  const createRefund = (refund: Omit<AdminRefund, 'id' | 'refundNumber' | 'requestedAt'>) => {
    const record: AdminRefund = {
      ...refund,
      id: `ref_${Date.now()}`,
      refundNumber: `RF-2027-${Math.floor(1000 + Math.random() * 8999)}`,
      requestedAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, refunds: [record, ...prev.refunds] }));
    notify('Refund logged', `${record.refundNumber} added for review.`, 'success');
  };

  const updateRefundStatus = (id: string, status: RefundStatus) => {
    setState((prev) => ({
      ...prev,
      refunds: prev.refunds.map((r) =>
        r.id === id
          ? {
              ...r,
              status,
              processedAt: status === 'Processed' ? new Date().toISOString() : r.processedAt,
              razorpayRefundId:
                status === 'Processed' && !r.razorpayRefundId
                  ? `rfnd_Sim${Math.floor(100000 + Math.random() * 899999)}`
                  : r.razorpayRefundId,
            }
          : r
      ),
    }));
    notify('Refund status updated', `Marked as ${status}.`, 'success');
  };

  const verifyPaymentWebhook = (paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              signatureVerified: true,
              webhookSynced: true,
              status: p.status === 'PENDING' ? 'PAID' : p.status,
              capturedAt: p.capturedAt || new Date().toISOString(),
            }
          : p
      ),
    }));
    notify('Webhook reconciled', 'Signature verification flag updated in preview.', 'success');
  };

  const toggleCustomerStatus = (customerId: string) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, status: c.status === 'Active' ? 'Blocked' : 'Active' } : c
      ),
    }));
    notify('Customer status updated', undefined, 'success');
  };

  const upsertCoupon = (coupon: AdminCoupon) => {
    setState((prev) => {
      const exists = prev.coupons.some((c) => c.id === coupon.id);
      return {
        ...prev,
        coupons: exists
          ? prev.coupons.map((c) => (c.id === coupon.id ? coupon : c))
          : [coupon, ...prev.coupons],
      };
    });
    notify('Coupon saved', `${coupon.code} is now stored.`, 'success');
  };

  const deleteCoupon = (id: string) => {
    setState((prev) => ({ ...prev, coupons: prev.coupons.filter((c) => c.id !== id) }));
    notify('Coupon deleted');
  };

  const updateReviewStatus = (id: string, status: AdminReview['status'], reply?: string) => {
    setState((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === id ? { ...r, status, ...(reply !== undefined ? { reply } : {}) } : r
      ),
    }));
    notify('Review moderated', `Status changed to ${status}.`, 'success');
  };

  const upsertBanner = (banner: CmsBanner) => {
    setState((prev) => {
      const exists = prev.banners.some((b) => b.id === banner.id);
      return {
        ...prev,
        banners: exists
          ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
          : [banner, ...prev.banners],
      };
    });
    notify('Banner saved', `${banner.placement} updated.`, 'success');
  };

  const deleteBanner = (id: string) => {
    setState((prev) => ({ ...prev, banners: prev.banners.filter((b) => b.id !== id) }));
    notify('Banner deleted');
  };

  const upsertPage = (page: CmsPage) => {
    setState((prev) => ({
      ...prev,
      pages: prev.pages.map((p) => (p.id === page.id ? page : p)),
    }));
    notify('CMS page saved', `${page.title} updated.`, 'success');
  };

  const toggleRolePermission = (
    roleId: string,
    module: PermissionModule,
    action: PermissionAction
  ) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const current = r.permissions[module] || [];
        const next = current.includes(action)
          ? current.filter((a) => a !== action)
          : [...current, action];
        return { ...r, permissions: { ...r.permissions, [module]: next } };
      }),
    }));
  };

  const inviteMember = (name: string, email: string, roleKey: AdminRoleKey, department: string) => {
    const member: AdminMember = {
      id: `mem_${Date.now()}`,
      name,
      email,
      roleKey,
      department,
      status: 'Invited',
      lastActiveAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, members: [member, ...prev.members] }));
    notify('Admin invited', `Invitation queued for ${email}.`, 'success');
  };

  const updateMemberStatus = (id: string, status: AdminMember['status']) => {
    setState((prev) => ({
      ...prev,
      members: prev.members.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    notify('Member updated', `Account marked ${status}.`, 'success');
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notify('All caught up', 'All notifications marked as read.', 'success');
  };

  const updateSettings = (patch: Partial<AdminSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    notify('Settings saved', 'Admin workspace preferences updated.', 'success');
  };

  const unreadNotificationCount = state.notifications.filter((n) => !n.read).length;

  return (
    <AdminContext.Provider
      value={{
        ...state,
        toasts,
        notify,
        dismissToast,
        unreadNotificationCount,
        resetPreviewData,
        upsertProduct,
        deleteProduct,
        updateProductMedia,
        adjustStock,
        updateOrderStatus,
        updateShipment,
        createRefund,
        updateRefundStatus,
        verifyPaymentWebhook,
        toggleCustomerStatus,
        upsertCoupon,
        deleteCoupon,
        updateReviewStatus,
        upsertBanner,
        deleteBanner,
        upsertPage,
        toggleRolePermission,
        inviteMember,
        updateMemberStatus,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}

export type { ShipmentStatus };
