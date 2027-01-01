import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminProvider } from '@/context/AdminContext';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { DashboardPage } from '@/pages/DashboardPage';
import { ProductsPage } from '@/pages/ProductsPage';
import { Media360Page } from '@/pages/Media360Page';
import { Models3DPage } from '@/pages/Models3DPage';
import { InventoryPage } from '@/pages/InventoryPage';
import { OrdersPage } from '@/pages/OrdersPage';
import { PaymentsPage } from '@/pages/PaymentsPage';
import { RefundsPage } from '@/pages/RefundsPage';
import { ShippingPage } from '@/pages/ShippingPage';
import { CouponsPage } from '@/pages/CouponsPage';
import { CustomersPage } from '@/pages/CustomersPage';
import { ReviewsPage } from '@/pages/ReviewsPage';
import { CmsPageView } from '@/pages/CmsPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { RolesPage } from '@/pages/RolesPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  return (
    <AdminProvider>
      <BrowserRouter>
        <AdminLayout>
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/media-360" element={<Media360Page />} />
            <Route path="/models-3d" element={<Models3DPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/payments" element={<PaymentsPage />} />
            <Route path="/refunds" element={<RefundsPage />} />
            <Route path="/shipping" element={<ShippingPage />} />
            <Route path="/coupons" element={<CouponsPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/reviews" element={<ReviewsPage />} />
            <Route path="/cms" element={<CmsPageView />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/roles" element={<RolesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AdminLayout>
      </BrowserRouter>
    </AdminProvider>
  );
}
