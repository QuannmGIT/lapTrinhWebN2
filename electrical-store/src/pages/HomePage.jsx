import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import ProductCard from '../components/ProductCard.jsx';
import { useApi } from '../lib/useApi.js';
import { useToast } from '../lib/toast.jsx';
import { useCart, addToCart } from '../lib/cart.js';
import { vnd } from '../lib/format.js';
import { useTranslation } from '../lib/i18n.jsx';
import { rankProductsByQuery, scoreProductMatch } from '../lib/fuzzySearch.js';
import { withImageWidth } from '../lib/imageOptimize.js';
import { buildStorefrontAnalytics } from '../lib/analyticsData.js';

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

const QUICK_SEARCH_TAGS = [
  'ESP32-S3',
  'LoRa SX1276',
  'Arduino Nano',
  'OLED SH1106',
  'RD6006',
  'Logic Analyzer',
];

const CATEGORY_LABELS = {
  vi: {
    iot: 'IoT & Không dây',
    robotics: 'Robotics & Điều khiển',
    displays: 'Màn hình hiển thị',
    tools: 'Nguồn & Trạm hàn',
  },
  en: {
    iot: 'IoT & Wireless',
    robotics: 'Robotics & Motion',
    displays: 'Displays',
    tools: 'Power & Tools',
  },
};

function resolveThumbSrc(product) {
  const slug = product?.slug || product?.id || '';
  const fallback = PRODUCT_FALLBACK_MAP[slug] || '/assets/products/Microcontrollers.png';
  return withImageWidth(product?.img || fallback, 120);
}

