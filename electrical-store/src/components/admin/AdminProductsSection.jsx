import { useEffect, useMemo, useState } from 'react';
import KpiStatCard from '../charts/KpiStatCard.jsx';
import TrendLineChart from '../charts/TrendLineChart.jsx';
import CategoryBarChart from '../charts/CategoryBarChart.jsx';
import StructureDonutChart from '../charts/StructureDonutChart.jsx';
import {
  IconBox,
  IconCheck,
  IconClose,
  IconEdit,
  IconEye,
  IconEyeOff,
  IconPlus,
  IconRefresh,
  IconSearch,
  IconTrash,
  IconTrendUp,
  IconUpload,
  IconWallet,
} from './AdminIcons.jsx';
import { buildStorefrontAnalytics, CHART_PALETTE } from '../../lib/analyticsData.js';
import { compressImageFile } from '../../lib/imageOptimize.js';
import { vnd } from '../../lib/format.js';

const CATEGORY_OPTIONS = [
  { key: 'iot', label: 'IoT & Wireless', badge: 'vc-badge-blue', color: CHART_PALETTE.primary },
  { key: 'robotics', label: 'Robotics', badge: 'vc-badge-emerald', color: CHART_PALETTE.emerald },
  { key: 'displays', label: 'Displays', badge: 'vc-badge-indigo', color: CHART_PALETTE.sky },
  { key: 'tools', label: 'Tools', badge: 'vc-badge-amber', color: CHART_PALETTE.amber },
];

const ECOSYSTEM_KPI_ICONS = [
  <IconBox key="sku" size={17} />,
  <IconTrendUp key="stock" size={17} />,
  <IconWallet key="price" size={17} />,
  <IconCheck key="ready" size={17} />,
];

const EMPTY_FORM = {
  name: '',
  categoryKey: 'iot',
  brand: 'WRECore',
  costPrice: '',
  price: '',
  oldPrice: '',
  stock: '20',
  specs: '',
  badge: '',
  img: '',
};

