import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { StoreProvider } from '@/src/context/StoreContext';
import { ErrorBoundary } from '@/src/components/ui/SkeletonAndBoundary';
import { Layout } from '@/src/components/layout/Layout';
import { HomePage } from '@/src/pages/HomePage';
import { ProductsPage } from '@/src/pages/ProductsPage';
import { CategoryPage } from '@/src/pages/CategoryPage';
import { ProductDetailPage } from '@/src/pages/ProductDetailPage';
import { SearchPage } from '@/src/pages/SearchPage';
import { WishlistPage } from '@/src/pages/WishlistPage';
import { CartPage } from '@/src/pages/CartPage';
import { CheckoutPage } from '@/src/pages/CheckoutPage';
import { PaymentResultPage } from '@/src/pages/PaymentResultPage';
import { OrdersPage } from '@/src/pages/OrdersPage';
import { OrderDetailPage } from '@/src/pages/OrderDetailPage';
import { TrackOrderPage } from '@/src/pages/TrackOrderPage';
import { LoginPage } from '@/src/pages/LoginPage';
import { AccountPage } from '@/src/pages/AccountPage';
import { AboutPage } from '@/src/pages/AboutPage';
import { ContactPage } from '@/src/pages/ContactPage';
import { FaqPage } from '@/src/pages/FaqPage';
import { LegalPage } from '@/src/pages/LegalPage';
import { NotFoundPage } from '@/src/pages/NotFoundPage';

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/payment/success" element={<PaymentResultPage variant="success" />} />
              <Route path="/payment/failed" element={<PaymentResultPage variant="failed" />} />
              <Route path="/payment/pending" element={<PaymentResultPage variant="pending" />} />
              <Route path="/my-orders" element={<OrdersPage />} />
              <Route path="/my-orders/:orderId" element={<OrderDetailPage />} />
              <Route path="/track-order/:orderId" element={<TrackOrderPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/about-us" element={<AboutPage />} />
              <Route path="/contact-us" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/terms-and-conditions" element={<LegalPage docKey="terms-and-conditions" />} />
              <Route path="/privacy-policy" element={<LegalPage docKey="privacy-policy" />} />
              <Route path="/shipping-policy" element={<LegalPage docKey="shipping-policy" />} />
              <Route path="/return-and-refund-policy" element={<LegalPage docKey="return-and-refund-policy" />} />
              <Route path="/cancellation-policy" element={<LegalPage docKey="cancellation-policy" />} />
              <Route path="/404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}
