import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import KpiStatCard from '../charts/KpiStatCard.jsx';
import TrendLineChart from '../charts/TrendLineChart.jsx';
import CategoryBarChart from '../charts/CategoryBarChart.jsx';
import StructureDonutChart from '../charts/StructureDonutChart.jsx';
import {
  IconBox,
  IconExternal,
  IconReceipt,
  IconTrendUp,
  IconWallet,
} from './AdminIcons.jsx';
import { compactVnd, dateLabel, vnd } from '../../lib/format.js';

const KPI_ICONS = [
  <IconWallet key="w" size={17} />,
  <IconReceipt key="r" size={17} />,
  <IconTrendUp key="t" size={17} />,
  <IconBox key="b" size={17} />,
];

const ORDER_VOL_BY_RANGE = {
  '7d': [14, 19, 17, 23, 28, 35, 31],
  '30d': [62, 71, 79, 74, 88, 96],
  '12m': [56, 51, 66, 73, 79, 75, 86, 94, 108, 115, 128, 139],
};

function statusBadge(status, isEn) {
  switch (status) {
    case 'COMPLETED':
      return { cls: 'vc-badge-emerald', text: isEn ? 'Completed' : 'Hoàn tất' };
    case 'CONFIRMED':
      return { cls: 'vc-badge-blue', text: isEn ? 'Confirmed' : 'Đã xác nhận' };
    case 'SHIPPING':
      return { cls: 'vc-badge-indigo', text: isEn ? 'Shipping' : 'Đang giao' };
    case 'CANCELLED':
      return { cls: 'vc-badge-rose', text: isEn ? 'Cancelled' : 'Đã hủy' };
    default:
      return { cls: 'vc-badge-amber', text: isEn ? 'Pending' : 'Chờ xử lý' };
  }
}

