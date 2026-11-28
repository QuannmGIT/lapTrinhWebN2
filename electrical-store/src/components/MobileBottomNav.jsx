import { Link, useLocation } from 'react-router-dom';
import { useDevice } from '../lib/device.jsx';
import { useCart } from '../lib/cart.js';
import { useAuth } from '../lib/auth.jsx';
import { useTranslation } from '../lib/i18n.jsx';

export default function MobileBottomNav() {
  const { isMobile } = useDevice();
  const { pathname } = useLocation();
  const cart = useCart();
  const { user } = useAuth() || {};
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  if (!isMobile) return null;
  if (pathname.startsWith('/admin') || pathname.startsWith('/dev')) return null;

  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);

  const tabs = [
    {
      key: 'home',
      to: '/',
      label: isEn ? 'Home' : 'Trang chủ',
      active: pathname === '/',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9.5L12 3l9 6.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1V9.5z" />
        </svg>
      ),
    },
    {
      key: 'shop',
      to: '/shop',
      label: isEn ? 'Products' : 'Sản phẩm',
      active: pathname.startsWith('/shop') || pathname.startsWith('/checkout'),
      badge: cartCount > 0 ? cartCount : null,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      ),
    },
    {
      key: 'blog',
      to: '/blog',
      label: isEn ? 'Knowledge' : 'Kiến thức',
      active: pathname.startsWith('/blog'),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      ),
    },
    {
      key: 'account',
      to: user ? '/account' : '/login',
      label: user ? (isEn ? 'Account' : 'Tài khoản') : isEn ? 'Sign in' : 'Đăng nhập',
      active:
        pathname.startsWith('/account') ||
        pathname.startsWith('/login') ||
        pathname.startsWith('/signup'),
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      ),
    },
  ];

  return (
    <nav
      className="vc-mobile-bottom-nav"
      aria-label={isEn ? 'Mobile navigation' : 'Điều hướng di động'}
    >
      {tabs.map((tab) => (
        <Link
          key={tab.key}
          to={tab.to}
          className={`vc-mbn-item${tab.active ? ' active' : ''}`}
          aria-current={tab.active ? 'page' : undefined}
        >
          <span className="vc-mbn-icon-wrap">
            {tab.icon}
            {tab.badge ? <span className="vc-mbn-badge">{tab.badge}</span> : null}
          </span>
          <span>{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
