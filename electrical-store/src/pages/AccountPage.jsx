import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import {
  KpiStatCard,
  CategoryBarChart,
  StructureDonutChart,
} from '../components/charts/index.js';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { buildAccountAnalytics, FALLBACK_ORDERS } from '../lib/analyticsData.js';
import { dateLabel, vnd } from '../lib/format.js';
import { useTranslation } from '../lib/i18n.jsx';

const ORDER_STATUS_META = {
  COMPLETED: { vi: 'Hoàn tất', en: 'Completed', badge: 'vc-badge-emerald' },
  CONFIRMED: { vi: 'Đã xác nhận', en: 'Confirmed', badge: 'vc-badge-blue' },
  SHIPPING: { vi: 'Đang vận chuyển', en: 'Shipping', badge: 'vc-badge-indigo' },
  PENDING: { vi: 'Chờ thanh toán', en: 'Pending Payment', badge: 'vc-badge-amber' },
  CANCELLED: { vi: 'Đã hủy', en: 'Cancelled', badge: 'vc-badge-rose' },
};

export default function AccountPage() {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const { user, ready: authReady, logout } = useAuth() || {};
  const navigate = useNavigate();

  const [orderState, setOrderState] = useState({
    orders: null,
    loadedKey: null,
  });

  const [pwForm, setPwForm] = useState({
    current: '',
    next: '',
    confirm: '',
  });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwAlert, setPwAlert] = useState({ msg: null, type: '' });

  useEffect(() => {
    document.title = isEn
      ? 'Account & Order Analytics — WRECore'
      : 'Tài khoản & Phân tích Đơn hàng — WRECore';
  }, [isEn]);

  const userKey = user?.id || user?.username || null;
  const ordersLoading = Boolean(userKey) && orderState.loadedKey !== userKey;

  useEffect(() => {
    if (!userKey) return undefined;
    let active = true;

    api('/api/orders/user/my-orders')
      .then((res) => {
        if (!active) return;
        setOrderState({
          orders: res.ok && Array.isArray(res.data) ? res.data : [],
          loadedKey: userKey,
        });
      })
      .catch(() => {
        if (!active) return;
        setOrderState({
          orders: [],
          loadedKey: userKey,
        });
      });

    return () => {
      active = false;
    };
  }, [userKey]);

  const isGuestPreview = authReady && !user;
  const liveOrders = useMemo(
    () => (userKey && Array.isArray(orderState.orders) ? orderState.orders : []),
    [userKey, orderState.orders]
  );

  // When logged in, feed real orders; when browsing in guest preview, showcase realistic reference orders
  const analytics = useMemo(
    () => buildAccountAnalytics(isGuestPreview ? FALLBACK_ORDERS : liveOrders, user, lang),
    [isGuestPreview, liveOrders, user, lang]
  );

  const displayedOrders = isGuestPreview ? FALLBACK_ORDERS : liveOrders;

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { next: '/account' } });
      return;
    }
    if (!pwForm.current || !pwForm.next) {
      setPwAlert({
        msg: isEn
          ? 'Please enter your current password and new password.'
          : 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới.',
        type: 'error',
      });
      return;
    }
    if (pwForm.next.length < 6) {
      setPwAlert({
        msg: isEn
          ? 'New password must be at least 6 characters.'
          : 'Mật khẩu mới cần tối thiểu 6 ký tự.',
        type: 'error',
      });
      return;
    }
    if (pwForm.next !== pwForm.confirm) {
      setPwAlert({
        msg: isEn
          ? 'Password confirmation does not match.'
          : 'Mật khẩu xác nhận không khớp.',
        type: 'error',
      });
      return;
    }

    setPwBusy(true);
    try {
      const res = await api('/api/auth/change-password', {
        currentPassword: pwForm.current,
        newPassword: pwForm.next,
        confirmPassword: pwForm.confirm,
      });

      if (!res.ok) {
        setPwAlert({
          msg: res.data?.error || (isEn ? 'Failed to update password' : 'Đổi mật khẩu không thành công'),
          type: 'error',
        });
      } else {
        setPwAlert({
          msg: isEn
            ? 'Password updated successfully!'
            : 'Đã cập nhật mật khẩu bảo mật thành công!',
          type: 'success',
        });
        setPwForm({ current: '', next: '', confirm: '' });
      }
    } catch {
      setPwAlert({
        msg: isEn ? 'Unable to connect to server.' : 'Không thể kết nối đến máy chủ.',
        type: 'error',
      });
    } finally {
      setPwBusy(false);
    }
  };

  const handleLogout = async () => {
    await logout?.();
    navigate('/');
  };

  return (
    <div className="vc-page">
      <Navbar />

      <main className="vc-main">
        {/* Guest Demo Preview Notice (if not signed in) */}
        {isGuestPreview ? (
          <div
            style={{
              background: 'var(--accent-soft)',
              borderBottom: '1px solid var(--accent-border)',
              padding: '12px 0',
            }}
          >
            <div
              className="vc-container"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                fontSize: '0.86rem',
              }}
            >
              <span style={{ color: 'var(--text-primary)' }}>
                {isEn ? (
                  <>
                    <strong>Account Preview Mode:</strong> Displaying sample order analytics. Sign in to sync your personal order history and security settings.
                  </>
                ) : (
                  <>
                    <strong>Chế độ xem trước Tài khoản:</strong> Đang hiển thị số liệu mua sắm mẫu. Đăng nhập để đồng bộ lịch sử đơn hàng cá nhân và quản lý bảo mật.
                  </>
                )}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link
                  to="/login"
                  state={{ next: '/account' }}
                  className="vc-btn vc-btn-primary vc-btn-sm"
                >
                  {isEn ? 'Sign in' : 'Đăng nhập'}
                </Link>
                <Link to="/signup" className="vc-btn vc-btn-secondary vc-btn-sm">
                  {isEn ? 'Create account' : 'Tạo tài khoản'}
                </Link>
              </div>
            </div>
          </div>
        ) : null}

        {/* Account Header */}
        <section
          className="vc-section-sm"
          style={{
            background: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border)',
          }}
        >
          <div className="vc-container">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '20px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '16px',
                    background: 'var(--accent-soft)',
                    border: '1px solid var(--accent-border)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.25rem',
                    fontWeight: 800,
                    flexShrink: 0,
                  }}
                  aria-hidden="true"
                >
                  {(user?.username || 'WR').slice(0, 2).toUpperCase()}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h1 className="vc-h2">
                      {user
                        ? `@${user.username}`
                        : isEn
                        ? 'WRECore Account Overview'
                        : 'Tổng quan Tài khoản WRECore'}
                    </h1>
                    <span className="vc-badge vc-badge-emerald">
                      {user?.role === 'admin'
                        ? isEn
                          ? 'Administrator'
                          : 'Quản trị viên'
                        : user
                        ? isEn
                          ? 'Verified'
                          : 'Đã xác thực'
                        : isEn
                        ? 'Sample Preview'
                        : 'Bản xem mẫu'}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                    {user?.email ||
                      (isEn
                        ? 'Track component spending, order fulfillment status, and account security'
                        : 'Theo dõi chi tiêu linh kiện, trạng thái vận đơn và cài đặt bảo mật')}
                    {user?.created_at
                      ? ` · ${isEn ? 'Joined' : 'Tham gia'} ${dateLabel(user.created_at, lang)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <Link to="/shop" className="vc-btn vc-btn-secondary vc-btn-sm">
                  {isEn ? 'Continue Shopping' : 'Tiếp tục mua linh kiện'}
                </Link>
                {user?.role === 'admin' ? (
                  <Link to="/admin" className="vc-btn vc-btn-soft vc-btn-sm">
                    {isEn ? 'Open Admin Console' : 'Mở Bảng điều khiển Admin'}
                  </Link>
                ) : null}
                {user ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="vc-btn vc-btn-danger vc-btn-sm"
                  >
                    {isEn ? 'Sign out' : 'Đăng xuất'}
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Visual Order & Spending Analytics */}
        <section
          className="vc-section-sm"
          aria-label={isEn ? 'Personal order analytics' : 'Phân tích mua sắm cá nhân'}
        >
          <div className="vc-container" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div className="vc-kpi-grid">
              {analytics.kpis.map((kpi) => (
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
                />
              ))}
            </div>

            <div className="vc-charts-grid">
              <CategoryBarChart
                title={
                  analytics.hasRealOrders || isGuestPreview
                    ? isEn
                      ? 'Monthly Component Spending'
                      : 'Chi tiêu linh kiện theo tháng'
                    : isEn
                    ? '6-Month Reference Spending'
                    : 'Biểu đồ chi tiêu tham chiếu 6 tháng'
                }
                subtitle={
                  isEn
                    ? 'Total valid order value across recent billing periods'
                    : 'Tổng giá trị đơn hàng hợp lệ qua từng kỳ thống kê'
                }
                items={analytics.spendByMonthBars}
                valueFormatter={(v) => vnd(v)}
                height={248}
              />

              <StructureDonutChart
                title={isEn ? 'Order Status Breakdown' : 'Cơ cấu trạng thái đơn hàng'}
                subtitle={
                  isEn
                    ? 'Fulfillment progress and payment reconciliation share'
                    : 'Tỷ lệ hoàn tất giao nhận và đối soát thanh toán'
                }
                centerLabel={isEn ? 'Orders' : 'Tổng đơn'}
                centerValue={
                  isEn
                    ? `${displayedOrders.length || 5} orders`
                    : `${displayedOrders.length || 5} đơn`
                }
                segments={analytics.orderStatusDonut}
                valueFormatter={(v) => (isEn ? `${v} orders` : `${v} đơn`)}
              />
            </div>
          </div>
        </section>

        {/* Order History Table + Profile & Password Security */}
        <section className="vc-section">
          <div className="vc-container" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Order History */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="vc-section-header" style={{ marginBottom: 0 }}>
                <div className="vc-section-title-group">
                  <h2 className="vc-h2">{isEn ? 'Order History' : 'Lịch sử Đơn đặt hàng'}</h2>
                  <p className="vc-section-subtitle">
                    {isEn
                      ? 'Inspect order codes, VietQR / COD payment methods, and view electronic invoices.'
                      : 'Tra cứu mã vận đơn, phương thức thanh toán VietQR / COD và xem lại hóa đơn chi tiết.'}
                  </p>
                </div>
              </div>

              {ordersLoading ? (
                <div className="vc-card-flat" style={{ padding: '32px 24px' }}>
                  <p className="vc-text-sub" style={{ margin: 0 }}>
                    {isEn ? 'Loading order history...' : 'Đang tải lịch sử đơn hàng...'}
                  </p>
                </div>
              ) : displayedOrders.length === 0 ? (
                <div
                  className="vc-card-flat"
                  style={{
                    padding: '40px 24px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '12px',
                  }}
                >
                  <h3 className="vc-h3">
                    {isEn ? 'No orders placed yet' : 'Tài khoản chưa có đơn đặt hàng nào'}
                  </h3>
                  <p className="vc-text-sub" style={{ margin: 0, maxWidth: '46ch' }}>
                    {isEn
                      ? 'Explore microcontrollers, sensors, and lab equipment to place your first order with instant VietQR reconciliation.'
                      : 'Khám phá danh mục vi điều khiển, cảm biến và trạm hàn để khởi tạo đơn hàng đầu tiên với đối soát VietQR tự động.'}
                  </p>
                  <Link to="/shop" className="vc-btn vc-btn-primary vc-btn-sm">
                    {isEn ? 'Explore Products →' : 'Khám phá Cửa hàng →'}
                  </Link>
                </div>
              ) : (
                <div className="vc-table-wrap">
                  <table className="vc-table">
                    <thead>
                      <tr>
                        <th>{isEn ? 'Order Code' : 'Mã đơn hàng'}</th>
                        <th>{isEn ? 'Date' : 'Ngày tạo'}</th>
                        <th>{isEn ? 'Components' : 'Danh sách linh kiện'}</th>
                        <th>{isEn ? 'Payment' : 'Thanh toán'}</th>
                        <th>{isEn ? 'Status' : 'Trạng thái'}</th>
                        <th style={{ textAlign: 'right' }}>{isEn ? 'Total' : 'Tổng tiền'}</th>
                        <th style={{ textAlign: 'right' }}>{isEn ? 'Invoice' : 'Chi tiết'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedOrders.map((ord) => {
                        const st = ORDER_STATUS_META[ord.status] || {
                          vi: ord.status || 'Đang xử lý',
                          en: ord.status || 'Processing',
                          badge: 'vc-badge-slate',
                        };
                        const itemSummary = Array.isArray(ord.items)
                          ? ord.items
                              .map((it) => `${it.name} (×${it.quantity || it.qty || 1})`)
                              .join(', ')
                          : `${ord.itemCount || 1} ${isEn ? 'items' : 'sản phẩm'}`;

                        return (
                          <tr key={ord._id || ord.orderCode}>
                            <td className="vc-mono" style={{ fontWeight: 700 }}>
                              {ord.orderCode}
                            </td>
                            <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                              {dateLabel(ord.createdAt, lang)}
                            </td>
                            <td
                              style={{
                                maxWidth: '300px',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                color: 'var(--text-secondary)',
                              }}
                              title={itemSummary}
                            >
                              {itemSummary}
                            </td>
                            <td>
                              <span className="vc-badge vc-badge-slate">
                                {ord.paymentMethod === 'COD' ? 'COD' : 'VietQR'}
                              </span>
                            </td>
                            <td>
                              <span className={`vc-badge ${st.badge}`}>
                                {isEn ? st.en : st.vi}
                              </span>
                            </td>
                            <td
                              className="vc-mono"
                              style={{ textAlign: 'right', fontWeight: 700 }}
                            >
                              {vnd(ord.totalAmount)}
                            </td>
                            <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                              {isGuestPreview ? (
                                <Link
                                  to="/shop"
                                  className="vc-btn vc-btn-ghost vc-btn-sm"
                                >
                                  {isEn ? 'Shop items' : 'Đặt tương tự'}
                                </Link>
                              ) : (
                                <Link
                                  to={`/invoice/${ord.orderCode}`}
                                  className="vc-btn vc-btn-soft vc-btn-sm"
                                >
                                  {isEn ? 'Invoice →' : 'Hóa đơn →'}
                                </Link>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Profile Details & Password Security Grid */}
            <div className="vc-grid-2">
              <div
                className="vc-card-flat"
                style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '18px' }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <h2 className="vc-h3">
                    {isEn ? 'Member Profile Details' : 'Thông tin Hồ sơ Thành viên'}
                  </h2>
                  <div
                    className="vc-card-muted"
                    style={{ display: 'grid', gap: '10px', fontSize: '0.88rem' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {isEn ? 'Username' : 'Tên tài khoản'}
                      </span>
                      <strong className="vc-mono">
                        {user?.username || (isEn ? 'guest_preview' : 'khach_xem_truoc')}
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {isEn ? 'Email Address' : 'Địa chỉ Email'}
                      </span>
                      <span>{user?.email || (isEn ? 'Not signed in' : 'Chưa đăng nhập')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {isEn ? 'Role' : 'Phân quyền'}
                      </span>
                      <span>
                        {user?.role === 'admin'
                          ? isEn
                            ? 'System Administrator'
                            : 'Quản trị hệ thống'
                          : isEn
                          ? 'Verified Customer'
                          : 'Khách hàng thành viên'}
                      </span>
                    </div>
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
                  {isEn
                    ? 'Orders placed while signed in are automatically linked to your account for digital warranty and instant invoice lookup.'
                    : 'Mọi đơn hàng khởi tạo khi đang đăng nhập sẽ tự động gắn với hồ sơ của bạn để đối soát bảo hành điện tử nhanh chóng.'}
                </p>
              </div>

              <div className="vc-card-flat" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <h2 className="vc-h3">
                    {isEn ? 'Security & Password' : 'Bảo mật & Đổi mật khẩu'}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {isEn
                      ? 'Update your password periodically to protect your order history and shipping details.'
                      : 'Cập nhật mật khẩu định kỳ để bảo vệ lịch sử mua hàng và thông tin giao nhận.'}
                  </p>
                </div>

                {pwAlert.msg ? (
                  <div
                    role="alert"
                    style={{
                      padding: '10px 14px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      fontWeight: 500,
                      background:
                        pwAlert.type === 'success'
                          ? 'var(--status-emerald-bg)'
                          : 'var(--status-rose-bg)',
                      color:
                        pwAlert.type === 'success'
                          ? 'var(--status-emerald-text)'
                          : 'var(--status-rose-text)',
                      border: `1px solid ${
                        pwAlert.type === 'success'
                          ? 'var(--status-emerald-border)'
                          : 'var(--status-rose-border)'
                      }`,
                    }}
                  >
                    {pwAlert.msg}
                  </div>
                ) : null}

                <form
                  onSubmit={handlePasswordSubmit}
                  noValidate
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <div>
                    <label htmlFor="vc-pw-current" className="vc-label">
                      {isEn ? 'Current Password' : 'Mật khẩu hiện tại'}
                    </label>
                    <input
                      id="vc-pw-current"
                      type="password"
                      className="vc-input"
                      value={pwForm.current}
                      onChange={(e) => setPwForm({ ...pwForm, current: e.target.value })}
                      placeholder={isEn ? 'Enter current password' : 'Nhập mật khẩu đang dùng'}
                      autoComplete="current-password"
                      disabled={isGuestPreview}
                      required
                    />
                  </div>

                  <div className="vc-grid-2" style={{ gap: '12px' }}>
                    <div>
                      <label htmlFor="vc-pw-next" className="vc-label">
                        {isEn ? 'New Password' : 'Mật khẩu mới'}
                      </label>
                      <input
                        id="vc-pw-next"
                        type="password"
                        className="vc-input"
                        value={pwForm.next}
                        onChange={(e) => setPwForm({ ...pwForm, next: e.target.value })}
                        placeholder={isEn ? 'Min 6 characters' : 'Tối thiểu 6 ký tự'}
                        autoComplete="new-password"
                        disabled={isGuestPreview}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="vc-pw-confirm" className="vc-label">
                        {isEn ? 'Confirm New Password' : 'Xác nhận mật khẩu'}
                      </label>
                      <input
                        id="vc-pw-confirm"
                        type="password"
                        className="vc-input"
                        value={pwForm.confirm}
                        onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })}
                        placeholder={isEn ? 'Repeat new password' : 'Nhập lại mật khẩu mới'}
                        autoComplete="new-password"
                        disabled={isGuestPreview}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ paddingTop: '4px' }}>
                    <button
                      type="submit"
                      className="vc-btn vc-btn-primary"
                      disabled={pwBusy}
                    >
                      {isGuestPreview
                        ? isEn
                          ? 'Sign in to change password'
                          : 'Đăng nhập để đổi mật khẩu'
                        : pwBusy
                        ? isEn
                          ? 'Updating...'
                          : 'Đang cập nhật...'
                        : isEn
                        ? 'Update password'
                        : 'Cập nhật mật khẩu'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
