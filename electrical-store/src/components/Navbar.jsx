import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Logo from './Logo.jsx';
import LanguageSwitch from './LanguageSwitch.jsx';
import CartDrawer from './CartDrawer.jsx';
import { useAuth } from '../lib/auth.jsx';
import { useCart } from '../lib/cart.js';
import { useDevice } from '../lib/device.jsx';
import { useTranslation } from '../lib/i18n.jsx';

export default function Navbar({
  logoHref = '/',
  rightSlot = null,
  right = null,
  onOpenCart,
  showSearch = true,
  hideSearch = false,
  hideCart = false,
}) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth() || {};
  const cart = useCart();
  const { isMobile } = useDevice();
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');

  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
  const customSlot = rightSlot ?? right;

  const navItems = [
    {
      to: '/',
      label: isEn ? 'Home' : 'Trang chủ',
      match: (p) => p === '/',
    },
    {
      to: '/shop',
      label: isEn ? 'Products' : 'Sản phẩm',
      match: (p) => p.startsWith('/shop') || p.startsWith('/checkout'),
    },
    {
      to: '/blog',
      label: isEn ? 'Knowledge' : 'Kiến thức',
      match: (p) => p.startsWith('/blog'),
    },
  ];

  const handleCartClick = () => {
    if (typeof onOpenCart === 'function') {
      onOpenCart();
    } else {
      setDrawerOpen(true);
    }
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <>
      <header className="vc-navbar">
        <div className="vc-navbar-inner">
          {/* Zone 1: Far Left Brand */}
          <div className="vc-nav-left">
            <Logo href={logoHref} size={isMobile ? 'sm' : 'md'} />
          </div>

          {/* Zone 2: Dead Center Navigation */}
          {!isMobile && (
            <nav
              className="vc-nav-center"
              aria-label={isEn ? 'Primary navigation' : 'Điều hướng chính'}
            >
              <ul className="vc-nav-links">
                {navItems.map((item) => {
                  const isActive = item.match(pathname);
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className={`vc-nav-link${isActive ? ' active' : ''}`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          {/* Zone 3: Far Right Search + VI/EN + Cart + Admin + Auth */}
          <div className="vc-nav-actions">
            {!isMobile && !hideSearch && showSearch !== false && !customSlot ? (
              <form onSubmit={handleQuickSearch} className="vc-nav-search-form">
                <input
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder={isEn ? 'Search components...' : 'Tìm kiếm linh kiện...'}
                  aria-label={isEn ? 'Search components' : 'Tìm kiếm linh kiện'}
                  className="vc-nav-search-input"
                />
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#64748B"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                  }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
              </form>
            ) : null}

            {customSlot}

            <LanguageSwitch />

            {!hideCart && (
              <button
                type="button"
                className="vc-icon-btn"
                onClick={handleCartClick}
                aria-label={
                  isEn
                    ? `Cart (${cartCount} items)`
                    : `Giỏ hàng (${cartCount} sản phẩm)`
                }
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                {!isMobile && <span>{isEn ? 'Cart' : 'Giỏ hàng'}</span>}
                <span className="vc-cart-badge">{cartCount}</span>
              </button>
            )}

            {!pathname.startsWith('/admin') && !isMobile && user?.role === 'admin' && (
              <Link
                to="/admin"
                className="vc-icon-btn"
                title={
                  isEn
                    ? 'Analytics & Admin Console'
                    : 'Bảng điều khiển Phân tích & Quản trị'
                }
                style={{
                  color: 'var(--accent)',
                }}
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="20" x2="18" y2="10" />
                  <line x1="12" y1="20" x2="12" y2="4" />
                  <line x1="6" y1="20" x2="6" y2="14" />
                </svg>
                <span>{isEn ? 'Admin' : 'Quản trị'}</span>
              </Link>
            )}

            {user ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Link
                  to="/account"
                  className="vc-icon-btn"
                  style={{
                    borderColor: pathname === '/account' ? 'var(--accent)' : undefined,
                    background: pathname === '/account' ? 'var(--accent-soft)' : undefined,
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                  {!isMobile && (
                    <span
                      style={{
                        maxWidth: '132px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {isEn ? `Hi, ${user.username}` : `Xin chào, ${user.username}`}
                    </span>
                  )}
                </Link>
                {!isMobile && logout ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="vc-btn vc-btn-ghost vc-btn-sm"
                    title={isEn ? 'Sign out' : 'Đăng xuất'}
                  >
                    {isEn ? 'Sign out' : 'Đăng xuất'}
                  </button>
                ) : null}
              </div>
            ) : (
              <Link
                to="/login"
                className="vc-btn vc-btn-primary vc-btn-sm"
                style={{
                  height: isMobile ? '34px' : '38px',
                  padding: isMobile ? '0 10px' : '0 14px',
                  fontSize: isMobile ? '0.78rem' : '0.84rem',
                  borderRadius: '10px',
                }}
              >
                {isEn ? 'Sign in' : 'Đăng nhập'}
              </Link>
            )}
          </div>
        </div>
      </header>

      {typeof onOpenCart !== 'function' && (
        <CartDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      )}
    </>
  );
}
