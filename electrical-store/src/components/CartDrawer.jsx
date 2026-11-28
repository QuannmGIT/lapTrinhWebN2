import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart, changeQty, removeItem, clearCart } from '../lib/cart.js';
import { vnd } from '../lib/format.js';
import { withImageWidth } from '../lib/imageOptimize.js';
import { useTranslation } from '../lib/i18n.jsx';

const FREE_SHIP_THRESHOLD = 500000;

export default function CartDrawer({ open, onClose }) {
  const cart = useCart();
  const navigate = useNavigate();
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const itemCount = cart.reduce((s, i) => s + i.qty, 0);
  const remainingFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const freeShipPct = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <>
      <div
        className={`vc-drawer-overlay${open ? ' open' : ''}`}
        aria-hidden="true"
        onClick={onClose}
      />
      <aside
        className={`vc-drawer${open ? ' open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={isEn ? 'Component Cart' : 'Giỏ hàng linh kiện'}
        aria-hidden={!open}
      >
        <div
          style={{
            padding: '18px 20px',
            borderBottom: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 style={{ fontSize: '1.08rem', fontWeight: 700, margin: 0 }}>
              {isEn ? 'Cart' : 'Giỏ hàng'}
            </h2>
            <span className="vc-badge vc-badge-blue">
              {isEn ? `${itemCount} pcs` : `${itemCount} sp`}
            </span>
          </div>
          <button
            type="button"
            className="vc-btn vc-btn-ghost vc-btn-sm"
            onClick={onClose}
            aria-label={isEn ? 'Close cart' : 'Đóng giỏ hàng'}
            style={{ width: '34px', height: '34px', padding: 0, borderRadius: '50%' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {cart.length > 0 && (
          <div
            style={{
              padding: '12px 20px',
              background: 'var(--bg-muted)',
              borderBottom: '1px solid var(--border)',
              fontSize: '0.8rem',
              color: 'var(--text-secondary)',
            }}
          >
            <div style={{ marginBottom: '6px', fontWeight: 500 }}>
              {remainingFreeShip === 0 ? (
                <span style={{ color: 'var(--status-emerald-text)', fontWeight: 600 }}>
                  {isEn
                    ? 'Order qualifies for free nationwide shipping'
                    : 'Đơn hàng đủ điều kiện miễn phí vận chuyển toàn quốc'}
                </span>
              ) : isEn ? (
                <span>
                  Add <strong className="vc-mono">{vnd(remainingFreeShip)}</strong> more for free shipping
                </span>
              ) : (
                <span>
                  Mua thêm <strong className="vc-mono">{vnd(remainingFreeShip)}</strong> để được miễn phí vận chuyển
                </span>
              )}
            </div>
            <div
              style={{
                height: '6px',
                borderRadius: '999px',
                background: '#E2E8F0',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${freeShipPct}%`,
                  height: '100%',
                  borderRadius: '999px',
                  background: remainingFreeShip === 0 ? '#10B981' : '#2563EB',
                  transition: 'width 0.25s ease',
                }}
              />
            </div>
          </div>
        )}

        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '16px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {cart.length === 0 ? (
            <div
              style={{
                margin: 'auto 0',
                textAlign: 'center',
                padding: '32px 16px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '12px',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'var(--bg-muted)',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>
                {isEn ? 'Your cart is empty' : 'Giỏ hàng đang trống'}
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', maxWidth: '28ch' }}>
                {isEn
                  ? 'Browse microcontrollers, sensors, and bench instruments to add to your order.'
                  : 'Khám phá vi điều khiển, module cảm biến và thiết bị đo kiểm để thêm vào đơn hàng.'}
              </p>
              <Link
                to="/shop"
                onClick={onClose}
                className="vc-btn vc-btn-primary vc-btn-sm"
                style={{ marginTop: '6px' }}
              >
                {isEn ? 'Browse Catalog' : 'Xem danh mục linh kiện'}
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '60px minmax(0, 1fr)',
                  gap: '12px',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid var(--border)',
                  background: 'var(--bg-surface)',
                }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '10px',
                    background: 'var(--bg-muted)',
                    padding: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={withImageWidth(item.img, 120) || '/assets/products/Microcontrollers.png'}
                    alt={item.name}
                    width="48"
                    height="48"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = '/assets/products/Microcontrollers.png';
                    }}
                    style={{ maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '8px',
                    }}
                  >
                    <span
                      style={{
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        color: 'var(--text-primary)',
                        lineHeight: 1.35,
                      }}
                    >
                      {item.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={isEn ? `Remove ${item.name}` : `Xóa ${item.name}`}
                      style={{
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        padding: '2px',
                        flexShrink: 0,
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <span className="vc-mono" style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--accent)' }}>
                      {vnd(item.price * item.qty)}
                    </span>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '8px',
                        background: 'var(--bg-muted)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, -1)}
                        aria-label={isEn ? `Decrease ${item.name}` : `Giảm số lượng ${item.name}`}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          width: '28px',
                          height: '26px',
                          fontWeight: 700,
                        }}
                      >
                        −
                      </button>
                      <span
                        className="vc-mono"
                        style={{ minWidth: '24px', textAlign: 'center', fontSize: '0.82rem', fontWeight: 700 }}
                      >
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQty(item.id, 1)}
                        aria-label={isEn ? `Increase ${item.name}` : `Tăng số lượng ${item.name}`}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          width: '28px',
                          height: '26px',
                          fontWeight: 700,
                        }}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div
            style={{
              padding: '16px 20px 20px',
              borderTop: '1px solid var(--border)',
              background: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '0.94rem',
              }}
            >
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
                {isEn ? 'Subtotal' : 'Tạm tính'}
              </span>
              <span className="vc-mono" style={{ fontSize: '1.12rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {vnd(subtotal)}
              </span>
            </div>

            <button
              type="button"
              className="vc-btn vc-btn-primary vc-btn-lg"
              style={{ width: '100%' }}
              onClick={() => {
                onClose?.();
                navigate('/checkout');
              }}
            >
              <span>{isEn ? 'Proceed to Checkout' : 'Tiến hành thanh toán'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 5l7 7-7 7" />
              </svg>
            </button>

            <button
              type="button"
              className="vc-btn vc-btn-ghost vc-btn-sm"
              style={{ width: '100%' }}
              onClick={() => clearCart()}
            >
              {isEn ? 'Clear Cart' : 'Xóa toàn bộ giỏ hàng'}
            </button>
          </div>
        )}
      </aside>
    </>
  );
}