export default function AdminOverviewSection({
  analytics,
  orders = [],
  timeRange,
  onTimeRangeChange,
  onNavigateTab,
  lang = 'vi',
}) {
  const isEn = lang === 'en';
  const [catMetric, setCatMetric] = useState('revenue');

  const rangeOptions = useMemo(
    () => [
      { key: '7d', label: isEn ? '7D' : '7 ngày' },
      { key: '30d', label: isEn ? '30D' : '30 ngày' },
      { key: '12m', label: isEn ? '12M' : '12 tháng' },
    ],
    [isEn]
  );

  // Enrich TrendLineChart data with Order Volume series alongside Revenue & Net Profit
  const enrichedTrendByRange = useMemo(() => {
    const base = analytics?.revenueTrendByRange || {};
    const result = {};
    for (const rk of ['7d', '30d', '12m']) {
      const entry = base[rk];
      if (!entry) continue;
      const orderVolumes = ORDER_VOL_BY_RANGE[rk] || [];
      result[rk] = {
        labels: entry.labels,
        series: [
          ...(entry.series || []),
          {
            key: 'orders',
            label: isEn ? 'Order Volume' : 'Sản lượng đơn',
            color: '#0EA5E9',
            valueFormatter: (v) =>
              isEn
                ? `${Number(v ?? 0).toLocaleString('en-US')} orders`
                : `${Number(v ?? 0).toLocaleString('vi-VN')} đơn`,
            values: orderVolumes.slice(0, entry.labels.length),
          },
        ],
      };
    }
    return result;
  }, [analytics, isEn]);

  // Support switching CategoryBarChart comparison across Revenue, Sold Units, and Inventory in both VI & EN
  const categoryItems = useMemo(() => {
    const raw = analytics?.categoryPerformanceBars || [];
    return raw.map((item) => {
      const soldRow =
        item.details?.find((d) => /đã bán|sold/i.test(d.label)) || item.details?.[1];
      const stockRow =
        item.details?.find((d) => /tồn kho|stock|inventory/i.test(d.label)) ||
        item.details?.[2];
      const soldNum = soldRow
        ? parseInt(String(soldRow.value).replace(/[^\d]/g, ''), 10) || 0
        : 0;
      const stockNum = stockRow
        ? parseInt(
            String(stockRow.value).split(/[·(]/)[0].replace(/[^\d]/g, ''),
            10
          ) || 0
        : 0;

      if (catMetric === 'sold') {
        return {
          ...item,
          value: soldNum,
          secondaryLabel: isEn ? 'Category revenue' : 'Doanh thu nhóm',
          secondaryValue: compactVnd(item.value),
        };
      }
      if (catMetric === 'stock') {
        return {
          ...item,
          value: stockNum,
          secondaryLabel: isEn ? 'Category revenue' : 'Doanh thu nhóm',
          secondaryValue: compactVnd(item.value),
        };
      }
      return item;
    });
  }, [analytics, catMetric, isEn]);

  const catValueFormatter =
    catMetric === 'revenue'
      ? compactVnd
      : (v) =>
          isEn
            ? `${Number(v ?? 0).toLocaleString('en-US')} pcs`
            : `${Number(v ?? 0).toLocaleString('vi-VN')} sp`;

  const totalOrders = analytics?.summary?.totalOrders || 1;
  const paidOrders = analytics?.summary?.paidOrdersCount || 0;
  const fulfillmentRate = Math.min(100, Math.round((paidOrders / totalOrders) * 100));

  const recentOrders = useMemo(() => orders.slice(0, 5), [orders]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Executive Control Bar: Heading + Time-Horizon Filter */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <h2 className="vc-h2" style={{ fontSize: '1.35rem' }}>
            {isEn
              ? 'Executive Performance & Operations Overview'
              : 'Tổng quan Hiệu suất & Phân tích Vận hành'}
          </h2>
          <p className="vc-section-subtitle" style={{ fontSize: '0.88rem' }}>
            {isEn
              ? 'Monitor cashflow, gross profit margin, payment composition, and catalog velocity in real time.'
              : 'Theo dõi trực quan dòng tiền, biên lợi nhuận gộp, cơ cấu thanh toán và tốc độ luân chuyển kho linh kiện.'}
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <span
            className="vc-text-muted"
            style={{ fontSize: '0.8rem', fontWeight: 600 }}
          >
            {isEn ? 'Time horizon:' : 'Chu kỳ phân tích:'}
          </span>
          <div
            className="vc-segmented"
            role="tablist"
            aria-label={isEn ? 'Analysis time horizon' : 'Chu kỳ phân tích tổng quan'}
          >
            {rangeOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={timeRange === opt.key}
                className={`vc-segment-btn${timeRange === opt.key ? ' active' : ''}`}
                onClick={() => onTimeRangeChange(opt.key)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 1. Top KPI Strip: 4 KpiStatCards (Prominent Number + % Delta + Sparkline + Tooltip) */}
      <div className="vc-kpi-grid">
        {(analytics?.kpis || []).map((kpi, idx) => (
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
            icon={KPI_ICONS[idx % KPI_ICONS.length]}
          />
        ))}
      </div>

      {/* 2. Primary Analytical Row: Revenue & Order Trajectory + Category Performance */}
      <div className="vc-charts-asymmetric">
        <TrendLineChart
          title={
            isEn
              ? 'Revenue, Net Profit & Order Trajectory'
              : 'Quỹ đạo Doanh thu, Lợi nhuận & Sản lượng đơn'
          }
          subtitle={
            isEn
              ? 'Hover or press Tab across data points to inspect period metrics'
              : 'Rê chuột hoặc nhấn phím Tab trên biểu đồ để đối chiếu chi tiết từng kỳ'
          }
          dataByRange={enrichedTrendByRange}
          activeRange={timeRange}
          onRangeChange={onTimeRangeChange}
          valueFormatter={vnd}
          height={286}
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0 }}>
          <CategoryBarChart
            title={
              isEn
                ? 'Performance by Component Category'
                : 'Hiệu suất theo Nhóm Linh kiện'
            }
            subtitle={
              catMetric === 'revenue'
                ? isEn
                  ? 'Revenue comparison across the 4 core hardware groups'
                  : 'So sánh doanh thu thực tế giữa 4 nhóm chủ lực'
                : catMetric === 'sold'
                ? isEn
                  ? 'Units sold comparison across hardware groups'
                  : 'So sánh sản lượng linh kiện đã xuất bán theo nhóm'
                : isEn
                ? 'Available stock units across hardware groups'
                : 'So sánh số lượng đơn vị tồn kho sẵn sàng theo nhóm'
            }
            items={categoryItems}
            valueFormatter={catValueFormatter}
            height={238}
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '8px',
              flexWrap: 'wrap',
              padding: '0 4px',
            }}
          >
            <span className="vc-text-muted" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
              {isEn ? 'Metric:' : 'Tiêu chí cột:'}
            </span>
            <div
              className="vc-segmented"
              role="tablist"
              aria-label={isEn ? 'Category metric selector' : 'Tiêu chí so sánh danh mục'}
            >
              {[
                { key: 'revenue', label: isEn ? 'Revenue' : 'Doanh thu' },
                { key: 'sold', label: isEn ? 'Sold' : 'Đã bán' },
                { key: 'stock', label: isEn ? 'Stock' : 'Tồn kho' },
              ].map((m) => (
                <button
                  key={m.key}
                  type="button"
                  role="tab"
                  aria-selected={catMetric === m.key}
                  className={`vc-segment-btn${catMetric === m.key ? ' active' : ''}`}
                  onClick={() => setCatMetric(m.key)}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Structure Donuts: Payment Method Share & Order Status Breakdown */}
      <div className="vc-charts-grid">
        <StructureDonutChart
          title={
            isEn ? 'Payment Method Share' : 'Tỷ trọng Phương thức Thanh toán'
          }
          subtitle={
            isEn
              ? `Payment fulfillment rate at ${fulfillmentRate}% of total orders`
              : `Tỷ lệ thanh toán hoàn tất đạt ${fulfillmentRate}% tổng đơn phát sinh`
          }
          centerLabel={isEn ? 'Paid revenue' : 'Tổng thực thu'}
          centerValue={compactVnd(analytics?.summary?.totalRevenue || 0)}
          segments={analytics?.paymentMethodDonut || []}
          valueFormatter={vnd}
        />

        <StructureDonutChart
          title={
            isEn ? 'Order Status Breakdown' : 'Cơ cấu Trạng thái Đơn hàng'
          }
          subtitle={
            isEn
              ? 'System-wide fulfillment & dispatch status distribution'
              : 'Phân bổ tiến độ xử lý & giao nhận linh kiện toàn hệ thống'
          }
          centerLabel={isEn ? 'Total orders' : 'Tổng đơn hàng'}
          centerValue={
            isEn
              ? `${analytics?.summary?.totalOrders || 0} orders`
              : `${analytics?.summary?.totalOrders || 0} đơn`
          }
          segments={analytics?.orderStatusDonut || []}
          valueFormatter={(v) =>
            isEn
              ? `${Number(v ?? 0).toLocaleString('en-US')} orders`
              : `${Number(v ?? 0).toLocaleString('vi-VN')} đơn`
          }
        />
      </div>

      {/* 4. Compact Recent Orders Snapshot */}
      <div className="vc-card-flat" style={{ padding: '20px 22px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '14px',
          }}
        >
          <div>
            <h3 className="vc-h3" style={{ fontSize: '1.02rem' }}>
              {isEn ? 'Recent Orders & Transactions' : 'Giao dịch & Đơn hàng gần nhất'}
            </h3>
            <p
              className="vc-text-sub"
              style={{ margin: '2px 0 0', fontSize: '0.82rem' }}
            >
              {isEn
                ? 'Quick snapshot of latest component orders and gross profit contribution'
                : 'Cập nhật nhanh các đơn đặt linh kiện mới nhất và biên lợi nhuận tương ứng'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="vc-btn vc-btn-secondary vc-btn-sm"
              onClick={() => onNavigateTab('products')}
            >
              {isEn ? 'Manage Inventory' : 'Quản lý Kho linh kiện'}
            </button>
            <button
              type="button"
              className="vc-btn vc-btn-soft vc-btn-sm"
              onClick={() => onNavigateTab('revenue')}
            >
              {isEn ? 'View All Orders' : 'Xem toàn bộ Đơn hàng'}
            </button>
          </div>
        </div>

        <div className="vc-table-wrap">
          <table className="vc-table">
            <thead>
              <tr>
                <th>{isEn ? 'Order Code' : 'Mã đơn'}</th>
                <th>{isEn ? 'Customer' : 'Khách hàng'}</th>
                <th>{isEn ? 'Method' : 'Phương thức'}</th>
                <th>{isEn ? 'Total Paid' : 'Tổng thanh toán'}</th>
                <th>{isEn ? 'Gross Profit' : 'Lợi nhuận gộp'}</th>
                <th>{isEn ? 'Status' : 'Trạng thái'}</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((ord) => {
                const st = statusBadge(ord.status, isEn);
                const profitVal =
                  ord.profit !== undefined
                    ? Number(ord.profit)
                    : Math.round((Number(ord.totalAmount) || 0) * 0.32);
                return (
                  <tr key={ord._id || ord.orderCode}>
                    <td>
                      <Link
                        to={`/payment/${ord.orderCode}`}
                        className="vc-mono"
                        style={{
                          color: 'var(--accent)',
                          fontWeight: 600,
                          fontSize: '0.82rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span>{ord.orderCode}</span>
                        <IconExternal size={13} />
                      </Link>
                      <div
                        className="vc-text-muted"
                        style={{ fontSize: '0.75rem', marginTop: '2px' }}
                      >
                        {dateLabel(ord.createdAt, lang)}
                      </div>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {ord.shipping?.fullName ||
                          (isEn ? 'WRECore Customer' : 'Khách lẻ WRECore')}
                      </div>
                      <div
                        className="vc-text-muted"
                        style={{ fontSize: '0.76rem' }}
                      >
                        {ord.shipping?.province || (isEn ? 'Vietnam' : 'Việt Nam')}
                      </div>
                    </td>
                    <td>
                      <span
                        className={`vc-badge ${
                          ord.paymentMethod === 'BANK_TRANSFER'
                            ? 'vc-badge-blue'
                            : 'vc-badge-slate'
                        }`}
                      >
                        {ord.paymentMethod === 'BANK_TRANSFER' ? 'VietQR' : 'COD'}
                      </span>
                    </td>
                    <td className="vc-mono" style={{ fontWeight: 700 }}>
                      {vnd(ord.totalAmount)}
                    </td>
                    <td
                      className="vc-mono"
                      style={{
                        fontWeight: 600,
                        color:
                          ord.status === 'CANCELLED'
                            ? 'var(--text-muted)'
                            : 'var(--status-emerald-text)',
                      }}
                    >
                      {ord.status === 'CANCELLED' ? '0₫' : `+${vnd(profitVal)}`}
                    </td>
                    <td>
                      <span className={`vc-badge ${st.cls}`}>{st.text}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
