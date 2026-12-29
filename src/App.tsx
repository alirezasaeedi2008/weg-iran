import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { DataProvider } from './context/DataContext';
import { StoreProvider } from './context/StoreContext';
import { ToastProvider } from './context/ToastContext';
import { StoreLayout } from './components/layout/StoreLayout';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ComparePage from './pages/ComparePage';
import WishlistPage from './pages/WishlistPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import QuotePage from './pages/QuotePage';
import QuoteSuccessPage from './pages/QuoteSuccessPage';
import ArticlesPage from './pages/ArticlesPage';
import ArticleDetailPage from './pages/ArticleDetailPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import NotFoundPage from './pages/NotFoundPage';

import AccountLayout from './pages/account/AccountLayout';
import AccountOverview from './pages/account/AccountOverview';
import { AccountOrderDetail, AccountOrders } from './pages/account/AccountOrders';
import AccountQuotes from './pages/account/AccountQuotes';
import AccountWishlist from './pages/account/AccountWishlist';
import AccountProfile from './pages/account/AccountProfile';
import AccountCompany from './pages/account/AccountCompany';
import AccountAddresses from './pages/account/AccountAddresses';
import AccountSupport from './pages/account/AccountSupport';

import AdminLogin from './pages/admin/AdminLogin';

const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminOverview = lazy(() => import('./pages/admin/AdminOverview'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const AdminProductForm = lazy(() => import('./pages/admin/AdminProductForm'));
const AdminCategories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminBrands = lazy(() => import('./pages/admin/AdminBrands'));
const AdminInventory = lazy(() => import('./pages/admin/AdminInventory'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const AdminQuotes = lazy(() => import('./pages/admin/AdminQuotes'));
const AdminCustomers = lazy(() => import('./pages/admin/AdminCustomers'));
const AdminContent = lazy(() => import('./pages/admin/AdminContent'));
const AdminBanners = lazy(() => import('./pages/admin/AdminBanners'));
const AdminReports = lazy(() => import('./pages/admin/AdminReports'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center gap-2 text-sm font-medium text-muted" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-navy" aria-hidden="true" />
      در حال بارگذاری…
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <DataProvider>
        <StoreProvider>
          <AdminAuthProvider>
            <HashRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <ScrollToTop />
              <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route element={<StoreLayout />}>
                  <Route index element={<HomePage />} />
                  <Route path="products" element={<ProductsPage />} />
                  <Route path="products/:slug" element={<ProductDetailPage />} />
                  <Route path="compare" element={<ComparePage />} />
                  <Route path="wishlist" element={<WishlistPage />} />
                  <Route path="cart" element={<CartPage />} />
                  <Route path="checkout" element={<CheckoutPage />} />
                  <Route path="checkout/success/:orderId" element={<OrderSuccessPage />} />
                  <Route path="quote" element={<QuotePage />} />
                  <Route path="quote/success/:quoteId" element={<QuoteSuccessPage />} />
                  <Route path="articles" element={<ArticlesPage />} />
                  <Route path="articles/:slug" element={<ArticleDetailPage />} />
                  <Route path="about" element={<AboutPage />} />
                  <Route path="contact" element={<ContactPage />} />
                  <Route path="faq" element={<FaqPage />} />

                  <Route path="account" element={<AccountLayout />}>
                    <Route index element={<AccountOverview />} />
                    <Route path="orders" element={<AccountOrders />} />
                    <Route path="orders/:orderId" element={<AccountOrderDetail />} />
                    <Route path="quotes" element={<AccountQuotes />} />
                    <Route path="wishlist" element={<AccountWishlist />} />
                    <Route path="profile" element={<AccountProfile />} />
                    <Route path="company" element={<AccountCompany />} />
                    <Route path="addresses" element={<AccountAddresses />} />
                    <Route path="support" element={<AccountSupport />} />
                  </Route>

                  <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminOverview />} />
                  <Route path="products" element={<AdminProducts />} />
                  <Route path="products/new" element={<AdminProductForm />} />
                  <Route path="products/:id/edit" element={<AdminProductForm />} />
                  <Route path="categories" element={<AdminCategories />} />
                  <Route path="brands" element={<AdminBrands />} />
                  <Route path="inventory" element={<AdminInventory />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="quotes" element={<AdminQuotes />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="content" element={<AdminContent />} />
                  <Route path="banners" element={<AdminBanners />} />
                  <Route path="reports" element={<AdminReports />} />
                  <Route path="users" element={<AdminUsers />} />
                  <Route path="settings" element={<AdminSettings />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Route>
              </Routes>
              </Suspense>
            </HashRouter>
          </AdminAuthProvider>
        </StoreProvider>
      </DataProvider>
    </ToastProvider>
  );
}
