import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { addToCart } from '../lib/cart.js';
import { vnd } from '../lib/format.js';
import { useToast } from '../lib/toast.jsx';
import { useDevice } from '../lib/device.jsx';
import { withImageWidth } from '../lib/imageOptimize.js';
import { useTranslation } from '../lib/i18n.jsx';

const PRODUCT_FALLBACK_MAP = {
  esp32s3: '/assets/products/ESP32-S3-DevKitC-1.png',
  nano: '/assets/products/Arduino Nano Every.png',
  lora32: '/assets/products/LoRa32 SX1276 Module.png',
  ov7670: '/assets/products/Camera OV7670 Module.png',
  esp8266: '/assets/products/ESP8266 NodeMCU v3.jpg',
  oled128: '/assets/products/OLED 1.3 SH1106.png',
  tft24: '/assets/products/TFT 2.4 ILI9341.png',
  lcd16: '/assets/products/LCD 16x2 with I2C.png',
  epaper: '/assets/products/E-Paper 2.9 HAT.png',
  servo: '/assets/products/MG996R Servo Motor.png',
  stepper: '/assets/products/NEMA 17 Stepper Motor.png',
  bms3s: '/assets/products/BMS 3S 40A Module.png',
  psu: '/assets/products/RD6006 Power Supply Module.png',
  multimeter: '/assets/products/UT61E Digital Multimeter.png',
  heatgun: '/assets/products/858D Hot Air Rework.png',
  logic8: '/assets/products/Logic Analyzer 8CH.png',
};