export default function AdminProductsSection({
  products = [],
  categories = [],
  lang = 'vi',
  onCreateProduct,
  onUpdateProduct,
  onToggleHideProduct,
  onDeleteProduct,
  onResetSeed,
  onNotify,
}) {
  const isEn = lang === 'en';
  const [ecoRange, setEcoRange] = useState('30d');
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadMeta, setUploadMeta] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!modalMode) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModalMode(null);
        setEditingItem(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalMode]);

  // Full WRECore Component Ecosystem Analytics Suite (moved from Home to Admin -> Kho linh kiện)
  const ecosystem = useMemo(
    () => buildStorefrontAnalytics(products, categories, lang),
    [products, categories, lang]
  );

  const totalUnits = useMemo(
    () => products.reduce((sum, p) => sum + (Number(p.stock) || 0), 0),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const catKey = p.categoryKey || p.category || 'iot';
      const isHidden = Boolean(p.isDeleted) || (Number(p.stock) || 0) <= 0;
      if (catFilter === 'hidden') {
        if (!isHidden) return false;
      } else if (catFilter !== 'all' && catKey !== catFilter) {
        return false;
      }

      if (!q) return true;
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.slug || '').toLowerCase().includes(q) ||
        String(p.brand || '').toLowerCase().includes(q) ||
        String(p.specs || '').toLowerCase().includes(q)
      );
    });
  }, [products, query, catFilter]);

  const openCreateModal = () => {
    setEditingItem(null);
    setForm(EMPTY_FORM);
    setUploadMeta(null);
    setModalMode('create');
  };

  const openEditModal = (product) => {
    const priceNum = Number(product.price) || 0;
    const costNum =
      product.costPrice !== undefined && product.costPrice !== null && Number(product.costPrice) > 0
        ? Number(product.costPrice)
        : Math.round(priceNum * 0.65);

    setEditingItem(product);
    setUploadMeta(null);
    setForm({
      name: product.name || '',
      categoryKey: product.categoryKey || product.category || 'iot',
      brand: product.brand || 'WRECore',
      costPrice: String(costNum),
      price: String(priceNum),
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      stock: String(product.stock ?? 20),
      specs: product.specs || '',
      badge: product.badge || '',
      img: product.img || '',
    });
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingItem(null);
  };

  const handleImagePick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.(
        isEn
          ? 'Please select a valid image file (PNG, JPG, WEBP).'
          : 'Vui lòng chọn tệp hình ảnh hợp lệ (PNG, JPG, WEBP).'
      );
      return;
    }
    try {
      const optimized = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, img: optimized.dataUrl }));
      setUploadMeta({
        name: file.name,
        sizeKb: optimized.sizeKb,
        dimensions: `${optimized.width}×${optimized.height}px`,
      });
    } catch {
      onNotify?.(
        isEn
          ? 'Could not read or optimize this image file.'
          : 'Không thể đọc hoặc tối ưu hóa tệp hình ảnh này.'
      );
    }
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    const numPrice = Number(form.price);
    const numCost =
      form.costPrice !== '' ? Number(form.costPrice) : Math.round(numPrice * 0.65);
    const numStock = form.stock !== '' ? Number(form.stock) : 0;

    if (!form.name.trim()) {
      onNotify?.(isEn ? 'Please enter a component name.' : 'Vui lòng nhập tên linh kiện.');
      return;
    }
    if (numPrice < 0 || numCost < 0 || numStock < 0) {
      onNotify?.(
        isEn
          ? 'Selling price, cost price, and stock must be non-negative.'
          : 'Giá bán, giá vốn và số lượng tồn kho không được âm.'
      );
      return;
    }
    if (modalMode === 'create' && !form.img.trim()) {
      onNotify?.(
        isEn
          ? 'Please upload a component image before saving.'
          : 'Vui lòng tải lên hình ảnh sản phẩm trước khi lưu.'
      );
      return;
    }

    setSaving(true);
    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        brand: form.brand.trim() || 'WRECore',
        specs: form.specs.trim(),
        costPrice: numCost,
        price: numPrice,
        oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
        stock: numStock,
        badge: form.badge || null,
      };

      const ok =
        modalMode === 'create'
          ? await onCreateProduct(payload)
          : await onUpdateProduct(editingItem._id || editingItem.id, payload);

      if (ok) {
        closeModal();
      }
    } finally {
      setSaving(false);
    }
  };

  const previewProfit =
    form.price !== '' && form.costPrice !== ''
      ? Number(form.price) - Number(form.costPrice)
      : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* ====================================================================
          1. WRECore Component Ecosystem Overview (KPI + Line + Bar + Donut)
         ==================================================================== */}
      <section
        aria-label={
          isEn
            ? 'WRECore Component Ecosystem Overview'
            : 'Tổng quan Hệ sinh thái Linh kiện WRECore'
        }
        style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '14px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h2 className="vc-h2" style={{ fontSize: '1.35rem' }}>
              {isEn
                ? 'WRECore Component Ecosystem Overview'
                : 'Tổng quan Hệ sinh thái Linh kiện WRECore'}
            </h2>
            <p className="vc-section-subtitle" style={{ fontSize: '0.88rem' }}>
              {isEn
                ? 'Live SKU readiness, category stock balance, dispatch velocity, and catalog structure.'
                : 'Theo dõi trực quan danh mục mã SKU, lượng tồn kho thực tế, tốc độ xuất kho và tỷ trọng từng nhóm linh kiện.'}
            </p>
          </div>
        </div>

        {/* 4x Ecosystem KPI Stat Cards */}
        <div className="vc-kpi-grid">
          {(ecosystem.kpis || []).map((kpi, idx) => (
            <KpiStatCard
              key={kpi.label}
              label={kpi.label}
              value={kpi.value}
              delta={kpi.delta}
              positive={kpi.positive}
              sparkline={kpi.sparkline}
              tooltipTitle={kpi.tooltipTitle}
              tooltipRows={kpi.tooltipRows}
              accent={kpi.accent}
              icon={ECOSYSTEM_KPI_ICONS[idx % ECOSYSTEM_KPI_ICONS.length]}
            />
          ))}
        </div>

        {/* Demand / Dispatch Trend Line Chart */}
        <TrendLineChart
          title={
            isEn
              ? 'Component Dispatch & Order Demand Trend'
              : 'Xu hướng Xuất kho Linh kiện & Đơn đặt hàng'
          }
          subtitle={
            isEn
              ? 'Switch between 7D, 30D, and 12M horizons to inspect warehouse throughput'
              : 'Chuyển đổi khung 7 ngày, 30 ngày hoặc 12 tháng để đối chiếu lưu lượng xuất kho'
          }
          dataByRange={ecosystem.trendByRange}
          activeRange={ecoRange}
          onRangeChange={setEcoRange}
          height={268}
        />

        {/* Category Comparison Bar Chart + Catalog Composition Donut Chart */}
        <div className="vc-charts-grid">
          <CategoryBarChart
            title={
              isEn
                ? 'Stock & SKU Comparison by Category'
                : 'So sánh Tồn kho & Số mã SKU theo Nhóm'
            }
            subtitle={
              isEn
                ? 'Direct comparison across IoT & Wireless, Robotics, Displays, and Tools'
                : 'Đối chiếu trực tiếp giữa IoT & Wireless, Robotics, Displays và Tools'
            }
            items={ecosystem.categoryComparison || []}
            valueFormatter={(v) =>
              isEn
                ? `${Number(v ?? 0).toLocaleString('en-US')} pcs`
                : `${Number(v ?? 0).toLocaleString('vi-VN')} sp`
            }
            height={252}
          />

          <StructureDonutChart
            title={
              isEn
                ? 'Catalog Composition by Category'
                : 'Cơ cấu Tỷ trọng Hệ sinh thái Linh kiện'
            }
            subtitle={
              isEn
                ? 'Percentage share of available component units per hardware family'
                : 'Tỷ lệ phần trăm đơn vị linh kiện sẵn kho theo từng phân nhóm kỹ thuật'
            }
            centerLabel={isEn ? 'Total stock' : 'Tổng tồn kho'}
            centerValue={
              isEn
                ? `${totalUnits.toLocaleString('en-US')} pcs`
                : `${totalUnits.toLocaleString('vi-VN')} sp`
            }
            segments={ecosystem.categoryShare || []}
            valueFormatter={(v) =>
              isEn
                ? `${Number(v ?? 0).toLocaleString('en-US')} units`
                : `${Number(v ?? 0).toLocaleString('vi-VN')} sản phẩm`
            }
          />
        </div>
      </section>

      {/* ====================================================================
          2. Component Inventory CRUD Controls & Table
         ==================================================================== */}
      <div
        className="vc-card-flat"
        style={{
          padding: '16px 20px',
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
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '420px' }}>
            <span
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            >
              <IconSearch size={16} />
            </span>
            <input
              type="search"
              className="vc-input"
              placeholder={
                isEn
                  ? 'Search component name, SKU, brand, specs...'
                  : 'Tìm tên linh kiện, mã SKU, hãng, thông số...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="vc-btn vc-btn-secondary vc-btn-sm"
              onClick={onResetSeed}
            >
              <IconRefresh size={14} />
              <span>{isEn ? 'Reset Seed' : 'Khôi phục mẫu'}</span>
            </button>

            <button
              type="button"
              className="vc-btn vc-btn-primary vc-btn-sm"
              onClick={openCreateModal}
            >
              <IconPlus size={15} />
              <span>{isEn ? 'Add Component' : 'Thêm linh kiện'}</span>
            </button>
          </div>
        </div>

        <div
          className="vc-pills"
          role="tablist"
          aria-label={isEn ? 'Filter component category' : 'Lọc danh mục linh kiện'}
        >
          {[
            {
              key: 'all',
              label: isEn ? `All (${products.length})` : `Tất cả (${products.length})`,
            },
            ...CATEGORY_OPTIONS.map((c) => ({ key: c.key, label: c.label })),
            {
              key: 'hidden',
              label: isEn ? 'Hidden / Out of Stock' : 'Đang ẩn / Hết hàng',
            },
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              className={`vc-pill${catFilter === pill.key ? ' active' : ''}`}
              onClick={() => setCatFilter(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory CRUD Table */}
      <div className="vc-table-wrap">
        <table className="vc-table">
          <thead>
            <tr>
              <th>{isEn ? 'Component & Specs' : 'Linh kiện & Thông số'}</th>
              <th>{isEn ? 'Category' : 'Danh mục'}</th>
              <th>{isEn ? 'Unit Cost' : 'Giá vốn'}</th>
              <th>{isEn ? 'Selling Price & Margin' : 'Giá bán & Lãi gộp'}</th>
              <th>{isEn ? 'Stock' : 'Tồn kho'}</th>
              <th style={{ textAlign: 'right' }}>{isEn ? 'Actions' : 'Thao tác'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '38px 16px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {isEn
                    ? 'No components match the current filter.'
                    : 'Không có linh kiện nào khớp điều kiện lọc hiện tại.'}
                </td>
              </tr>
            ) : (
              filteredProducts.map((p) => {
                const id = p._id || p.id || p.slug;
                const catKey = p.categoryKey || p.category || 'iot';
                const catMeta =
                  CATEGORY_OPTIONS.find((c) => c.key === catKey) || CATEGORY_OPTIONS[0];
                const stockVal = Number(p.stock ?? 0);
                const isOutOfStock = stockVal <= 0;
                const isHidden = Boolean(p.isDeleted) || isOutOfStock;
                const unitPrice = Number(p.price || 0);
                const unitCost =
                  p.costPrice !== undefined && p.costPrice !== null && Number(p.costPrice) > 0
                    ? Number(p.costPrice)
                    : Math.round(unitPrice * 0.65);
                const unitProfit = unitPrice - unitCost;

                return (
                  <tr
                    key={id}
                    style={{
                      opacity: isHidden ? 0.72 : 1,
                    }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={p.img || '/assets/products/Microcontrollers.png'}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.src = '/assets/products/Microcontrollers.png';
                          }}
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            objectFit: 'contain',
                            background: 'var(--bg-muted)',
                            border: '1px solid var(--border)',
                            padding: '4px',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              lineHeight: 1.3,
                            }}
                          >
                            {p.name}
                          </div>
                          <div
                            className="vc-text-muted"
                            style={{
                              fontSize: '0.78rem',
                              marginTop: '2px',
                              maxWidth: '280px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {p.specs || p.brand || 'WRECore Hardware'}
                          </div>
                          {isHidden ? (
                            <span
                              className="vc-badge vc-badge-rose"
                              style={{ marginTop: '4px' }}
                            >
                              {isOutOfStock
                                ? isEn
                                  ? 'Out of stock · Hidden'
                                  : 'Hết hàng · Đã ẩn'
                                : isEn
                                ? 'Hidden from storefront'
                                : 'Đang ẩn khỏi cửa hàng'}
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className={`vc-badge ${catMeta.badge}`}>{catMeta.label}</span>
                    </td>

                    <td className="vc-mono vc-text-sub" style={{ fontWeight: 600 }}>
                      {vnd(unitCost)}
                    </td>

                    <td>
                      <div className="vc-mono" style={{ fontWeight: 700 }}>
                        {vnd(unitPrice)}
                      </div>
                      <div
                        className="vc-mono"
                        style={{
                          fontSize: '0.75rem',
                          marginTop: '2px',
                          color:
                            unitProfit >= 0
                              ? 'var(--status-emerald-text)'
                              : 'var(--status-rose-text)',
                          fontWeight: 600,
                        }}
                      >
                        {unitProfit >= 0 ? '+' : ''}
                        {vnd(unitProfit)}/{isEn ? 'unit' : 'sp'}
                      </div>
                    </td>

                    <td>
                      <span
                        className={`vc-badge ${
                          stockVal > 10
                            ? 'vc-badge-emerald'
                            : stockVal > 0
                            ? 'vc-badge-amber'
                            : 'vc-badge-rose'
                        }`}
                      >
                        {stockVal} {isEn ? 'pcs' : 'cái'}
                      </span>
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          justifyContent: 'flex-end',
                        }}
                      >
                        <button
                          type="button"
                          className="vc-btn vc-btn-secondary vc-btn-sm"
                          onClick={() => openEditModal(p)}
                        >
                          <IconEdit size={14} />
                          <span>{isEn ? 'Edit' : 'Sửa'}</span>
                        </button>
                        <button
                          type="button"
                          className="vc-btn vc-btn-ghost vc-btn-sm"
                          onClick={() => onToggleHideProduct(p)}
                          title={
                            isHidden
                              ? isEn
                                ? 'Restore to storefront'
                                : 'Hiện lại trên cửa hàng'
                              : isEn
                              ? 'Hide from storefront'
                              : 'Ẩn khỏi cửa hàng'
                          }
                          aria-label={
                            isHidden
                              ? isEn
                                ? 'Restore to storefront'
                                : 'Hiện lại trên cửa hàng'
                              : isEn
                              ? 'Hide from storefront'
                              : 'Ẩn khỏi cửa hàng'
                          }
                        >
                          {isHidden ? <IconEye size={15} /> : <IconEyeOff size={15} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Product Modal */}
      {modalMode ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 230,
            background: 'var(--backdrop-bg)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="vc-card"
            style={{
              width: '100%',
              maxWidth: '580px',
              maxHeight: '90dvh',
              overflowY: 'auto',
              padding: 'clamp(20px, 3vw, 28px)',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                paddingBottom: '12px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <h3 id="product-modal-title" className="vc-h3">
                {modalMode === 'create'
                  ? isEn
                    ? 'Add New Component to Inventory'
                    : 'Thêm linh kiện mới vào kho'
                  : isEn
                  ? 'Edit Component Details'
                  : 'Chỉnh sửa thông tin linh kiện'}
              </h3>
              <button
                type="button"
                onClick={closeModal}
                className="vc-btn vc-btn-ghost vc-btn-sm"
                aria-label={isEn ? 'Close dialog' : 'Đóng cửa sổ'}
                style={{ padding: '6px' }}
              >
                <IconClose size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSubmitForm}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label htmlFor="prod-name" className="vc-label">
                  {isEn ? 'Component Name *' : 'Tên sản phẩm linh kiện *'}
                </label>
                <input
                  id="prod-name"
                  type="text"
                  className="vc-input"
                  placeholder={
                    isEn
                      ? 'e.g. ESP32-S3-DevKitC-1 N16R8'
                      : 'Ví dụ: ESP32-S3-DevKitC-1 N16R8'
                  }
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="vc-grid-2" style={{ gap: '12px' }}>
                <div>
                  <label htmlFor="prod-cat" className="vc-label">
                    {isEn ? 'Category *' : 'Danh mục *'}
                  </label>
                  <select
                    id="prod-cat"
                    className="vc-select"
                    value={form.categoryKey}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryKey: e.target.value }))
                    }
                  >
                    {CATEGORY_OPTIONS.map((c) => (
                      <option key={c.key} value={c.key}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="prod-brand" className="vc-label">
                    {isEn ? 'Brand / Manufacturer' : 'Thương hiệu / Hãng sản xuất'}
                  </label>
                  <input
                    id="prod-brand"
                    type="text"
                    className="vc-input"
                    placeholder="Espressif, STM, Arduino..."
                    value={form.brand}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, brand: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="vc-grid-3" style={{ gap: '12px' }}>
                <div>
                  <label htmlFor="prod-cost" className="vc-label">
                    {isEn ? 'Unit Cost (VND) *' : 'Giá vốn (VNĐ) *'}
                  </label>
                  <input
                    id="prod-cost"
                    type="number"
                    min="0"
                    className="vc-input vc-mono"
                    placeholder="120000"
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, costPrice: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <label htmlFor="prod-price" className="vc-label">
                    {isEn ? 'Selling Price (VND) *' : 'Giá bán (VNĐ) *'}
                  </label>
                  <input
                    id="prod-price"
                    type="number"
                    min="0"
                    className="vc-input vc-mono"
                    placeholder="185000"
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    required
                  />
                </div>

                <div>
                  <label htmlFor="prod-stock" className="vc-label">
                    {isEn ? 'Stock (pcs) *' : 'Tồn kho (cái) *'}
                  </label>
                  <input
                    id="prod-stock"
                    type="number"
                    min="0"
                    className="vc-input vc-mono"
                    value={form.stock}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, stock: e.target.value }))
                    }
                    required
                  />
                </div>
              </div>

              {previewProfit !== null ? (
                <div
                  className="vc-card-muted"
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    flexWrap: 'wrap',
                    fontSize: '0.83rem',
                  }}
                >
                  <span className="vc-text-sub">
                    {isEn ? 'Estimated gross profit per unit:' : 'Lợi nhuận gộp dự kiến mỗi đơn vị:'}
                  </span>
                  <strong
                    className="vc-mono"
                    style={{
                      color:
                        previewProfit >= 0
                          ? 'var(--status-emerald-text)'
                          : 'var(--status-rose-text)',
                    }}
                  >
                    {previewProfit >= 0 ? '+' : ''}
                    {vnd(previewProfit)}
                    {Number(form.price) > 0
                      ? ` (${((previewProfit / Number(form.price)) * 100).toFixed(1)}%)`
                      : ''}
                  </strong>
                </div>
              ) : null}

              {Number(form.stock) === 0 ? (
                <div
                  style={{
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--status-amber-bg)',
                    border: '1px solid var(--status-amber-border)',
                    color: 'var(--status-amber-text)',
                    fontSize: '0.82rem',
                    fontWeight: 500,
                  }}
                >
                  {isEn
                    ? 'When stock is 0, this component is automatically hidden from the public storefront.'
                    : 'Khi số lượng tồn kho bằng 0, sản phẩm sẽ tự động tạm ẩn trên trang mua sắm công khai.'}
                </div>
              ) : null}

              <div>
                <label htmlFor="prod-specs" className="vc-label">
                  {isEn ? 'Technical Specifications' : 'Thông số kỹ thuật tóm tắt'}
                </label>
                <input
                  id="prod-specs"
                  type="text"
                  className="vc-input"
                  placeholder={
                    isEn
                      ? 'e.g. Dual-core 240MHz, Wi-Fi + BLE 5.0, 8MB PSRAM, USB-C'
                      : 'Ví dụ: Dual-core 240MHz, Wi-Fi + BLE 5.0, 8MB PSRAM, USB-C'
                  }
                  value={form.specs}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, specs: e.target.value }))
                  }
                />
              </div>

              {/* Image Upload */}
              <div>
                <span className="vc-label">
                  {isEn ? 'Component Image *' : 'Hình ảnh linh kiện *'}
                </span>
                <div
                  className="vc-card-muted"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      width: '68px',
                      height: '68px',
                      borderRadius: '10px',
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      flexShrink: 0,
                      padding: '4px',
                    }}
                  >
                    {form.img ? (
                      <img
                        src={form.img}
                        alt={isEn ? 'Component preview' : 'Xem trước sản phẩm'}
                        style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                      />
                    ) : (
                      <span className="vc-text-muted">
                        <IconUpload size={20} />
                      </span>
                    )}
                  </div>

                  <div style={{ flex: '1 1 220px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      <label className="vc-btn vc-btn-secondary vc-btn-sm" style={{ cursor: 'pointer' }}>
                        <IconUpload size={14} />
                        <span>
                          {form.img
                            ? isEn
                              ? 'Change image'
                              : 'Đổi ảnh từ máy'
                            : isEn
                            ? 'Upload image'
                            : 'Tải ảnh từ máy'}
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleImagePick}
                          style={{ display: 'none' }}
                        />
                      </label>
                      {form.img ? (
                        <button
                          type="button"
                          className="vc-btn vc-btn-ghost vc-btn-sm"
                          onClick={() => {
                            setForm((prev) => ({ ...prev, img: '' }));
                            setUploadMeta(null);
                          }}
                        >
                          {isEn ? 'Remove' : 'Gỡ ảnh'}
                        </button>
                      ) : null}
                    </div>
                    {uploadMeta ? (
                      <span
                        style={{
                          fontSize: '0.77rem',
                          color: 'var(--status-emerald-text)',
                          fontWeight: 600,
                        }}
                      >
                        {isEn ? 'WebP optimized:' : 'Đã nén WebP:'} {uploadMeta.name} ({uploadMeta.dimensions} · {uploadMeta.sizeKb} KB)
                      </span>
                    ) : (
                      <input
                        type="text"
                        className="vc-input"
                        placeholder={
                          isEn
                            ? 'Or paste image path (/assets/products/...)'
                            : 'Hoặc nhập đường dẫn ảnh (/assets/products/...)'
                        }
                        value={form.img.startsWith('data:') ? '' : form.img}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, img: e.target.value }));
                          setUploadMeta(null);
                        }}
                        style={{ padding: '7px 11px', fontSize: '0.82rem' }}
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Footer Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border)',
                }}
              >
                {modalMode === 'edit' && editingItem ? (
                  <button
                    type="button"
                    className="vc-btn vc-btn-danger vc-btn-sm"
                    onClick={async () => {
                      const ok = await onDeleteProduct(
                        editingItem._id || editingItem.id,
                        editingItem.name
                      );
                      if (ok) closeModal();
                    }}
                  >
                    <IconTrash size={14} />
                    <span>{isEn ? 'Delete Permanently' : 'Xóa vĩnh viễn'}</span>
                  </button>
                ) : (
                  <span />
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="vc-btn vc-btn-secondary"
                    onClick={closeModal}
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="vc-btn vc-btn-primary"
                  >
                    {saving
                      ? isEn
                        ? 'Saving...'
                        : 'Đang lưu...'
                      : modalMode === 'create'
                      ? isEn
                        ? 'Save Component'
                        : 'Lưu linh kiện mới'
                      : isEn
                      ? 'Update Component'
                      : 'Cập nhật thay đổi'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
