import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Box,
  Boxes,
  CreditCard,
  FileText,
  Images,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { useAdmin } from '@/context/AdminContext';

interface NavGroup {
  label: string;
  items: { to: string; label: string; icon: React.ComponentType<{ className?: string }>; badgeKey?: 'notifications' | 'orders' }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Overview',
    items: [{ to: '/', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Catalog & 3D Studio',
    items: [
      { to: '/products', label: 'Products', icon: Package },
      { to: '/media-360', label: 'Images & 360° Media', icon: Images },
      { to: '/models-3d', label: '3D Models (GLB/GLTF)', icon: Box },
      { to: '/inventory', label: 'Inventory', icon: Boxes },
    ],
  },
  {
    label: 'Commerce',
    items: [
      { to: '/orders', label: 'Orders', icon: ShoppingBag, badgeKey: 'orders' },
      { to: '/payments', label: 'Razorpay Payments', icon: CreditCard },
      { to: '/refunds', label: 'Refunds', icon: RotateCcw },
      { to: '/shipping', label: 'Shipping & Delivery', icon: Truck },
      { to: '/coupons', label: 'Coupons & Discounts', icon: Tag },
    ],
  },
  {
    label: 'Audience & Brand',
    items: [
      { to: '/customers', label: 'Customers', icon: Users },
      { to: '/reviews', label: 'Reviews & Ratings', icon: MessageSquare },
      { to: '/cms', label: 'Website CMS', icon: FileText },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/reports', label: 'Reports', icon: BarChart3 },
      { to: '/roles', label: 'Roles & Permissions', icon: ShieldCheck },
      { to: '/notifications', label: 'Notifications', icon: Bell, badgeKey: 'notifications' },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

const ROUTE_LABELS: Record<string, string> = {
  '/': 'Dashboard & Analytics',
  '/products': 'Products',
  '/media-360': 'Images & 360° Media',
  '/models-3d': '3D Models',
  '/inventory': 'Inventory',
  '/orders': 'Orders',
  '/payments': 'Razorpay Payments',
  '/refunds': 'Refunds',
  '/shipping': 'Shipping & Delivery',
  '/coupons': 'Coupons & Discounts',
  '/customers': 'Customers',
  '/reviews': 'Reviews & Ratings',
  '/cms': 'Website CMS',
  '/reports': 'Reports',
  '/roles': 'Roles & Permissions',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { unreadNotificationCount, orders, toasts, dismissToast } = useAdmin();

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Order Placed' || o.status === 'Processing'
  ).length;
  const currentTitle = ROUTE_LABELS[location.pathname] || 'Console';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E4DFD6]">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E4DFD6] shrink-0">
        <Link
          to="/"
          onClick={() => setSidebarOpen(false)}
          className="text-xl font-semibold tracking-[-0.01em] text-[#1F1E1C] whitespace-nowrap"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Aaranya Atelier
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1 text-[#78736B] hover:text-[#1F1E1C]"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium text-[#78736B]">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const count =
                  item.badgeKey === 'notifications'
                    ? unreadNotificationCount
                    : item.badgeKey === 'orders'
                    ? pendingOrdersCount
                    : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between gap-2 px-2.5 py-2 text-[13px] transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#F2ECE5] text-[#1F1E1C] font-semibold'
                            : 'text-[#59554F] hover:bg-[#FAF9F6] hover:text-[#1F1E1C] font-medium'
                        }`
                      }
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className="w-4 h-4 shrink-0 opacity-80" />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {count > 0 && (
                        <span className="text-[11px] font-mono-num text-[#5C402C] shrink-0">
                          {count}
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-5 py-4 border-t border-[#E4DFD6] shrink-0">
        <p className="text-xs font-medium text-[#1F1E1C] truncate">Aarav Rao</p>
        <p className="text-[11px] text-[#78736B] truncate">Super Admin</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F4F0] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F1E1C]/40"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw] h-full">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#E4DFD6] px-4 sm:px-8 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-2 text-[#59554F] hover:text-[#1F1E1C]"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="text-[#78736B] hidden sm:inline">Admin</span>
              <span className="text-[#D0C8BC] hidden sm:inline">/</span>
              <span className="font-medium text-[#1F1E1C] truncate">{currentTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/notifications"
              className="text-xs font-medium text-[#59554F] hover:text-[#1F1E1C] whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <Bell className="w-4 h-4" />
              <span className="hidden sm:inline">Alerts</span>
              {unreadNotificationCount > 0 && (
                <span className="font-mono-num text-[#5C402C]">({unreadNotificationCount})</span>
              )}
            </Link>
            <Link
              to="/products"
              className="px-3.5 py-1.5 text-xs font-medium bg-[#5C402C] text-white hover:bg-[#473121] transition-colors whitespace-nowrap shrink-0"
            >
              Manage Catalog
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className="pointer-events-auto bg-white border border-[#D0C8BC] px-4 py-3 flex items-start justify-between gap-3"
            >
              <div>
                <p
                  className={`text-xs font-semibold ${
                    toast.tone === 'error'
                      ? 'text-[#991B1B]'
                      : toast.tone === 'success'
                      ? 'text-[#166534]'
                      : 'text-[#1F1E1C]'
                  }`}
                >
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-xs text-[#59554F] mt-0.5">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#78736B] hover:text-[#1F1E1C] cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
