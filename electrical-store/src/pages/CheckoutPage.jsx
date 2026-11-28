import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { useCart, changeQty, removeItem, clearCart } from '../lib/cart.js';
import { vnd } from '../lib/format.js';
import { useAuth } from '../lib/auth.jsx';
import { api } from '../lib/api.js';
import { useDevice } from '../lib/device.jsx';
import { useTranslation } from '../lib/i18n.jsx';
import { withImageWidth } from '../lib/imageOptimize.js';

const FREE_SHIP_THRESHOLD = 500000;
const STANDARD_SHIPPING_FEE = 30000;

const OTHER_PROVINCE_VALUE = 'Tỉnh / Thành phố khác';

const PROVINCES = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Bình Dương',
  'Đồng Nai',
  'Hải Phòng',
  'Cần Thơ',
  'Bà Rịa - Vũng Tàu',
  'Bắc Ninh',
  'Quảng Ninh',
  'Khánh Hòa',
  'Lâm Đồng',
  'Huế',
  'Nghệ An',
  'Thanh Hóa',
  OTHER_PROVINCE_VALUE,
];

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

export default function CheckoutPage() {
  const cart = useCart();
  const { user } = useAuth() || {};
  const { isMobile } = useDevice();
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const navigate = useNavigate();

  const [fullNameInput, setFullNameInput] = useState('');
  const [fullNameEdited, setFullNameEdited] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailEdited, setEmailEdited] = useState(false);

  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('TP. Hồ Chí Minh');
  const [district, setDistrict] = useState('');
  const [street, setStreet] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('BANK_TRANSFER');

  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fullName = fullNameEdited ? fullNameInput : fullNameInput || user?.username || '';
  const email = emailEdited ? emailInput : emailInput || user?.email || '';

  useEffect(() => {
    document.title = isEn
      ? 'Checkout & Invoice — WRECore Electronics'
      : 'Thanh toán đơn hàng — WRECore Electronics';
  }, [isEn]);

  const itemCount = cart.reduce((sum, item) => sum + (item.qty || 0), 0);
  const subtotal = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (item.qty || 0),
    0
  );
  const shippingFee =
    subtotal >= FREE_SHIP_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const totalAmount = subtotal + shippingFee;
  const remainingFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      setErrorMsg(
        isEn
          ? 'Your cart is empty. Please add components from the store before checking out.'
          : 'Giỏ hàng đang trống. Vui lòng chọn linh kiện tại cửa hàng trước khi tạo hóa đơn.'
      );
      return;
    }

    if (!fullName.trim() || !phone.trim() || !street.trim()) {
      setErrorMsg(
        isEn
          ? 'Please enter the recipient full name, phone number, and street delivery address.'
          : 'Vui lòng điền đầy đủ Họ tên người nhận, Số điện thoại và Địa chỉ giao hàng cụ thể.'
      );
      return;
    }

    const cleanPhone = phone.replace(/\s+/g, '');
    if (!/^(0|\+84)[35789][0-9]{8}$/.test(cleanPhone)) {
      setErrorMsg(
        isEn
          ? 'Invalid Vietnamese phone number format (example: 0912345678).'
          : 'Số điện thoại chưa đúng định dạng Việt Nam (ví dụ hợp lệ: 0912345678).'
      );
      return;
    }

    try {
      setBusy(true);

      const payload = {
        items: cart.map((item) => ({
          slug: item.slug || item.id,
          name: item.name,
          brand: item.brand || '',
          image: item.img || item.image || '',
          price: item.price,
          quantity: item.qty,
        })),
        shipping: {
          fullName: fullName.trim(),
          phone: cleanPhone,
          email: email.trim(),
          province,
          district: district.trim() || province,
          street: street.trim(),
          note: note.trim(),
        },
        paymentMethod,
      };

      const res = await api('/api/orders', {
        method: 'POST',
        body: payload,
      });

      if (!res.ok) {
        setErrorMsg(
          res.data?.error ||
            (isEn
              ? 'Unable to create the order right now. Please review your details and retry.'
              : 'Không thể khởi tạo đơn hàng lúc này. Vui lòng kiểm tra lại và thử lại.')
        );
        return;
      }

      const orderCode = res.data?.orderCode || res.data?.order?.orderCode;
      clearCart();
      navigate(`/payment/${orderCode}`);
    } catch (err) {
      setErrorMsg(
        err?.message ||
          (isEn
            ? 'Could not connect to the checkout server. Please verify your connection and retry.'
            : 'Không thể kết nối tới máy chủ thanh toán. Vui lòng kiểm tra mạng và thử lại.')
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="vc-page">
      <Navbar />

      <main className="vc-main">
        <section className="vc-section-sm">
          <div className="vc-container">
            {/* Breadcrumb */}
            <nav
              aria-label={isEn ? 'Breadcrumb' : 'Đường dẫn trang'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '0.82rem',
                color: 'var(--text-muted)',
                marginBottom: '16px',
              }}
            >
              <Link to="/" style={{ color: 'var(--text-secondary)' }}>
                {isEn ? 'Home' : 'Trang chủ'}
              </Link>
              <span>/</span>
              <Link to="/shop" style={{ color: 'var(--text-secondary)' }}>
                {isEn ? 'Products' : 'Sản phẩm'}
              </Link>
              <span>/</span>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                {isEn ? 'Checkout' : 'Thanh toán'}
              </span>
            </nav>

            {/* Page Heading */}
            <div style={{ marginBottom: '24px' }}>
              <h1 className="vc-h1" style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.15rem)' }}>
                {isEn ? 'WRECore Checkout & Invoice' : 'Thanh toán & Tạo hóa đơn WRECore'}
              </h1>
              <p className="vc-lead" style={{ marginTop: '6px' }}>
                {isEn
                  ? 'Enter your shipping details to generate an instant Napas 247 VietQR payment invoice or confirm Cash on Delivery (COD).'
                  : 'Điền địa chỉ nhận linh kiện từ kho WRECore để sinh mã QR chuyển khoản liên ngân hàng Napas 247 hoặc xác nhận giao hàng thu hộ COD.'}
              </p>
            </div>

            {cart.length === 0 ? (
              <div
                className="vc-card"
                style={{
                  maxWidth: '540px',
                  margin: '28px auto',
                  padding: '48px 28px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '16px',
                    background: 'var(--bg-muted)',
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg
                    width="28"
                    height="28"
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
                </div>

                <h2 className="vc-h3">
                  {isEn ? 'Your cart is currently empty' : 'Giỏ hàng của bạn đang trống'}
                </h2>
                <p className="vc-text-sub" style={{ margin: 0, maxWidth: '42ch', fontSize: '0.9rem' }}>
                  {isEn
                    ? 'Select microcontrollers, sensors, or bench instruments from the catalog before generating an invoice.'
                    : 'Hãy chọn các module vi điều khiển, cảm biến hoặc thiết bị phòng Lab cần thiết trước khi tiến hành tạo hóa đơn thanh toán.'}
                </p>

                <Link to="/shop" className="vc-btn vc-btn-primary" style={{ marginTop: '6px' }}>
                  <span>{isEn ? 'Browse Component Catalog' : 'Khám phá cửa hàng linh kiện'}</span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                {errorMsg ? (
                  <div
                    role="alert"
                    style={{
                      marginBottom: '20px',
                      padding: '13px 16px',
                      borderRadius: '12px',
                      background: 'var(--status-rose-bg)',
                      border: '1px solid var(--status-rose-border)',
                      color: 'var(--status-rose-text)',
                      fontSize: '0.88rem',
                      fontWeight: 500,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                    }}
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ flexShrink: 0 }}
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>{errorMsg}</span>
                  </div>
                ) : null}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile
                      ? 'minmax(0, 1fr)'
                      : 'minmax(0, 1.35fr) minmax(340px, 1fr)',
                    gap: '24px',
                    alignItems: 'start',
                  }}
                >
                  {/* LEFT COLUMN: SHIPPING DETAILS & PAYMENT METHOD */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {/* 1. Recipient & Address Card */}
                    <div className="vc-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          marginBottom: '18px',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '9px',
                            background: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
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
                          >
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                        </span>
                        <h2 className="vc-h3">
                          {isEn ? 'Recipient & Delivery Details' : 'Thông tin giao nhận linh kiện'}
                        </h2>
                      </div>

                      <div style={{ display: 'grid', gap: '16px' }}>
                        <div>
                          <label htmlFor="vc-full-name" className="vc-label">
                            {isEn ? 'Recipient Full Name' : 'Họ và tên người nhận'}{' '}
                            <span style={{ color: 'var(--status-rose-text)' }}>*</span>
                          </label>
                          <input
                            id="vc-full-name"
                            type="text"
                            className="vc-input"
                            value={fullName}
                            onChange={(e) => {
                              setFullNameEdited(true);
                              setFullNameInput(e.target.value);
                            }}
                            placeholder={isEn ? 'e.g. Nguyen Van Minh' : 'Nguyễn Văn Minh'}
                            autoComplete="name"
                            required
                          />
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                            gap: '14px',
                          }}
                        >
                          <div>
                            <label htmlFor="vc-phone" className="vc-label">
                              {isEn ? 'Phone Number' : 'Số điện thoại liên hệ'}{' '}
                              <span style={{ color: 'var(--status-rose-text)' }}>*</span>
                            </label>
                            <input
                              id="vc-phone"
                              type="tel"
                              className="vc-input vc-mono"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="0912345678"
                              autoComplete="tel"
                              required
                            />
                          </div>

                          <div>
                            <label htmlFor="vc-email" className="vc-label">
                              {isEn ? 'Email for Electronic Invoice' : 'Email nhận hóa đơn điện tử'}
                            </label>
                            <input
                              id="vc-email"
                              type="email"
                              className="vc-input"
                              value={email}
                              onChange={(e) => {
                                setEmailEdited(true);
                                setEmailInput(e.target.value);
                              }}
                              placeholder={isEn ? 'engineer@domain.com' : 'ky-su@domain.vn'}
                              autoComplete="email"
                            />
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
                            gap: '14px',
                          }}
                        >
                          <div>
                            <label htmlFor="vc-province" className="vc-label">
                              {isEn ? 'Province / City' : 'Tỉnh / Thành phố'}{' '}
                              <span style={{ color: 'var(--status-rose-text)' }}>*</span>
                            </label>
                            <select
                              id="vc-province"
                              className="vc-select"
                              value={province}
                              onChange={(e) => setProvince(e.target.value)}
                            >
                              {PROVINCES.map((prov) => (
                                <option key={prov} value={prov}>
                                  {prov === OTHER_PROVINCE_VALUE && isEn
                                    ? 'Other Province / City'
                                    : prov}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label htmlFor="vc-district" className="vc-label">
                              {isEn ? 'District / Ward' : 'Quận / Huyện / Thành phố trực thuộc'}
                            </label>
                            <input
                              id="vc-district"
                              type="text"
                              className="vc-input"
                              value={district}
                              onChange={(e) => setDistrict(e.target.value)}
                              placeholder={
                                isEn ? 'District 1, Thu Duc, Cau Giay...' : 'Quận 1, Thủ Đức, Cầu Giấy...'
                              }
                            />
                          </div>
                        </div>

                        <div>
                          <label htmlFor="vc-street" className="vc-label">
                            {isEn
                              ? 'Street Address (House No., Street, Ward)'
                              : 'Địa chỉ nhận hàng cụ thể (Số nhà, tên đường, phường/xã)'}{' '}
                            <span style={{ color: 'var(--status-rose-text)' }}>*</span>
                          </label>
                          <input
                            id="vc-street"
                            type="text"
                            className="vc-input"
                            value={street}
                            onChange={(e) => setStreet(e.target.value)}
                            placeholder={
                              isEn
                                ? '268 Ly Thuong Kiet St., Ward 14'
                                : 'Số 268 Lý Thường Kiệt, Phường 14'
                            }
                            autoComplete="street-address"
                            required
                          />
                        </div>

                        <div>
                          <label htmlFor="vc-note" className="vc-label">
                            {isEn
                              ? 'Packaging or Delivery Notes (Optional)'
                              : 'Ghi chú đóng gói hoặc giao hàng (Tùy chọn)'}
                          </label>
                          <textarea
                            id="vc-note"
                            rows={2}
                            className="vc-textarea"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder={
                              isEn
                                ? 'Business hours delivery, anti-static ESD bag request...'
                                : 'Giao giờ hành chính, xuất phiếu linh kiện kèm theo...'
                            }
                            style={{ resize: 'vertical' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* 2. Payment Method Card */}
                    <div className="vc-card">
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          marginBottom: '16px',
                        }}
                      >
                        <span
                          aria-hidden="true"
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '9px',
                            background: 'var(--accent-soft)',
                            color: 'var(--accent)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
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
                          >
                            <rect x="2" y="5" width="20" height="14" rx="2" />
                            <line x1="2" y1="10" x2="22" y2="10" />
                          </svg>
                        </span>
                        <h2 className="vc-h3">
                          {isEn ? 'Payment Method' : 'Phương thức thanh toán'}
                        </h2>
                      </div>

                      <div style={{ display: 'grid', gap: '12px' }}>
                        {/* VietQR Option */}
                        <label
                          htmlFor="pay-vietqr"
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '14px',
                            padding: '16px 18px',
                            borderRadius: '12px',
                            border:
                              paymentMethod === 'BANK_TRANSFER'
                                ? '1.5px solid var(--accent)'
                                : '1px solid var(--border)',
                            background:
                              paymentMethod === 'BANK_TRANSFER'
                                ? 'var(--accent-soft)'
                                : 'var(--bg-muted)',
                            cursor: 'pointer',
                            transition: 'border-color 0.15s ease, background-color 0.15s ease',
                          }}
                        >
                          <input
                            id="pay-vietqr"
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === 'BANK_TRANSFER'}
                            onChange={() => setPaymentMethod('BANK_TRANSFER')}
                            style={{ marginTop: '4px', accentColor: 'var(--accent)' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flexWrap: 'wrap',
                                marginBottom: '4px',
                              }}
                            >
                              <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                                {isEn
                                  ? 'Instant VietQR 24/7 Bank Transfer'
                                  : 'Chuyển khoản nhanh VietQR 24/7'}
                              </span>
                              <span className="vc-badge vc-badge-blue">
                                {isEn ? 'Recommended' : 'Khuyên dùng'}
                              </span>
                            </div>
                            <p
                              style={{
                                margin: 0,
                                fontSize: '0.84rem',
                                color: 'var(--text-secondary)',
                                lineHeight: 1.5,
                              }}
                            >
                              {isEn
                                ? 'Generates a dynamic Napas 247 QR code with exact amount and order reference. Automatically verified within seconds.'
                                : 'Sinh mã QR động chuẩn Napas 247 khớp chính xác số tiền và mã hóa đơn. Hệ thống tự động đối soát và xác nhận ngay sau vài giây.'}
                            </p>
                          </div>
                        </label>

                        {/* COD Option */}
                        <label
                          htmlFor="pay-cod"
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: '14px',
                            padding: '16px 18px',
                            borderRadius: '12px',
                            border:
                              paymentMethod === 'COD'
                                ? '1.5px solid var(--accent)'
                                : '1px solid var(--border)',
                            background:
                              paymentMethod === 'COD'
                                ? 'var(--accent-soft)'
                                : 'var(--bg-muted)',
                            cursor: 'pointer',
                            transition: 'border-color 0.15s ease, background-color 0.15s ease',
                          }}
                        >
                          <input
                            id="pay-cod"
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === 'COD'}
                            onChange={() => setPaymentMethod('COD')}
                            style={{ marginTop: '4px', accentColor: 'var(--accent)' }}
                          />
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                fontWeight: 700,
                                color: 'var(--text-primary)',
                                marginBottom: '4px',
                              }}
                            >
                              {isEn
                                ? 'Cash on Delivery (COD)'
                                : 'Thanh toán tiền mặt khi nhận hàng (COD)'}
                            </div>
                            <p
                              style={{
                                margin: 0,
                                fontSize: '0.84rem',
                                color: 'var(--text-secondary)',
                                lineHeight: 1.5,
                              }}
                            >
                              {isEn
                                ? 'Inspect your hardware parcel upon arrival and pay cash directly to the courier.'
                                : 'Kiểm tra kiện hàng linh kiện và thanh toán trực tiếp cho đơn vị vận chuyển.'}
                            </p>
                          </div>
                        </label>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN: ORDER SUMMARY */}
                  <div
                    className="vc-card"
                    style={{
                      position: isMobile ? 'static' : 'sticky',
                      top: '88px',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        paddingBottom: '14px',
                        marginBottom: '14px',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <h2 className="vc-h3">
                          {isEn ? 'Order Summary' : 'Tóm tắt đơn hàng'}
                        </h2>
                        <span className="vc-badge vc-badge-blue">
                          {isEn ? `${itemCount} pcs` : `${itemCount} sp`}
                        </span>
                      </div>
                      <Link
                        to="/shop"
                        style={{
                          fontSize: '0.82rem',
                          fontWeight: 600,
                          color: 'var(--accent)',
                        }}
                      >
                        {isEn ? 'Add items' : 'Thêm linh kiện'}
                      </Link>
                    </div>

                    {/* Free shipping threshold bar */}
                    <div
                      className="vc-card-muted"
                      style={{
                        padding: '10px 12px',
                        marginBottom: '16px',
                        fontSize: '0.8rem',
                      }}
                    >
                      {remainingFreeShip === 0 ? (
                        <span style={{ color: 'var(--status-emerald-text)', fontWeight: 600 }}>
                          {isEn
                            ? 'Qualifies for free nationwide shipping'
                            : 'Đơn hàng được miễn phí vận chuyển toàn quốc'}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {isEn ? (
                            <>
                              Add <strong className="vc-mono">{vnd(remainingFreeShip)}</strong> more
                              for free shipping
                            </>
                          ) : (
                            <>
                              Mua thêm <strong className="vc-mono">{vnd(remainingFreeShip)}</strong>{' '}
                              để được miễn phí vận chuyển
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Line items with inline quantity adjustment */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        maxHeight: '300px',
                        overflowY: 'auto',
                        marginBottom: '18px',
                        paddingRight: '2px',
                      }}
                    >
                      {cart.map((item) => {
                        const slug = item.slug || item.id;
                        const fallback =
                          PRODUCT_FALLBACK_MAP[slug] || '/assets/products/Microcontrollers.png';
                        return (
                          <div
                            key={item.id}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '12px',
                              paddingBottom: '12px',
                              borderBottom: '1px solid var(--border-subtle)',
                            }}
                          >
                            <div
                              style={{
                                width: '48px',
                                height: '48px',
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
                                src={withImageWidth(item.img || fallback, 120)}
                                alt={item.name}
                                width="38"
                                height="38"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.src = fallback;
                                }}
                                style={{ maxHeight: '100%', objectFit: 'contain' }}
                              />
                            </div>

                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div
                                style={{
                                  fontWeight: 600,
                                  fontSize: '0.86rem',
                                  color: 'var(--text-primary)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {item.name}
                              </div>

                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '8px',
                                  marginTop: '4px',
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    border: '1px solid var(--border-strong)',
                                    borderRadius: '7px',
                                    background: 'var(--bg-surface)',
                                  }}
                                >
                                  <button
                                    type="button"
                                    aria-label={
                                      isEn
                                        ? `Decrease quantity of ${item.name}`
                                        : `Giảm số lượng ${item.name}`
                                    }
                                    onClick={() => changeQty(item.id, -1)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      width: '24px',
                                      height: '22px',
                                      fontWeight: 700,
                                    }}
                                  >
                                    −
                                  </button>
                                  <span
                                    className="vc-mono"
                                    style={{
                                      minWidth: '22px',
                                      textAlign: 'center',
                                      fontSize: '0.78rem',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {item.qty}
                                  </span>
                                  <button
                                    type="button"
                                    aria-label={
                                      isEn
                                        ? `Increase quantity of ${item.name}`
                                        : `Tăng số lượng ${item.name}`
                                    }
                                    onClick={() => changeQty(item.id, 1)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      width: '24px',
                                      height: '22px',
                                      fontWeight: 700,
                                    }}
                                  >
                                    +
                                  </button>
                                </span>

                                <button
                                  type="button"
                                  aria-label={isEn ? `Remove ${item.name}` : `Xóa ${item.name}`}
                                  onClick={() => removeItem(item.id)}
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: 'var(--text-muted)',
                                    fontSize: '0.75rem',
                                    padding: '2px 4px',
                                  }}
                                >
                                  {isEn ? 'Remove' : 'Xóa'}
                                </button>
                              </div>
                            </div>

                            <div
                              className="vc-mono"
                              style={{
                                fontWeight: 700,
                                fontSize: '0.88rem',
                                color: 'var(--text-primary)',
                                flexShrink: 0,
                              }}
                            >
                              {vnd(item.price * item.qty)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Totals */}
                    <div
                      style={{
                        display: 'grid',
                        gap: '10px',
                        paddingTop: '6px',
                        marginBottom: '18px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span>{isEn ? 'Items Subtotal' : 'Tạm tính tiền hàng'}</span>
                        <span className="vc-mono" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                          {vnd(subtotal)}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '0.88rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <span>{isEn ? 'Nationwide Shipping' : 'Phí vận chuyển toàn quốc'}</span>
                        <span
                          className="vc-mono"
                          style={{
                            fontWeight: 600,
                            color:
                              shippingFee === 0
                                ? 'var(--status-emerald-text)'
                                : 'var(--text-primary)',
                          }}
                        >
                          {shippingFee === 0 ? (isEn ? 'Free' : 'Miễn phí') : vnd(shippingFee)}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'baseline',
                          paddingTop: '12px',
                          marginTop: '4px',
                          borderTop: '1px solid var(--border)',
                        }}
                      >
                        <span style={{ fontWeight: 700, fontSize: '1rem' }}>
                          {isEn ? 'Total Due' : 'Tổng thanh toán'}
                        </span>
                        <span
                          className="vc-mono"
                          style={{
                            fontSize: '1.3rem',
                            fontWeight: 800,
                            color: 'var(--accent)',
                          }}
                        >
                          {vnd(totalAmount)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={busy}
                      className="vc-btn vc-btn-primary vc-btn-lg"
                      style={{ width: '100%' }}
                    >
                      <span>
                        {busy
                          ? isEn
                            ? 'Generating invoice...'
                            : 'Đang khởi tạo hóa đơn...'
                          : paymentMethod === 'BANK_TRANSFER'
                          ? isEn
                            ? 'Create Invoice & Scan VietQR'
                            : 'Tạo hóa đơn & Quét mã VietQR'
                          : isEn
                          ? 'Confirm COD Order'
                          : 'Xác nhận đặt hàng (COD)'}
                      </span>
                      {!busy && (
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
                      )}
                    </button>

                    <div
                      style={{
                        marginTop: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        fontSize: '0.77rem',
                        color: 'var(--text-muted)',
                        textAlign: 'center',
                      }}
                    >
                      <svg
                        width="13"
                        height="13"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                      </svg>
                      <span>
                        {isEn
                          ? 'Authoritative pricing verified by WRECore & Napas 247'
                          : 'Giá linh kiện đối chiếu trực tiếp từ hệ thống WRECore & Napas 247'}
                      </span>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