export default function HomePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const cart = useCart();
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchWrapRef = useRef(null);

  const catsReq = useApi('/api/categories');
  const productsReq = useApi('/api/products', { limit: 48 });

  useEffect(() => {
    document.title = isEn
      ? 'WRECore Electronics — Electronic Components & Lab Instruments'
      : 'WRECore Electronics — Linh kiện điện tử & Thiết bị phòng Lab';
  }, [isEn]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const rawProducts = productsReq.data?.items ?? [];
  const rawCategories = catsReq.data ?? [];
  const analytics = buildStorefrontAnalytics(rawProducts, rawCategories, lang);

  const catalogProducts =
    rawProducts.length > 0 ? rawProducts : analytics.fallbackProducts;
  const categoryList =
    rawCategories.length > 0 ? rawCategories : analytics.fallbackCategories;

  const trimmedSearch = search.trim();

  const categoryFiltered =
    activeCategory === 'all'
      ? catalogProducts
      : catalogProducts.filter(
          (p) => (p.category || p.categoryKey) === activeCategory
        );

  const displayedProducts = trimmedSearch
    ? rankProductsByQuery(categoryFiltered, trimmedSearch).slice(0, 16)
    : categoryFiltered.slice(0, 12);

  const quickMatches = trimmedSearch
    ? rankProductsByQuery(catalogProducts, trimmedSearch)
        .slice(0, 6)
        .map((item, idx) => ({
          item,
          isBest: idx === 0 || scoreProductMatch(item, trimmedSearch) >= 650,
        }))
    : [];

  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.qty || 0),
    0
  );

  const getCategoryLabel = (cat) =>
    CATEGORY_LABELS[isEn ? 'en' : 'vi'][cat.key] || cat.name;

  const goToShopSearch = (qValue) => {
    const clean = String(qValue || '').trim();
    setSearchOpen(false);
    navigate(clean ? `/shop?q=${encodeURIComponent(clean)}` : '/shop');
  };

  const handleQuickAdd = (product) => {
    addToCart(product, 1);
    toast(
      isEn
        ? `Added ${product.name} to cart`
        : `Đã thêm ${product.name} vào giỏ hàng`
    );
  };

  return (
    <div className="vc-page">
      <Navbar />

      <main className="vc-main">
        {/* FIRST SCREEN: CORE SEARCH, CATEGORY QUICK FILTERS & PRIMARY ACTIONS */}
        <section
          style={{
            padding: 'clamp(28px, 4.5vw, 56px) 0 clamp(20px, 3vw, 32px)',
            borderBottom: '1px solid var(--border)',
            background:
              'radial-gradient(900px 360px at 50% -10%, rgba(37, 99, 235, 0.07), transparent 70%), var(--bg-canvas)',
          }}
        >
          <div className="vc-container">
            <div
              style={{
                maxWidth: '820px',
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
              }}
            >
              <h1 className="vc-h1">
                {isEn
                  ? 'WRECore — Precision Electronic Components & Lab Instruments'
                  : 'WRECore — Linh kiện điện tử & thiết bị đo kiểm chuẩn xác'}
              </h1>

              <p className="vc-lead">
                {isEn
                  ? 'Instantly look up ESP32 and STM32 microcontrollers, wireless modules, motion actuators, and bench instruments at WRECore. 100% lab-tested before dispatch with 24/7 automated VietQR checkout.'
                  : 'Tra cứu tức thì vi điều khiển ESP32, STM32, module không dây, động cơ điều khiển và thiết bị phòng Lab chính hãng tại WRECore. Kiểm định chất lượng 100% trước đóng gói, thanh toán VietQR tự động 24/7.'}
              </p>

              {/* Prominent Live Fuzzy Search Box */}
              <div
                ref={searchWrapRef}
                style={{
                  position: 'relative',
                  marginTop: '6px',
                  maxWidth: '720px',
                }}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    goToShopSearch(search);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'var(--bg-surface)',
                    padding: '6px 6px 6px 14px',
                    borderRadius: '14px',
                    boxShadow: 'var(--shadow-md), 0 0 0 1px var(--border-strong)',
                  }}
                >
                  <svg
                    width="19"
                    height="19"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--slate-500)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{ flexShrink: 0 }}
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>

                  <input
                    type="search"
                    value={search}
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setSearchOpen(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') setSearchOpen(false);
                    }}
                    placeholder={
                      isEn
                        ? 'Search by part name, MCU chip, or bus protocol (e.g. ESP32-S3, LoRa, I2C, RD6006)...'
                        : 'Tìm linh kiện theo tên, mã chip hoặc giao thức (vd: ESP32-S3, LoRa, I2C, RD6006)...'
                    }
                    aria-label={
                      isEn ? 'Search electronic components' : 'Tìm kiếm linh kiện điện tử'
                    }
                    style={{
                      flex: 1,
                      minWidth: 0,
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      fontSize: '0.95rem',
                      color: 'var(--text-primary)',
                      padding: '8px 4px',
                    }}
                  />

                  {search ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch('');
                        setSearchOpen(false);
                      }}
                      aria-label={isEn ? 'Clear search query' : 'Xóa từ khóa tìm kiếm'}
                      className="vc-btn vc-btn-ghost vc-btn-sm"
                      style={{ padding: '6px 8px', borderRadius: '8px' }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  ) : null}

                  <button
                    type="submit"
                    className="vc-btn vc-btn-primary"
                    style={{ borderRadius: '10px', padding: '10px 18px' }}
                  >
                    <span>{isEn ? 'Search' : 'Tìm linh kiện'}</span>
                  </button>
                </form>

                {/* Instant Fuzzy Search Dropdown */}
                {searchOpen && trimmedSearch ? (
                  <div
                    role="listbox"
                    aria-label={isEn ? 'Matching components' : 'Gợi ý linh kiện khớp từ khóa'}
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 8px)',
                      left: 0,
                      right: 0,
                      zIndex: 90,
                      background: 'var(--bg-surface)',
                      borderRadius: '14px',
                      boxShadow: 'var(--shadow-lg), 0 0 0 1px var(--border-strong)',
                      overflow: 'hidden',
                    }}
                  >
                    {quickMatches.length > 0 ? (
                      <>
                        <div style={{ maxHeight: '340px', overflowY: 'auto' }}>
                          {quickMatches.map(({ item, isBest }) => {
                            const slug = item.slug || item.id;
                            const inStock = (item.stock ?? 20) > 0;
                            return (
                              <div
                                key={slug}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: '12px',
                                  padding: '10px 14px',
                                  borderBottom: '1px solid var(--border-subtle)',
                                  background: 'var(--bg-surface)',
                                }}
                              >
                                <button
                                  type="button"
                                  onClick={() => goToShopSearch(item.name)}
                                  style={{
                                    flex: 1,
                                    minWidth: 0,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    border: 'none',
                                    background: 'transparent',
                                    padding: 0,
                                    textAlign: 'left',
                                  }}
                                >
                                  <div
                                    style={{
                                      width: '44px',
                                      height: '44px',
                                      borderRadius: '10px',
                                      background: 'var(--bg-muted)',
                                      padding: '5px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      flexShrink: 0,
                                    }}
                                  >
                                    <img
                                      src={resolveThumbSrc(item)}
                                      alt=""
                                      width="34"
                                      height="34"
                                      loading="lazy"
                                      onError={(e) => {
                                        e.currentTarget.src =
                                          PRODUCT_FALLBACK_MAP[slug] ||
                                          '/assets/products/Microcontrollers.png';
                                      }}
                                      style={{ maxHeight: '100%', objectFit: 'contain' }}
                                    />
                                  </div>

                                  <div style={{ minWidth: 0, flex: 1 }}>
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        flexWrap: 'wrap',
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontWeight: 700,
                                          fontSize: '0.9rem',
                                          color: 'var(--text-primary)',
                                          overflow: 'hidden',
                                          textOverflow: 'ellipsis',
                                          whiteSpace: 'nowrap',
                                        }}
                                      >
                                        {item.name}
                                      </span>
                                      <span
                                        className={`vc-badge ${
                                          isBest ? 'vc-badge-blue' : 'vc-badge-slate'
                                        }`}
                                        style={{ padding: '1px 7px', fontSize: '0.7rem' }}
                                      >
                                        {isBest
                                          ? isEn
                                            ? 'Best match'
                                            : 'Khớp chính xác'
                                          : isEn
                                          ? 'Approx. match'
                                          : 'Gần đúng'}
                                      </span>
                                    </div>
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        fontSize: '0.8rem',
                                        marginTop: '2px',
                                      }}
                                    >
                                      <span
                                        className="vc-mono"
                                        style={{ fontWeight: 700, color: 'var(--accent)' }}
                                      >
                                        {vnd(item.price)}
                                      </span>
                                      <span style={{ color: 'var(--text-muted)' }}>
                                        {item.brand || 'WRECore'} ·{' '}
                                        {inStock
                                          ? isEn
                                            ? `${item.stock ?? 20} in stock`
                                            : `Sẵn ${item.stock ?? 20}`
                                          : isEn
                                          ? 'Out of stock'
                                          : 'Tạm hết'}
                                      </span>
                                    </div>
                                  </div>
                                </button>

                                <button
                                  type="button"
                                  disabled={!inStock}
                                  className="vc-btn vc-btn-soft vc-btn-sm"
                                  onClick={() => handleQuickAdd(item)}
                                  aria-label={
                                    isEn
                                      ? `Quick add ${item.name} to cart`
                                      : `Thêm nhanh ${item.name} vào giỏ`
                                  }
                                  style={{ flexShrink: 0 }}
                                >
                                  {isEn ? '+ Add' : '+ Thêm'}
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => goToShopSearch(trimmedSearch)}
                          style={{
                            width: '100%',
                            padding: '11px 16px',
                            border: 'none',
                            background: 'var(--bg-muted)',
                            color: 'var(--status-blue-text)',
                            fontWeight: 600,
                            fontSize: '0.84rem',
                            textAlign: 'center',
                          }}
                        >
                          {isEn
                            ? `View all results for "${trimmedSearch}" in Shop →`
                            : `Xem toàn bộ kết quả cho "${trimmedSearch}" tại Cửa hàng →`}
                        </button>
                      </>
                    ) : (
                      <div
                        style={{
                          padding: '20px 16px',
                          textAlign: 'center',
                          fontSize: '0.86rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {isEn
                          ? `No components matched "${trimmedSearch}". Try part codes like ESP32, STM32, OLED, or RD6006.`
                          : `Không tìm thấy mã linh kiện khớp "${trimmedSearch}". Hãy thử mã chip như ESP32, STM32, OLED hoặc RD6006.`}
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Quick Hardware Search Chips */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    flexWrap: 'wrap',
                    marginTop: '10px',
                  }}
                >
                  <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {isEn ? 'Quick tags:' : 'Tra nhanh:'}
                  </span>
                  {QUICK_SEARCH_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSearch(tag);
                        setSearchOpen(false);
                      }}
                      style={{
                        border: '1px solid var(--border)',
                        background:
                          search === tag ? 'var(--accent-soft)' : 'var(--bg-surface)',
                        color:
                          search === tag ? 'var(--status-blue-text)' : 'var(--text-secondary)',
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontSize: '0.76rem',
                        fontWeight: 600,
                      }}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary Storefront CTAs */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  flexWrap: 'wrap',
                  marginTop: '4px',
                }}
              >
                <Link to="/shop" className="vc-btn vc-btn-primary vc-btn-lg">
                  <span>{isEn ? 'Explore Full Catalog' : 'Khám phá kho linh kiện'}</span>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 5l7 7-7 7" />
                  </svg>
                </Link>

                <Link
                  to={cartCount > 0 ? '/checkout' : '/shop'}
                  className="vc-btn vc-btn-secondary vc-btn-lg"
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="2" y="5" width="20" height="14" rx="2" />
                    <line x1="2" y1="10" x2="22" y2="10" />
                  </svg>
                  <span>
                    {cartCount > 0
                      ? isEn
                        ? `Fast Checkout (${cartCount} pcs · ${vnd(cartSubtotal)})`
                        : `Thanh toán nhanh (${cartCount} sp · ${vnd(cartSubtotal)})`
                      : isEn
                      ? '24/7 VietQR Checkout'
                      : 'Thanh toán VietQR 24/7'}
                  </span>
                </Link>

                <Link to="/blog" className="vc-btn vc-btn-ghost">
                  <span>{isEn ? 'Technical Knowledge' : 'Thư viện kiến thức'}</span>
                </Link>
              </div>
            </div>

            {/* Category Quick-Filter Pills */}
            <div
              style={{
                marginTop: 'clamp(22px, 3vw, 32px)',
                paddingTop: '18px',
                borderTop: '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '14px',
                flexWrap: 'wrap',
              }}
            >
              <div
                className="vc-pills"
                role="tablist"
                aria-label={isEn ? 'Quick category filter' : 'Lọc nhanh danh mục linh kiện'}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === 'all'}
                  className={`vc-pill${activeCategory === 'all' ? ' active' : ''}`}
                  onClick={() => setActiveCategory('all')}
                >
                  <span>{isEn ? 'All Components' : 'Tất cả linh kiện'}</span>
                  <span
                    className="vc-mono"
                    style={{
                      fontSize: '0.74rem',
                      opacity: activeCategory === 'all' ? 0.92 : 0.72,
                    }}
                  >
                    {catalogProducts.length}
                  </span>
                </button>

                {categoryList.map((cat) => {
                  const isActive = activeCategory === cat.key;
                  const count =
                    catalogProducts.filter(
                      (p) => (p.category || p.categoryKey) === cat.key
                    ).length ||
                    cat.productCount ||
                    0;

                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`vc-pill${isActive ? ' active' : ''}`}
                      onClick={() => setActiveCategory(cat.key)}
                    >
                      <span>{getCategoryLabel(cat)}</span>
                      <span
                        className="vc-mono"
                        style={{
                          fontSize: '0.74rem',
                          opacity: isActive ? 0.92 : 0.72,
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {(activeCategory !== 'all' || trimmedSearch) && (
                <button
                  type="button"
                  className="vc-btn vc-btn-ghost vc-btn-sm"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearch('');
                  }}
                >
                  {isEn ? 'Reset filters' : 'Đặt lại bộ lọc'}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* FEATURED CORE ELECTRONICS CATALOG */}
        <section id="catalog-section" className="vc-section">
          <div className="vc-container">
            <div className="vc-section-header">
              <div className="vc-section-title-group">
                <h2 className="vc-h2">
                  {isEn ? 'Featured Core Components' : 'Danh mục linh kiện trọng tâm'}
                </h2>
                <p className="vc-section-subtitle">
                  {isEn
                    ? 'Select microcontrollers, wireless sensors, displays, and lab power modules ready for immediate dispatch.'
                    : 'Chọn nhanh module vi điều khiển, cảm biến, màn hình và thiết bị nguồn chuẩn phòng Lab.'}
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                {cartCount > 0 ? (
                  <Link to="/checkout" className="vc-btn vc-btn-primary vc-btn-sm">
                    <span>
                      {isEn ? `Checkout (${cartCount})` : `Tạo hóa đơn (${cartCount} sp)`}
                    </span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M5 12h14M13 5l7 7-7 7" />
                    </svg>
                  </Link>
                ) : null}

                <Link
                  to={
                    activeCategory !== 'all'
                      ? `/shop?category=${encodeURIComponent(activeCategory)}`
                      : '/shop'
                  }
                  className="vc-btn vc-btn-secondary vc-btn-sm"
                >
                  <span>{isEn ? 'View All Products' : 'Xem toàn bộ cửa hàng'}</span>
                </Link>
              </div>
            </div>

            {displayedProducts.length > 0 ? (
              <div className="vc-product-grid">
                {displayedProducts.map((product) => (
                  <ProductCard
                    key={product.slug || product.id}
                    product={product}
                    onToast={toast}
                  />
                ))}
              </div>
            ) : (
              <div
                className="vc-card-flat"
                style={{
                  textAlign: 'center',
                  padding: '44px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <h3 className="vc-h3">
                  {isEn
                    ? 'No components match the current filter'
                    : 'Không có linh kiện khớp bộ lọc hiện tại'}
                </h3>
                <p className="vc-text-sub" style={{ margin: 0, maxWidth: '46ch', fontSize: '0.9rem' }}>
                  {isEn
                    ? 'Switch back to all categories or try a shorter hardware part keyword.'
                    : 'Thử chuyển sang tất cả danh mục hoặc tìm kiếm với mã phần cứng ngắn gọn hơn.'}
                </p>
                <button
                  type="button"
                  className="vc-btn vc-btn-primary vc-btn-sm"
                  onClick={() => {
                    setActiveCategory('all');
                    setSearch('');
                  }}
                >
                  {isEn ? 'Show all components' : 'Hiển thị toàn bộ linh kiện'}
                </button>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
