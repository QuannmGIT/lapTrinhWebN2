import { Link } from 'react-router-dom';
import Logo from './Logo.jsx';
import { useTranslation } from '../lib/i18n.jsx';
import { useAuth } from '../lib/auth.jsx';

export default function Footer({ variant = 'default', contactLine = '' }) {
  const { lang } = useTranslation();
  const { user } = useAuth() || {};
  const isEn = lang === 'en';
  const isAdmin = user?.role === 'admin';

  if (variant === 'auth') {
    return (
      <footer
        style={{
          padding: '24px 16px',
          textAlign: 'center',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
          borderTop: '1px solid var(--border)',
          background: 'var(--bg-surface)',
        }}
      >
        {isEn
          ? '© 2026 WRECore Electronics · Precision Electronic Components & Lab Instruments · support@wrecore.vn'
          : '© 2026 WRECore Electronics · Linh kiện điện tử & Thiết bị phòng Lab chuẩn xác · support@wrecore.vn'}
      </footer>
    );
  }

  return (
    <footer className="vc-footer">
      <div className="vc-container">
        <div className="vc-footer-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Logo href="/" />
            <p
              style={{
                margin: 0,
                fontSize: '0.88rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.6,
                maxWidth: '38ch',
              }}
            >
              {isEn
                ? 'Precision supplier of microcontrollers, wireless IoT modules, motion actuators, and bench instruments for engineers and engineering students.'
                : 'Hệ thống cung ứng vi điều khiển, module IoT không dây, động cơ điều khiển và thiết bị đo kiểm chuẩn xác dành cho kỹ sư và sinh viên kỹ thuật.'}
            </p>
            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              {contactLine ||
                (isEn
                  ? 'Technical support: support@wrecore.vn · 1900 6886'
                  : 'Hỗ trợ kỹ thuật: support@wrecore.vn · 1900 6886')}
            </p>
          </div>

          <div>
            <h4 style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '12px' }}>
              {isEn ? 'Core Catalog' : 'Danh mục cốt lõi'}
            </h4>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
              }}
            >
              <li>
                <Link to="/shop?category=iot">
                  {isEn ? 'IoT & Wireless' : 'IoT & Không dây'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=robotics">
                  {isEn ? 'Robotics & Motors' : 'Robotics & Động cơ'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=displays">
                  {isEn ? 'Displays & Modules' : 'Màn hình hiển thị'}
                </Link>
              </li>
              <li>
                <Link to="/shop?category=tools">
                  {isEn ? 'PSU & Soldering Tools' : 'Nguồn & Trạm hàn'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '12px' }}>
              {isEn ? 'Engineering Hub' : 'Thư viện Kỹ thuật'}
            </h4>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
              }}
            >
              <li>
                <Link to="/blog">
                  {isEn ? 'Technical Knowledge Base' : 'Thư viện kiến thức'}
                </Link>
              </li>
              <li>
                <Link to="/blog?q=ESP32">
                  {isEn ? 'ESP32 & Wireless Guides' : 'Chuyên đề ESP32 & IoT'}
                </Link>
              </li>
              <li>
                <Link to="/shop">
                  {isEn ? 'All Electronic Components' : 'Tất cả linh kiện'}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '0.86rem', fontWeight: 700, marginBottom: '12px' }}>
              {isEn ? 'Account & Orders' : 'Tài khoản & Đơn hàng'}
            </h4>
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
              }}
            >
              <li>
                <Link to="/checkout">
                  {isEn ? 'VietQR / COD Checkout' : 'Thanh toán VietQR / COD'}
                </Link>
              </li>
              <li>
                <Link to="/account">
                  {isEn ? 'Order History' : 'Lịch sử đơn hàng'}
                </Link>
              </li>
              {isAdmin ? (
                <li>
                  <Link to="/admin">
                    {isEn ? 'Analytics Console' : 'Bảng điều khiển Phân tích'}
                  </Link>
                </li>
              ) : (
                <li>
                  <Link to="/shop">
                    {isEn ? 'Browse Storefront' : 'Khám phá Cửa hàng'}
                  </Link>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div
          style={{
            marginTop: '28px',
            paddingTop: '18px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}
        >
          <span>
            {isEn
              ? '© 2026 WRECore Electronics. All rights reserved.'
              : '© 2026 WRECore Electronics. Mọi quyền được bảo lưu.'}
          </span>
          <span>
            {isEn
              ? 'support@wrecore.vn · Fast nationwide shipping · Free shipping from 500,000₫'
              : 'support@wrecore.vn · Giao nhanh toàn quốc · Miễn phí vận chuyển đơn từ 500.000₫'}
          </span>
        </div>
      </div>
    </footer>
  );
}
