import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import KpiStatCard from '../charts/KpiStatCard.jsx';
import StructureDonutChart from '../charts/StructureDonutChart.jsx';
import {
  IconBox,
  IconCheck,
  IconExternal,
  IconReceipt,
  IconRefresh,
  IconSearch,
  IconTrash,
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

export default function AdminOrdersSection({
  analytics,
  orders = [],
  refreshing = false,
  lang = 'vi',
  onRefresh,
  onUpdateOrderStatus,
  onDeleteOrder,
}) {
  const isEn = lang === 'en';
  const [search, setSearch] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');
  const [progressFilter, setProgressFilter] = useState('all');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((ord) => {
      if (paymentFilter !== 'all' && ord.paymentStatus !== paymentFilter) return false;
      if (methodFilter !== 'all' && ord.paymentMethod !== methodFilter) return false;
      if (progressFilter !== 'all' && ord.status !== progressFilter) return false;
      if (!q) return true;
      return (
        String(ord.orderCode || '').toLowerCase().includes(q) ||
        String(ord.shipping?.fullName || '').toLowerCase().includes(q) ||
        String(ord.shipping?.phone || '').toLowerCase().includes(q)
      );
    });
  }, [orders, search, paymentFilter, methodFilter, progressFilter]);

  const totalOrders = analytics?.summary?.totalOrders || 1;
  const paidOrders = analytics?.summary?.paidOrdersCount || 0;
  const fulfillmentRate = Math.min(100, Math.round((paidOrders / totalOrders) * 100));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Executive Financial KPIs */}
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

      {/* Payment Method Share & Order Fulfillment Structure Donuts */}
      <div className="vc-charts-grid">
        <StructureDonutChart
          title={
            isEn ? 'Revenue Share by Payment Method' : 'Cơ cấu Doanh thu theo Phương thức'
          }
          subtitle={
            isEn
              ? `Payment fulfillment rate at ${fulfillmentRate}% of total orders`
              : `Tỷ lệ hoàn tất thanh toán đạt ${fulfillmentRate}% tổng đơn`
          }
          centerLabel={isEn ? 'Paid revenue' : 'Thực thu'}
          centerValue={compactVnd(analytics?.summary?.totalRevenue || 0)}
          segments={analytics?.paymentMethodDonut || []}
          valueFormatter={vnd}
        />

        <StructureDonutChart
          title={isEn ? 'Order Status Distribution' : 'Phân bổ Trạng thái Đơn hàng'}
          subtitle={
            isEn
              ? 'Breakdown of completed, confirmed, pending, and cancelled orders'
              : 'Theo dõi đơn đã thanh toán, đang giao, chờ xử lý và đã hủy'
          }
          centerLabel={isEn ? 'Total orders' : 'Tổng đơn'}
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

      {/* Clean Filter Bar — Pruned of all SePay/Casso/AppsScript Webhook Clutter */}
      <div
        className="vc-card-flat"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
            flex: '1 1 520px',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '340px' }}>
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
                  ? 'Search order code, customer name, phone...'
                  : 'Tìm mã đơn hàng, tên khách, SĐT...'
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>

          <select
            aria-label={isEn ? 'Filter payment status' : 'Lọc trạng thái thanh toán'}
            className="vc-select"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '165px' }}
          >
            <option value="all">{isEn ? 'All payments' : 'Mọi thanh toán'}</option>
            <option value="PAID">{isEn ? 'Paid' : 'Đã thanh toán'}</option>
            <option value="UNPAID">{isEn ? 'Unpaid' : 'Chờ thanh toán'}</option>
          </select>

          <select
            aria-label={isEn ? 'Filter payment method' : 'Lọc phương thức thanh toán'}
            className="vc-select"
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '155px' }}
          >
            <option value="all">{isEn ? 'All methods' : 'Mọi phương thức'}</option>
            <option value="BANK_TRANSFER">
              {isEn ? 'VietQR Transfer' : 'Chuyển khoản VietQR'}
            </option>
            <option value="COD">{isEn ? 'Cash on Delivery (COD)' : 'Thu hộ COD'}</option>
          </select>

          <select
            aria-label={isEn ? 'Filter order progress' : 'Lọc tiến độ xử lý đơn'}
            className="vc-select"
            value={progressFilter}
            onChange={(e) => setProgressFilter(e.target.value)}
            style={{ width: 'auto', minWidth: '155px' }}
          >
            <option value="all">{isEn ? 'All statuses' : 'Mọi tiến độ'}</option>
            <option value="PENDING">{isEn ? 'Pending' : 'Chờ xử lý'}</option>
            <option value="CONFIRMED">{isEn ? 'Confirmed' : 'Đã xác nhận'}</option>
            <option value="SHIPPING">{isEn ? 'Shipping' : 'Đang giao'}</option>
            <option value="COMPLETED">{isEn ? 'Completed' : 'Hoàn tất'}</option>
            <option value="CANCELLED">{isEn ? 'Cancelled' : 'Đã hủy'}</option>
          </select>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="vc-btn vc-btn-secondary vc-btn-sm"
        >
          <IconRefresh size={14} />
          <span>
            {refreshing
              ? isEn
                ? 'Syncing...'
                : 'Đang đồng bộ...'
              : isEn
              ? 'Refresh Orders'
              : 'Làm mới đơn hàng'}
          </span>
        </button>
      </div>

      {/* Orders & Revenue Management Table */}
      <div className="vc-table-wrap">
        <table className="vc-table">
          <thead>
            <tr>
              <th>{isEn ? 'Order & Date' : 'Mã đơn & Ngày tạo'}</th>
              <th>{isEn ? 'Customer' : 'Khách hàng'}</th>
              <th>{isEn ? 'Ordered Items' : 'Linh kiện đặt mua'}</th>
              <th>{isEn ? 'Total Amount' : 'Tổng tiền'}</th>
              <th>{isEn ? 'Cost & Net Profit' : 'Giá vốn & Lãi ròng'}</th>
              <th>{isEn ? 'Payment' : 'Thanh toán'}</th>
              <th>{isEn ? 'Order Status' : 'Tiến độ xử lý'}</th>
              <th style={{ textAlign: 'right' }}>{isEn ? 'Actions' : 'Thao tác'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  style={{
                    padding: '38px 16px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {isEn
                    ? 'No orders match the selected filters.'
                    : 'Không tìm thấy đơn hàng nào khớp bộ lọc hiện tại.'}
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => {
                const oid = ord._id || ord.id || ord.orderCode;
                const totalAmt = Number(ord.totalAmount) || 0;
                const costAmt =
                  ord.totalCost !== undefined
                    ? Number(ord.totalCost)
                    : Math.round(totalAmt * 0.67);
                const profitAmt =
                  ord.profit !== undefined ? Number(ord.profit) : totalAmt - costAmt;
                const isPaid = ord.paymentStatus === 'PAID';
                const isCancelled = ord.status === 'CANCELLED';

                return (
                  <tr key={oid}>
                    <td>
                      <Link
                        to={`/payment/${ord.orderCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="vc-mono"
                        style={{
                          color: 'var(--accent)',
                          fontWeight: 700,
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
                          (isEn ? 'WRECore Customer' : 'Khách hàng WRECore')}
                      </div>
                      <div className="vc-text-muted" style={{ fontSize: '0.76rem' }}>
                        {ord.shipping?.phone || '–'}
                        {ord.shipping?.province ? ` · ${ord.shipping.province}` : ''}
                      </div>
                    </td>

                    <td>
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '2px',
                          maxWidth: '230px',
                        }}
                      >
                        {(ord.items || []).slice(0, 3).map((it, idx) => (
                          <div
                            key={`${it.slug || it.name}-${idx}`}
                            style={{
                              fontSize: '0.8rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            <span>{it.name}</span>{' '}
                            <strong className="vc-mono" style={{ color: 'var(--accent)' }}>
                              ×{it.quantity || it.qty || 1}
                            </strong>
                          </div>
                        ))}
                        {(ord.items || []).length > 3 ? (
                          <span className="vc-text-muted" style={{ fontSize: '0.74rem' }}>
                            +{ord.items.length - 3}{' '}
                            {isEn ? 'more items' : 'linh kiện khác'}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td>
                      <div className="vc-mono" style={{ fontWeight: 700 }}>
                        {vnd(totalAmt)}
                      </div>
                      {Number(ord.shippingFee) > 0 ? (
                        <div className="vc-text-muted" style={{ fontSize: '0.73rem' }}>
                          Ship: {vnd(ord.shippingFee)}
                        </div>
                      ) : null}
                    </td>

                    <td>
                      <div
                        className="vc-mono"
                        style={{
                          fontWeight: 700,
                          color: isCancelled
                            ? 'var(--text-muted)'
                            : profitAmt >= 0
                            ? 'var(--status-emerald-text)'
                            : 'var(--status-rose-text)',
                          textDecoration: isCancelled ? 'line-through' : 'none',
                        }}
                      >
                        {profitAmt >= 0 ? '+' : ''}
                        {vnd(profitAmt)}
                      </div>
                      <div className="vc-text-muted vc-mono" style={{ fontSize: '0.73rem' }}>
                        {isEn ? 'Cost:' : 'Vốn:'} {vnd(costAmt)}
                      </div>
                    </td>

                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <span
                          className={`vc-badge ${
                            isPaid ? 'vc-badge-emerald' : 'vc-badge-amber'
                          }`}
                        >
                          {isPaid
                            ? isEn
                              ? 'Paid'
                              : 'Đã thanh toán'
                            : isEn
                            ? 'Unpaid'
                            : 'Chờ thanh toán'}
                        </span>
                        <span className="vc-text-muted" style={{ fontSize: '0.74rem', fontWeight: 500 }}>
                          {ord.paymentMethod === 'BANK_TRANSFER'
                            ? 'VietQR 24/7'
                            : isEn
                            ? 'Cash COD'
                            : 'Tiền mặt COD'}
                        </span>
                      </div>
                    </td>

                    <td>
                      <select
                        aria-label={`${isEn ? 'Order status' : 'Tiến độ đơn'} ${ord.orderCode}`}
                        className="vc-select"
                        value={ord.status || 'PENDING'}
                        onChange={(e) =>
                          onUpdateOrderStatus(oid, e.target.value, ord.paymentStatus)
                        }
                        style={{
                          width: 'auto',
                          minWidth: '142px',
                          padding: '6px 10px',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                        }}
                      >
                        <option value="PENDING">{isEn ? 'Pending' : 'Chờ xử lý'}</option>
                        <option value="CONFIRMED">{isEn ? 'Confirmed' : 'Đã xác nhận'}</option>
                        <option value="SHIPPING">{isEn ? 'Shipping' : 'Đang giao'}</option>
                        <option value="COMPLETED">{isEn ? 'Completed' : 'Hoàn tất'}</option>
                        <option value="CANCELLED">{isEn ? 'Cancelled' : 'Đã hủy'}</option>
                      </select>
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
                        {!isPaid && !isCancelled ? (
                          <button
                            type="button"
                            className="vc-btn vc-btn-soft vc-btn-sm"
                            onClick={() => onUpdateOrderStatus(oid, 'CONFIRMED', 'PAID')}
                            title={
                              isEn
                                ? 'Confirm payment received'
                                : 'Xác nhận đã thu tiền đơn hàng'
                            }
                          >
                            <IconCheck size={14} />
                            <span>{isEn ? 'Mark Paid' : 'Xác nhận thu'}</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="vc-btn vc-btn-danger vc-btn-sm"
                          onClick={() => onDeleteOrder(oid, ord.orderCode)}
                          aria-label={`${isEn ? 'Delete order' : 'Xóa đơn'} ${ord.orderCode}`}
                          title={`${isEn ? 'Delete order' : 'Xóa đơn'} ${ord.orderCode}`}
                        >
                          <IconTrash size={14} />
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
    </div>
  );
}
