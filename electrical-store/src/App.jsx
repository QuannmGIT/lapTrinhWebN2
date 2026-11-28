import { useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './lib/auth.jsx';
import { ToastProvider } from './lib/toast.jsx';
import { LanguageProvider, useTranslation } from './lib/i18n.jsx';
import { DeviceProvider } from './lib/device.jsx';
import { ThemeProvider } from './lib/theme.jsx';
import MobileBottomNav from './components/MobileBottomNav.jsx';

// Lazy route imports — isolated per page group
const HomePage = lazy(() => import('./pages/HomePage.jsx'));
const ShopPage = lazy(() => import('./pages/ShopPage.jsx'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage.jsx'));
const PaymentInvoicePage = lazy(() => import('./pages/PaymentInvoicePage.jsx'));
const BlogPage = lazy(() => import('./pages/BlogPage.jsx'));
const PostPage = lazy(() => import('./pages/PostPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const SignupPage = lazy(() => import('./pages/SignupPage.jsx'));
const AccountPage = lazy(() => import('./pages/AccountPage.jsx'));
const AdminLoginPage = lazy(() => import('./pages/AdminLoginPage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx'));

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const timer = setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 240);
      return () => clearTimeout(timer);
    }
    window.scrollTo(0, 0);
    return undefined;
  }, [pathname, hash]);
  return null;
}

function RouteFallback() {
  const { lang } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '60dvh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'var(--text-secondary)',
        fontSize: '0.92rem',
        fontWeight: 500,
      }}
    >
      {lang === 'en' ? 'Loading...' : 'Đang tải giao diện...'}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <DeviceProvider>
        <LanguageProvider>
          <AuthProvider>
            <ToastProvider>
              <ScrollManager />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  {/* Storefront & Checkout */}
                  <Route path="/" element={<HomePage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route path="/payment/:orderCode" element={<PaymentInvoicePage />} />
                  <Route path="/invoice/:orderCode" element={<PaymentInvoicePage />} />

                  {/* Legacy / Removed Reference Projects -> Redirect cleanly to /shop */}
                  <Route path="/projects" element={<Navigate to="/shop" replace />} />
                  <Route path="/project.html" element={<Navigate to="/shop" replace />} />
                  <Route path="/boards" element={<Navigate to="/shop" replace />} />
                  <Route path="/boards.html" element={<Navigate to="/shop" replace />} />

                  {/* Knowledge Hub */}
                  <Route path="/blog" element={<BlogPage />} />
                  <Route path="/blog/create" element={<Navigate to="/" replace />} />
                  <Route path="/blog/:slug" element={<PostPage />} />

                  {/* Customer Auth & Profile */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/account" element={<AccountPage />} />

                  {/* Executive Admin & Analytics Console */}
                  <Route path="/admin" element={<AdminDashboardPage />} />
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route path="/admin/revenue" element={<AdminDashboardPage defaultTab="revenue" />} />
                  <Route path="/admin/blog" element={<AdminDashboardPage defaultTab="articles" />} />
                  <Route path="/dev" element={<AdminDashboardPage />} />
                  <Route path="/dev/login" element={<AdminLoginPage />} />
                  <Route path="/dev/revenue" element={<AdminDashboardPage defaultTab="revenue" />} />
                  <Route path="/dev/blog" element={<AdminDashboardPage defaultTab="articles" />} />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
              <MobileBottomNav />
            </ToastProvider>
          </AuthProvider>
        </LanguageProvider>
      </DeviceProvider>
    </ThemeProvider>
  );
}