export default function ProductCard({ product, onAdd, onToast }) {
  const toast = useToast();
  const { isMobile } = useDevice();
  const navigate = useNavigate();
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const [showModal, setShowModal] = useState(false);
  const [failedKey, setFailedKey] = useState(null);
  const [qty, setQty] = useState(1);

  const slug = product?.slug || product?.id || '';
  const imgIdentity = `${slug}|${product?.img || ''}`;
  const imgError = failedKey === imgIdentity;
  const fallbackUrl = PRODUCT_FALLBACK_MAP[slug] || '/assets/products/Microcontrollers.png';
  const resolvedSrc = imgError ? fallbackUrl : product?.img || fallbackUrl;
  const thumbSrc = withImageWidth(resolvedSrc, 420);
  const modalSrc = withImageWidth(resolvedSrc, 720);

  const inStock = (product?.stock ?? 20) > 0;

  useEffect(() => {
    if (!showModal) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') setShowModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [showModal]);

  const notify = (msg) => {
    if (typeof onToast === 'function') onToast(msg);
    else toast(msg);
  };

  const triggerAdd = (qtyCount, targetEl) => {
    if (!inStock) return;
    if (typeof onAdd === 'function') {
      for (let i = 0; i < qtyCount; i += 1) {
        onAdd(product, targetEl);
      }
    } else {
      addToCart(product, qtyCount);
      notify(
        isEn
          ? `Added ${product.name} to cart`
          : `Đã thêm ${product.name} vào giỏ hàng`
      );
    }
  };

  return (
    <>
      <article
        className="vc-product-card"
        tabIndex={0}
        role="button"
        aria-label={
          isEn ? `View details for ${product.name}` : `Xem chi tiết ${product.name}`
        }
        onClick={() => setShowModal(true)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setShowModal(true);
          }
        }}
        style={{ cursor: 'pointer' }}
      >
        <div className="vc-product-stage">
          <img
            src={thumbSrc}
            alt={product.name}
            width="240"
            height="180"
            loading="lazy"
            decoding="async"
            onError={() => {
              if (!imgError) setFailedKey(imgIdentity);
            }}
          />

          {product.badge ? (
            <span
              className={`vc-badge ${
                product.badge === 'sale' ? 'vc-badge-amber' : 'vc-badge-blue'
              }`}
              style={{ position: 'absolute', top: '12px', left: '12px' }}
            >
              {product.badge === 'sale'
                ? isEn
                  ? 'Sale'
                  : 'Ưu đãi'
                : isEn
                ? 'Popular'
                : 'Bán chạy'}
            </span>
          ) : null}
        </div>

        <div className="vc-product-body">
          <div className="vc-product-meta">
            <span>{product.brand || 'WRECore'}</span>
            <span
              style={{
                color: inStock ? 'var(--status-emerald-text)' : 'var(--status-rose-text)',
              }}
            >
              {inStock
                ? isEn
                  ? `Stock ${product.stock ?? 20}`
                  : `Sẵn ${product.stock ?? 20}`
                : isEn
                ? 'Out of stock'
                : 'Hết hàng'}
            </span>
          </div>

          <h3 className="vc-product-title">{product.name}</h3>

          {product.specs ? <p className="vc-product-specs">{product.specs}</p> : null}

          <div className="vc-product-footer">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span className="vc-price-current">{vnd(product.price)}</span>
              {product.oldPrice ? (
                <span className="vc-price-old">{vnd(product.oldPrice)}</span>
              ) : null}
            </div>

            <button
              type="button"
              disabled={!inStock}
              className="vc-btn vc-btn-primary vc-btn-sm"
              aria-label={
                isEn ? `Add ${product.name} to cart` : `Thêm ${product.name} vào giỏ`
              }
              onClick={(e) => {
                e.stopPropagation();
                triggerAdd(1, e.currentTarget);
              }}
              style={{ borderRadius: '10px', padding: '8px 12px' }}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
              <span>{isEn ? 'Add' : 'Thêm'}</span>
            </button>
          </div>
        </div>
      </article>

      {showModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 260,
              background: 'var(--backdrop-bg)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: isMobile ? '12px' : '24px',
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '760px',
                maxHeight: '88dvh',
                overflowY: 'auto',
                background: 'var(--bg-surface)',
                borderRadius: '16px',
                boxShadow: 'var(--shadow-lg)',
                border: '1px solid var(--border)',
                position: 'relative',
                padding: isMobile ? '20px 18px' : '28px',
              }}
            >
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label={isEn ? 'Close product details' : 'Đóng chi tiết sản phẩm'}
                className="vc-btn vc-btn-ghost vc-btn-sm"
                style={{
                  position: 'absolute',
                  top: '14px',
                  right: '14px',
                  width: '36px',
                  height: '36px',
                  padding: 0,
                  borderRadius: '50%',
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : '0.95fr 1.15fr',
                  gap: '24px',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    background: 'var(--bg-muted)',
                    borderRadius: '14px',
                    padding: '24px',
                    minHeight: isMobile ? '200px' : '260px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={modalSrc}
                    alt={product.name}
                    width="320"
                    height="240"
                    onError={() => {
                      if (!imgError) setFailedKey(imgIdentity);
                    }}
                    style={{ maxHeight: '240px', objectFit: 'contain' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingRight: '28px' }}>
                    <span className="vc-badge vc-badge-blue">{product.brand || 'WRECore'}</span>
                    <span className={`vc-badge ${inStock ? 'vc-badge-emerald' : 'vc-badge-rose'}`}>
                      {inStock
                        ? isEn
                          ? `In stock (${product.stock ?? 20})`
                          : `Sẵn kho (${product.stock ?? 20})`
                        : isEn
                        ? 'Out of stock'
                        : 'Tạm hết hàng'}
                    </span>
                  </div>

                  <h2 className="vc-h2" style={{ fontSize: '1.35rem' }}>
                    {product.name}
                  </h2>

                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                    <span className="vc-mono" style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--accent)' }}>
                      {vnd(product.price)}
                    </span>
                    {product.oldPrice ? (
                      <span className="vc-price-old" style={{ fontSize: '0.92rem' }}>
                        {vnd(product.oldPrice)}
                      </span>
                    ) : null}
                  </div>

                  <div className="vc-card-muted">
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '4px' }}>
                      {isEn ? 'TECHNICAL SPECIFICATIONS' : 'THÔNG SỐ KỸ THUẬT'}
                    </div>
                    <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                      {product.specs ||
                        (isEn
                          ? 'Lab-verified electronic component by WRECore.'
                          : 'Linh kiện kiểm định chất lượng tại phòng Lab WRECore.')}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '10px',
                        background: 'var(--bg-surface)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        style={{ border: 'none', background: 'transparent', width: '34px', height: '38px', fontWeight: 700 }}
                      >
                        −
                      </button>
                      <span className="vc-mono" style={{ width: '34px', textAlign: 'center', fontWeight: 700 }}>
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => q + 1)}
                        style={{ border: 'none', background: 'transparent', width: '34px', height: '38px', fontWeight: 700 }}
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={!inStock}
                      className="vc-btn vc-btn-primary"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        triggerAdd(qty, e.currentTarget);
                        setShowModal(false);
                      }}
                    >
                      {isEn ? 'Add to Cart' : 'Thêm vào giỏ hàng'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      disabled={!inStock}
                      className="vc-btn vc-btn-secondary vc-btn-sm"
                      style={{ flex: 1 }}
                      onClick={(e) => {
                        triggerAdd(qty, e.currentTarget);
                        setShowModal(false);
                        navigate('/checkout');
                      }}
                    >
                      {isEn ? 'Buy Now & Checkout' : 'Mua ngay & Thanh toán'}
                    </button>

                    <button
                      type="button"
                      className="vc-btn vc-btn-soft vc-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => {
                        setShowModal(false);
                        navigate(`/blog?q=${encodeURIComponent(product.name)}`);
                      }}
                    >
                      {isEn ? 'Technical Guides' : 'Tài liệu kỹ thuật'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
