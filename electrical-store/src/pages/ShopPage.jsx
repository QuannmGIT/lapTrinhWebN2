import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import ProductCard from '../components/ProductCard.jsx';
import CartDrawer from '../components/CartDrawer.jsx';
import { useApi } from '../lib/useApi.js';
import { useToast } from '../lib/toast.jsx';
import { useCart } from '../lib/cart.js';
import { vnd } from '../lib/format.js';
import { useTranslation } from '../lib/i18n.jsx';
import { rankProductsByQuery } from '../lib/fuzzySearch.js';
import { buildStorefrontAnalytics } from '../lib/analyticsData.js';

const SORTS = ['popular', 'price-asc', 'price-desc', 'in-stock'];
const PAGE_SIZE = 12;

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

function buildShopSearchParams({ category, q, sort, page }) {
  const sp = new URLSearchParams();
  if (category && category !== 'all') sp.set('category', category);
  if (q && q.trim()) sp.set('q', q.trim());
  if (sort && sort !== 'popular') sp.set('sort', sort);
  if (page && page > 1) sp.set('page', String(page));
  return sp;
}

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cart = useCart();
  const toast = useToast();
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const category = searchParams.get('category') || 'all';
  const urlQuery = searchParams.get('q') || '';
  const rawSort = searchParams.get('sort') || 'popular';
  const sort = SORTS.includes(rawSort) ? rawSort : 'popular';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  const [cartOpen, setCartOpen] = useState(() => searchParams.get('cart') === 'open');

  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    setQueryInput(urlQuery);
  }

  const productsReq = useApi('/api/products', { limit: 48 });
  const catsReq = useApi('/api/categories');

  useEffect(() => {
    document.title = isEn
      ? 'Component Catalog — WRECore Electronics'
      : 'Cửa hàng Linh kiện — WRECore Electronics';
  }, [isEn]);

  const rawProducts = productsReq.data?.items ?? [];
  const rawCategories = catsReq.data ?? [];
  const analytics = buildStorefrontAnalytics(rawProducts, rawCategories, lang);

  const allProducts = rawProducts.length > 0 ? rawProducts : analytics.fallbackProducts;
  const categoryList = rawCategories.length > 0 ? rawCategories : analytics.fallbackCategories;

  const getCategoryLabel = (cat) =>
    CATEGORY_LABELS[isEn ? 'en' : 'vi'][cat.key] || cat.name;

  const updateUrl = (nextState, opts = {}) => {
    setSearchParams(buildShopSearchParams(nextState), opts);
  };

  // 1. Filter by category
  const categoryFiltered =
    category === 'all'
      ? allProducts
      : allProducts.filter((p) => (p.category || p.categoryKey) === category);

  // 2. Fuzzy search ranking
  const trimmedQ = queryInput.trim();
  const queryFiltered = trimmedQ
    ? rankProductsByQuery(categoryFiltered, trimmedQ)
    : [...categoryFiltered];

  // 3. Apply sort (popular / price-asc / price-desc / in-stock)
  let processed = queryFiltered;
  if (sort === 'price-asc') {
    processed = [...queryFiltered].sort((a, b) => (a.price || 0) - (b.price || 0));
  } else if (sort === 'price-desc') {
    processed = [...queryFiltered].sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (sort === 'in-stock') {
    processed = queryFiltered
      .filter((p) => (p.stock ?? 20) > 0)
      .sort((a, b) => (b.stock ?? 20) - (a.stock ?? 20));
  } else if (!trimmedQ) {
    processed = [...queryFiltered].sort(
      (a, b) =>
        (b.badge === 'hot' ? 1 : 0) - (a.badge === 'hot' ? 1 : 0) ||
        (b.soldCount ?? 0) - (a.soldCount ?? 0)
    );
  }

  // 4. Pagination
  const total = processed.length;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const pageItems = processed.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // Scoped catalog counts per category pill
  const searchScopedAll = trimmedQ
    ? rankProductsByQuery(allProducts, trimmedQ)
    : allProducts;

  const cartCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.qty || 0),
    0
  );

  const goPage = (nextPage) => {
    if (nextPage < 1 || nextPage > pages || nextPage === safePage) return;
    updateUrl({ category, q: queryInput, sort, page: nextPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetAllFilters = () => {
    setQueryInput('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="vc-page">
      <Navbar onOpenCart={() => setCartOpen(true)} />

      <main className="vc-main">
        {/* CLEAN SHOP HEADER */}
        <section
          className="vc-section-sm"
          style={{
            borderBottom: '1px solid var(--border)',
            background: 'var(--bg-surface)',
          }}
        >
          <div className="vc-container">
            <div className="vc-section-header" style={{ marginBottom: 0 }}>
              <div className="vc-section-title-group">
                <h1 className="vc-h1" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}>
                  {isEn
                    ? 'WRECore Electronic Component Catalog'
                    : 'Kho Linh kiện Điện tử WRECore'}
                </h1>
                <p className="vc-section-subtitle">
                  {isEn
                    ? 'Fuzzy-search by MCU part number, filter across core hardware groups, and check out instantly via 24/7 VietQR.'
                    : 'Tìm kiếm gần đúng theo mã vi điều khiển, lọc theo phân nhóm phần cứng tại WRECore và thanh toán nhanh qua VietQR 24/7.'}
                </p>
              </div>

              {cartCount > 0 ? (
                <Link to="/checkout" className="vc-btn vc-btn-primary">
                  <span>
                    {isEn
                      ? `Checkout now (${cartCount} pcs · ${vnd(cartSubtotal)})`
                      : `Thanh toán ngay (${cartCount} sp · ${vnd(cartSubtotal)})`}
                  </span>
                  <svg
                    width="15"
                    height="15"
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
            </div>
          </div>
        </section>

        {/* FILTER TOOLBAR & PRODUCT GRID */}
        <section className="vc-section-sm">
          <div className="vc-container">
            {/* Search + Category Pills + Sort Bar */}
            <div
              className="vc-card"
              style={{
                padding: '16px 18px',
                marginBottom: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  flexWrap: 'wrap',
                }}
              >
                {/* Fuzzy Search Input */}
                <div
                  style={{
                    position: 'relative',
                    flex: '1 1 280px',
                    maxWidth: '480px',
                  }}
                >
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="var(--slate-500)"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '13px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      pointerEvents: 'none',
                    }}
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.35-4.35" />
                  </svg>

                  <input
                    type="search"
                    className="vc-input"
                    value={queryInput}
                    placeholder={
                      isEn
                        ? 'Search boards, chips, sensors (ESP32, Arduino, OLED, BMS, RD6006)...'
                        : 'Tìm theo tên mạch, chip (ESP32, Arduino, OLED, BMS, RD6006)...'
                    }
                    aria-label={
                      isEn ? 'Fuzzy search components' : 'Tìm kiếm gần đúng linh kiện'
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      setQueryInput(val);
                      updateUrl(
                        { category, q: val, sort, page: 1 },
                        { replace: true }
                      );
                    }}
                    style={{
                      paddingLeft: '38px',
                      paddingRight: queryInput ? '36px' : '14px',
                    }}
                  />

                  {queryInput ? (
                    <button
                      type="button"
                      aria-label={isEn ? 'Clear search' : 'Xóa từ khóa'}
                      onClick={() => {
                        setQueryInput('');
                        updateUrl({ category, q: '', sort, page: 1 }, { replace: true });
                      }}
                      style={{
                        position: 'absolute',
                        right: '8px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-muted)',
                        padding: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M18 6L6 18M6 6l12 12" />
                      </svg>
                    </button>
                  ) : null}
                </div>

                {/* Sort Control */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <label
                    htmlFor="vc-shop-sort"
                    style={{
                      fontSize: '0.83rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isEn ? 'Sort by:' : 'Sắp xếp:'}
                  </label>
                  <select
                    id="vc-shop-sort"
                    className="vc-select"
                    value={sort}
                    onChange={(e) =>
                      updateUrl({
                        category,
                        q: queryInput,
                        sort: e.target.value,
                        page: 1,
                      })
                    }
                    style={{ width: 'auto', minWidth: '185px', padding: '8px 12px' }}
                  >
                    <option value="popular">{isEn ? 'Most Popular' : 'Phổ biến nhất'}</option>
                    <option value="price-asc">{isEn ? 'Price: Low to High' : 'Giá tăng dần'}</option>
                    <option value="price-desc">{isEn ? 'Price: High to Low' : 'Giá giảm dần'}</option>
                    <option value="in-stock">{isEn ? 'In Stock First' : 'Còn hàng sẵn kho'}</option>
                  </select>

                  {(category !== 'all' || trimmedQ || sort !== 'popular') && (
                    <button
                      type="button"
                      className="vc-btn vc-btn-ghost vc-btn-sm"
                      onClick={resetAllFilters}
                    >
                      {isEn ? 'Reset' : 'Đặt lại'}
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Pills */}
              <div
                className="vc-pills"
                role="tablist"
                aria-label={isEn ? 'Product categories' : 'Danh mục sản phẩm'}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={category === 'all'}
                  className={`vc-pill${category === 'all' ? ' active' : ''}`}
                  onClick={() =>
                    updateUrl({ category: 'all', q: queryInput, sort, page: 1 })
                  }
                >
                  <span>{isEn ? 'All' : 'Tất cả'}</span>
                  <span className="vc-mono" style={{ fontSize: '0.74rem', opacity: 0.8 }}>
                    {searchScopedAll.length}
                  </span>
                </button>

                {categoryList.map((cat) => {
                  const isActive = category === cat.key;
                  const countInCat = searchScopedAll.filter(
                    (p) => (p.category || p.categoryKey) === cat.key
                  ).length;

                  return (
                    <button
                      key={cat.key}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`vc-pill${isActive ? ' active' : ''}`}
                      onClick={() =>
                        updateUrl({ category: cat.key, q: queryInput, sort, page: 1 })
                      }
                    >
                      <span>{getCategoryLabel(cat)}</span>
                      <span className="vc-mono" style={{ fontSize: '0.74rem', opacity: 0.8 }}>
                        {countInCat}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Grid */}
            {pageItems.length > 0 ? (
              <div className="vc-product-grid">
                {pageItems.map((product) => (
                  <ProductCard
                    key={product.slug || product.id}
                    product={product}
                    onToast={toast}
                  />
                ))}
              </div>
            ) : productsReq.loading ? (
              <div
                className="vc-card-flat"
                style={{
                  textAlign: 'center',
                  padding: '56px 20px',
                  color: 'var(--text-secondary)',
                  fontWeight: 500,
                }}
              >
                {isEn ? 'Loading component catalog...' : 'Đang tải danh mục linh kiện...'}
              </div>
            ) : (
              <div
                className="vc-card-flat"
                style={{
                  textAlign: 'center',
                  padding: '52px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <h2 className="vc-h3">
                  {isEn ? 'No matching components found' : 'Không tìm thấy linh kiện phù hợp'}
                </h2>
                <p className="vc-text-sub" style={{ margin: 0, maxWidth: '48ch', fontSize: '0.9rem' }}>
                  {isEn
                    ? `No parts matched "${trimmedQ}" within the selected category. Reset filters to browse the full catalog.`
                    : `Không có mã linh kiện nào khớp với từ khóa "${trimmedQ}" trong phân nhóm đang chọn. Bạn có thể đặt lại bộ lọc để xem toàn bộ kho hàng.`}
                </p>
                <button
                  type="button"
                  className="vc-btn vc-btn-primary vc-btn-sm"
                  onClick={resetAllFilters}
                >
                  {isEn ? 'Show full catalog' : 'Xem toàn bộ danh mục'}
                </button>
              </div>
            )}

            {/* Pagination */}
            {pages > 1 ? (
              <nav
                aria-label={isEn ? 'Catalog pagination' : 'Phân trang danh sách sản phẩm'}
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '32px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="vc-btn vc-btn-secondary vc-btn-sm"
                  disabled={safePage <= 1}
                  onClick={() => goPage(safePage - 1)}
                >
                  {isEn ? '← Prev' : '← Trước'}
                </button>

                {Array.from({ length: pages }, (_, idx) => idx + 1).map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-current={n === safePage ? 'page' : undefined}
                    className={`vc-btn vc-btn-sm ${
                      n === safePage ? 'vc-btn-primary' : 'vc-btn-secondary'
                    } vc-mono`}
                    onClick={() => goPage(n)}
                    style={{ minWidth: '38px' }}
                  >
                    {n}
                  </button>
                ))}

                <button
                  type="button"
                  className="vc-btn vc-btn-secondary vc-btn-sm"
                  disabled={safePage >= pages}
                  onClick={() => goPage(safePage + 1)}
                >
                  {isEn ? 'Next →' : 'Tiếp →'}
                </button>
              </nav>
            ) : null}
          </div>
        </section>
      </main>

      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </div>
  );
}
