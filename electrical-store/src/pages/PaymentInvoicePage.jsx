import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { vnd } from '../lib/format.js';
import { api } from '../lib/api.js';
import { useDevice } from '../lib/device.jsx';
import { useTranslation } from '../lib/i18n.jsx';
import { withImageWidth } from '../lib/imageOptimize.js';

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

export default function PaymentInvoicePage() {
  const { orderCode } = useParams();
  const { isMobile } = useDevice();
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const dateLocale = isEn ? 'en-US' : 'vi-VN';

  const [invoiceState, setInvoiceState] = useState({
    doneCode: null,
    order: null,
    bankConfig: null,
    qrImageUrl: '',
    gatewayConfigured: false,
    errorMsg: '',
  });
  const [copiedKey, setCopiedKey] = useState(null);
  const [checkingNow, setCheckingNow] = useState(false);
  const [lastCheckedTime, setLastCheckedTime] = useState('');

  const loading = Boolean(orderCode) && invoiceState.doneCode !== orderCode;
  const { order, bankConfig, qrImageUrl, gatewayConfigured, errorMsg } = invoiceState;
  const isPaid = order?.paymentStatus === 'PAID';
  const isCancelled = order?.status === 'CANCELLED';
  const isOrderSettled = isPaid || isCancelled;

  useEffect(() => {
    document.title = isEn
      ? `Invoice ${orderCode || ''} — WRECore Electronics`
      : `Hóa đơn ${orderCode || ''} — WRECore Electronics`;
  }, [orderCode, isEn]);

  // Load order details & VietQR payload
  useEffect(() => {
    if (!orderCode) return undefined;

    let cancelled = false;

    api(`/api/orders/${orderCode}`)
      .then(async (res) => {
        if (cancelled) return;
        if (!res.ok || !res.data?.order) {
          setInvoiceState({
            doneCode: orderCode,
            order: null,
            bankConfig: null,
            qrImageUrl: '',
            gatewayConfigured: false,
            errorMsg: res.data?.error || '',
          });
          return;
        }

        const ord = res.data.order;
        const fallbackQr =
          res.data.vietqrUrl ||
          `https://img.vietqr.io/image/MB-33669917012007-compact2.png?amount=${ord.totalAmount}&addInfo=${encodeURIComponent(ord.orderCode)}&accountName=NGO%20MINH%20QUAN`;

        setInvoiceState({
          doneCode: orderCode,
          order: ord,
          bankConfig: res.data.bankConfig || null,
          qrImageUrl: fallbackQr,
          gatewayConfigured: Boolean(res.data.gatewayConfigured),
          errorMsg: '',
        });

        try {
          const qrRes = await api('/api/orders/vietqr/generate', {
            method: 'POST',
            body: {
              amount: ord.totalAmount,
              orderCode: ord.orderCode,
            },
          });
          const bestQr = qrRes.data?.qrDataURL || qrRes.data?.directImageUrl;
          if (!cancelled && qrRes.ok && bestQr) {
            setInvoiceState((prev) =>
              prev.doneCode === orderCode ? { ...prev, qrImageUrl: bestQr } : prev
            );
          }
        } catch {
          // Direct VietQR fallback image already displayed
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setInvoiceState({
            doneCode: orderCode,
            order: null,
            bankConfig: null,
            qrImageUrl: '',
            gatewayConfigured: false,
            errorMsg: err?.message || '',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [orderCode]);

  // Real-time payment verification polling
  const runAutoPaymentCheck = useCallback(
    async (signal) => {
      if (!orderCode) return;
      try {
        setCheckingNow(true);
        const res = await api(`/api/orders/${orderCode}/check-payment`, undefined, signal);
        if (res.ok && res.data) {
          setLastCheckedTime(
            new Date().toLocaleTimeString(dateLocale, {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })
          );
          setInvoiceState((prev) => {
            if (prev.doneCode !== orderCode) return prev;
            const nextOrder = res.data.order || prev.order;
            const paidFlag = Boolean(res.data.paid || res.data.paymentStatus === 'PAID');
            return {
              ...prev,
              gatewayConfigured:
                res.data.gatewayConfigured !== undefined
                  ? Boolean(res.data.gatewayConfigured)
                  : prev.gatewayConfigured,
              order:
                nextOrder && paidFlag && nextOrder.paymentStatus !== 'PAID'
                  ? { ...nextOrder, paymentStatus: 'PAID' }
                  : nextOrder,
            };
          });
        }
      } catch {
        // Ignore transient network errors during background polling
      } finally {
        setCheckingNow(false);
      }
    },
    [orderCode, dateLocale]
  );

  useEffect(() => {
    if (!orderCode || loading || !order || isOrderSettled) return undefined;

    const controller = new AbortController();
    const initialTimer = setTimeout(() => {
      runAutoPaymentCheck(controller.signal);
    }, 1200);

    const intervalId = setInterval(() => {
      runAutoPaymentCheck(controller.signal);
    }, 3000);

    return () => {
      controller.abort();
      clearTimeout(initialTimer);
      clearInterval(intervalId);
    };
  }, [orderCode, loading, order, isOrderSettled, runAutoPaymentCheck]);

  const handleCopy = (value, key) => {
    if (!value) return;
    navigator.clipboard?.writeText(String(value));
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((curr) => (curr === key ? null : curr)), 2000);
  };

  const handleDownloadQR = () => {
    if (!qrImageUrl) return;
    const link = document.createElement('a');
    link.href = qrImageUrl;
    link.download = `VietQR_${orderCode}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const accountNo = bankConfig?.accountNo || '33669917012007';
  const accountName = bankConfig?.accountName || 'NGO MINH QUAN';
  const bankName = bankConfig?.bankName || (isEn ? 'MB Bank' : 'MB Bank (Quân Đội)');
  const itemTotalCount = order?.itemCount || order?.items?.length || 0;

  return (
    <div className="vc-page">
      <style>{`
        @keyframes vcSpinRing {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes vcStatusPulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.45; transform: scale(0.84); }
        }
        @media print {
          .vc-navbar, .vc-footer, .vc-mobile-bottom-nav, .vc-no-print {
            display: none !important;
          }
          body, .vc-page {
            background: #FFFFFF !important;
          }
        }
      `}</style>

      <Navbar />

      <main className="vc-main">
        <section className="vc-section-sm">
          <div className="vc-container">
            {/* Breadcrumb */}
            <nav
              aria-label={isEn ? 'Breadcrumb' : 'Đường dẫn trang'}
              className="vc-no-print"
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
                {isEn ? 'Electronic Invoice' : 'Hóa đơn điện tử'}
              </span>
            </nav>

            {loading ? (
              <div
                className="vc-card"
                role="status"
                style={{
                  maxWidth: '520px',
                  margin: '40px auto',
                  padding: '48px 24px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    border: '3px solid var(--border)',
                    borderTopColor: 'var(--accent)',
                    animation: 'vcSpinRing 0.9s linear infinite',
                  }}
                />
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {isEn
                    ? 'Loading invoice & generating VietQR code...'
                    : 'Đang tải hóa đơn & khởi tạo mã VietQR...'}
                </div>
              </div>
            ) : errorMsg || !order ? (
              <div
                className="vc-card"
                style={{
                  maxWidth: '520px',
                  margin: '40px auto',
                  padding: '44px 28px',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    width: '52px',
                    height: '52px',
                    borderRadius: '14px',
                    background: 'var(--status-rose-bg)',
                    color: 'var(--status-rose-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                </div>
                <h1 className="vc-h3">
                  {errorMsg || (isEn ? 'Invoice not found' : 'Không tìm thấy hóa đơn')}
                </h1>
                <p className="vc-text-sub" style={{ margin: 0, fontSize: '0.88rem' }}>
                  {isEn
                    ? 'Please verify the order reference code or return to the catalog to place a new order.'
                    : 'Vui lòng kiểm tra lại mã đơn hàng hoặc quay về cửa hàng để đặt đơn mới.'}
                </p>
                <Link to="/shop" className="vc-btn vc-btn-primary vc-btn-sm">
                  {isEn ? 'Back to Catalog' : 'Quay lại cửa hàng'}
                </Link>
              </div>
            ) : (
              <>
                {/* INVOICE HEADER CARD */}
                <div
                  className="vc-card"
                  style={{
                    marginBottom: '22px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <h1
                        className="vc-mono"
                        style={{
                          fontSize: 'clamp(1.3rem, 2.4vw, 1.65rem)',
                          fontWeight: 800,
                          letterSpacing: '-0.01em',
                          margin: 0,
                        }}
                      >
                        {order.orderCode}
                      </h1>
                      <span className="vc-badge vc-badge-slate">
                        {order.paymentMethod === 'COD'
                          ? isEn
                            ? 'COD'
                            : 'Thu hộ COD'
                          : 'VietQR 24/7'}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: '4px 0 0',
                        fontSize: '0.83rem',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {isEn
                        ? `WRECore Electronic Invoice · Created ${new Date(order.createdAt).toLocaleString(dateLocale)}`
                        : `Hóa đơn điện tử WRECore · Khởi tạo lúc ${new Date(order.createdAt).toLocaleString(dateLocale)}`}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    {isPaid ? (
                      <span
                        className="vc-badge vc-badge-emerald"
                        style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        <span>{isEn ? 'Paid' : 'Đã thanh toán'}</span>
                      </span>
                    ) : isCancelled ? (
                      <span
                        className="vc-badge vc-badge-rose"
                        style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                      >
                        {isEn ? 'Order Cancelled' : 'Đã hủy đơn'}
                      </span>
                    ) : (
                      <span
                        className="vc-badge vc-badge-amber"
                        style={{ padding: '6px 14px', fontSize: '0.82rem' }}
                      >
                        <span
                          style={{
                            width: '7px',
                            height: '7px',
                            borderRadius: '50%',
                            backgroundColor: 'currentColor',
                            animation: 'vcStatusPulse 1.4s ease-in-out infinite',
                          }}
                        />
                        <span>
                          {isEn
                            ? 'Awaiting Transfer (Auto-Verify)'
                            : 'Đang chờ chuyển khoản (Tự động đối soát)'}
                        </span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="vc-btn vc-btn-secondary vc-btn-sm vc-no-print"
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <polyline points="6 9 6 2 18 2 18 9" />
                        <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                        <rect x="6" y="14" width="12" height="8" />
                      </svg>
                      <span>{isEn ? 'Print Invoice' : 'In hóa đơn'}</span>
                    </button>
                  </div>
                </div>

                {/* MAIN 2-COLUMN BODY */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: isMobile
                      ? 'minmax(0, 1fr)'
                      : 'minmax(0, 1.05fr) minmax(0, 1fr)',
                    gap: '24px',
                    alignItems: 'start',
                  }}
                >
                  {/* LEFT CARD: VIETQR CODE & REAL-TIME POLLING */}
                  <div className="vc-card">
                    <div style={{ textAlign: 'center', marginBottom: '18px' }}>
                      <h2 className="vc-h3">
                        {isEn ? 'Scan Napas 247 VietQR' : 'Quét mã VietQR Napas 247'}
                      </h2>
                      <p
                        style={{
                          margin: '5px 0 0',
                          fontSize: '0.84rem',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {isEn
                          ? 'Open any mobile banking app or MoMo to scan — amount and memo are pre-filled'
                          : 'Mở ứng dụng Ngân hàng hoặc MoMo để quét mã — số tiền và nội dung đã điền sẵn'}
                      </p>
                    </div>

                    {/* QR Frame */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '20px',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          maxWidth: '290px',
                          padding: '14px',
                          borderRadius: '16px',
                          background: '#FFFFFF',
                          border: '1.5px solid var(--accent-border)',
                          boxShadow: 'var(--shadow-sm)',
                        }}
                      >
                        {qrImageUrl ? (
                          <img
                            src={qrImageUrl}
                            alt={
                              isEn
                                ? `VietQR payment code for ${order.orderCode}`
                                : `Mã thanh toán VietQR cho đơn ${order.orderCode}`
                            }
                            style={{
                              width: '100%',
                              height: 'auto',
                              borderRadius: '10px',
                              display: 'block',
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              padding: '56px 16px',
                              textAlign: 'center',
                              color: 'var(--text-muted)',
                              fontSize: '0.85rem',
                            }}
                          >
                            {isEn ? 'Generating QR image...' : 'Đang tạo ảnh mã QR...'}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadQR}
                        className="vc-btn vc-btn-soft vc-btn-sm vc-no-print"
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        <span>{isEn ? 'Download QR Image' : 'Tải ảnh mã QR'}</span>
                      </button>
                    </div>

                    {/* Bank Transfer Copyable Fields */}
                    <div
                      className="vc-card-muted"
                      style={{
                        display: 'grid',
                        gap: '11px',
                        fontSize: '0.85rem',
                        marginBottom: '14px',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {isEn ? 'Beneficiary Bank' : 'Ngân hàng thụ hưởng'}
                        </span>
                        <strong style={{ color: 'var(--text-primary)' }}>{bankName}</strong>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {isEn ? 'Account Holder' : 'Chủ tài khoản'}
                        </span>
                        <strong className="vc-mono" style={{ color: 'var(--text-primary)' }}>
                          {accountName}
                        </strong>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {isEn ? 'Account Number' : 'Số tài khoản'}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <strong className="vc-mono" style={{ color: 'var(--accent)' }}>
                            {accountNo}
                          </strong>
                          <button
                            type="button"
                            onClick={() => handleCopy(accountNo, 'acc')}
                            className={`vc-btn vc-btn-sm vc-no-print ${
                              copiedKey === 'acc' ? 'vc-btn-primary' : 'vc-btn-secondary'
                            }`}
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          >
                            {copiedKey === 'acc'
                              ? isEn
                                ? 'Copied'
                                : 'Đã chép'
                              : isEn
                              ? 'Copy'
                              : 'Sao chép'}
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <span style={{ color: 'var(--text-secondary)' }}>
                          {isEn ? 'Transfer Amount' : 'Số tiền chuyển'}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <strong
                            className="vc-mono"
                            style={{ color: 'var(--status-emerald-text)', fontSize: '0.96rem' }}
                          >
                            {vnd(order.totalAmount)}
                          </strong>
                          <button
                            type="button"
                            onClick={() => handleCopy(order.totalAmount, 'amt')}
                            className={`vc-btn vc-btn-sm vc-no-print ${
                              copiedKey === 'amt' ? 'vc-btn-primary' : 'vc-btn-secondary'
                            }`}
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          >
                            {copiedKey === 'amt'
                              ? isEn
                                ? 'Copied'
                                : 'Đã chép'
                              : isEn
                              ? 'Copy'
                              : 'Sao chép'}
                          </button>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '8px',
                          paddingTop: '10px',
                          borderTop: '1px solid var(--border)',
                        }}
                      >
                        <span style={{ color: 'var(--status-amber-text)', fontWeight: 600 }}>
                          {isEn ? 'Transfer Memo' : 'Nội dung chuyển khoản'}
                        </span>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                          <strong
                            className="vc-mono"
                            style={{ color: 'var(--status-amber-text)', fontSize: '0.94rem' }}
                          >
                            {order.orderCode}
                          </strong>
                          <button
                            type="button"
                            onClick={() => handleCopy(order.orderCode, 'code')}
                            className={`vc-btn vc-btn-sm vc-no-print ${
                              copiedKey === 'code' ? 'vc-btn-primary' : 'vc-btn-secondary'
                            }`}
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          >
                            {copiedKey === 'code'
                              ? isEn
                                ? 'Copied'
                                : 'Đã chép'
                              : isEn
                              ? 'Copy'
                              : 'Sao chép'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Transfer Memo Guidance */}
                    <div
                      style={{
                        padding: '11px 14px',
                        borderRadius: '10px',
                        background: 'var(--status-amber-bg)',
                        border: '1px solid var(--status-amber-border)',
                        color: 'var(--status-amber-text)',
                        fontSize: '0.8rem',
                        lineHeight: 1.5,
                        marginBottom: '14px',
                      }}
                    >
                      {isEn ? (
                        <>
                          Keep the exact transfer memo{' '}
                          <strong className="vc-mono">{order.orderCode}</strong> and amount{' '}
                          <strong className="vc-mono">{vnd(order.totalAmount)}</strong> for instant
                          automated reconciliation.
                        </>
                      ) : (
                        <>
                          Giữ nguyên nội dung chuyển khoản{' '}
                          <strong className="vc-mono">{order.orderCode}</strong> và đúng số tiền{' '}
                          <strong className="vc-mono">{vnd(order.totalAmount)}</strong> để hệ thống
                          đối soát tự động chính xác.
                        </>
                      )}
                    </div>

                    {/* Real-time Auto-Check Status Box */}
                    {isPaid ? (
                      <div
                        role="status"
                        style={{
                          padding: '14px 16px',
                          borderRadius: '12px',
                          background: 'var(--status-emerald-bg)',
                          border: '1px solid var(--status-emerald-border)',
                          color: 'var(--status-emerald-text)',
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: '0.92rem', marginBottom: '4px' }}>
                          {isEn ? 'Payment verified automatically' : 'Đã xác nhận thanh toán thành công'}
                        </div>
                        <p style={{ margin: 0, fontSize: '0.82rem', lineHeight: 1.5 }}>
                          {isEn ? (
                            <>
                              WRECore has confirmed payment for invoice{' '}
                              <strong className="vc-mono">{order.orderCode}</strong>. Your components
                              are now being prepared for dispatch.
                            </>
                          ) : (
                            <>
                              Hệ thống WRECore đã ghi nhận giao dịch cho hóa đơn{' '}
                              <strong className="vc-mono">{order.orderCode}</strong>. Đơn hàng của
                              bạn đang được chuẩn bị xuất kho.
                            </>
                          )}
                        </p>
                        {order.paymentInfo?.transactionId ? (
                          <div
                            className="vc-mono"
                            style={{ marginTop: '6px', fontSize: '0.76rem' }}
                          >
                            {isEn ? 'Ref ID:' : 'Mã tham chiếu GD:'} {order.paymentInfo.transactionId}
                            {order.paymentInfo.gateway ? ` · ${order.paymentInfo.gateway}` : ''}
                          </div>
                        ) : null}
                      </div>
                    ) : isCancelled ? (
                      <div
                        style={{
                          padding: '14px 16px',
                          borderRadius: '12px',
                          background: 'var(--status-rose-bg)',
                          border: '1px solid var(--status-rose-border)',
                          color: 'var(--status-rose-text)',
                          fontSize: '0.86rem',
                          fontWeight: 600,
                        }}
                      >
                        {isEn
                          ? 'Order cancelled — Automated payment verification has stopped.'
                          : 'Đơn hàng đã hủy — Hệ thống đã dừng chu kỳ kiểm tra thanh toán tự động.'}
                      </div>
                    ) : (
                      <div
                        className="vc-no-print"
                        style={{
                          padding: '14px 16px',
                          borderRadius: '12px',
                          background: 'var(--status-blue-bg)',
                          border: '1px solid var(--status-blue-border)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div
                            aria-hidden="true"
                            style={{
                              width: '20px',
                              height: '20px',
                              borderRadius: '50%',
                              border: '2.5px solid var(--accent-border)',
                              borderTopColor: 'var(--accent)',
                              animation: 'vcSpinRing 0.95s linear infinite',
                              flexShrink: 0,
                            }}
                          />
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                fontWeight: 700,
                                fontSize: '0.86rem',
                                color: 'var(--status-blue-text)',
                              }}
                            >
                              {isEn
                                ? 'Verifying bank transfer automatically 24/7...'
                                : 'Đang tự động đối soát giao dịch 24/7...'}
                            </div>
                            <p
                              style={{
                                margin: '2px 0 0',
                                fontSize: '0.79rem',
                                color: 'var(--text-secondary)',
                                lineHeight: 1.45,
                              }}
                            >
                              {order.paymentMethod === 'COD'
                                ? isEn
                                  ? 'COD Order: You may pay cash upon delivery or scan the VietQR code above to prepay now.'
                                  : 'Đơn COD: Bạn có thể thanh toán khi nhận hàng hoặc quét mã VietQR phía trên để thanh toán trước.'
                                : isEn
                                ? 'Status updates automatically to Paid within seconds of bank confirmation.'
                                : 'Trang sẽ tự động chuyển sang trạng thái Đã thanh toán ngay khi ngân hàng xác nhận.'}
                            </p>
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: '10px',
                            paddingTop: '10px',
                            borderTop: '1px solid var(--status-blue-border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '8px',
                            flexWrap: 'wrap',
                            fontSize: '0.75rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <span>
                            {isEn ? 'Polling every 3s' : 'Chu kỳ 3 giây/lần'}
                            {lastCheckedTime
                              ? isEn
                                ? ` · Checked at ${lastCheckedTime}`
                                : ` · Đối soát lúc ${lastCheckedTime}`
                              : ''}
                            {gatewayConfigured
                              ? isEn
                                ? ' · Auto-API'
                                : ' · Cổng Auto-API'
                              : ' · Webhook 24/7'}
                          </span>

                          <button
                            type="button"
                            disabled={checkingNow}
                            onClick={() => runAutoPaymentCheck()}
                            className="vc-btn vc-btn-secondary vc-btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.74rem' }}
                          >
                            {checkingNow
                              ? isEn
                                ? 'Checking...'
                                : 'Đang kiểm tra...'
                              : isEn
                              ? 'Check now'
                              : 'Kiểm tra ngay'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* RIGHT CARD: ITEMIZED ORDER & SHIPPING SUMMARY */}
                  <div className="vc-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        paddingBottom: '14px',
                        marginBottom: '16px',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <h2 className="vc-h3">
                        {isEn ? 'Order Item Breakdown' : 'Chi tiết hóa đơn linh kiện'}
                      </h2>
                      <span className="vc-badge vc-badge-blue">
                        {isEn ? `${itemTotalCount} pcs` : `${itemTotalCount} sp`}
                      </span>
                    </div>

                    {/* Shipping Recipient Box */}
                    {order.shipping ? (
                      <div
                        className="vc-card-muted"
                        style={{
                          display: 'grid',
                          gap: '7px',
                          fontSize: '0.84rem',
                          marginBottom: '18px',
                        }}
                      >
                        <div>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {isEn ? 'Recipient: ' : 'Người nhận: '}
                          </span>
                          <strong style={{ color: 'var(--text-primary)' }}>
                            {order.shipping.fullName}
                          </strong>{' '}
                          · <span className="vc-mono">{order.shipping.phone}</span>
                        </div>
                        {order.shipping.email ? (
                          <div>
                            <span style={{ color: 'var(--text-secondary)' }}>Email: </span>
                            <span style={{ color: 'var(--text-primary)' }}>
                              {order.shipping.email}
                            </span>
                          </div>
                        ) : null}
                        <div>
                          <span style={{ color: 'var(--text-secondary)' }}>
                            {isEn ? 'Delivery address: ' : 'Địa chỉ giao: '}
                          </span>
                          <span style={{ color: 'var(--text-primary)' }}>
                            {[
                              order.shipping.street,
                              order.shipping.district,
                              order.shipping.province,
                            ]
                              .filter(Boolean)
                              .join(', ')}
                          </span>
                        </div>
                        {order.shipping.note ? (
                          <div>
                            <span style={{ color: 'var(--text-secondary)' }}>
                              {isEn ? 'Note: ' : 'Ghi chú: '}
                            </span>
                            <span style={{ color: 'var(--status-amber-text)', fontWeight: 600 }}>
                              {order.shipping.note}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    {/* Ordered Hardware Items */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px',
                        marginBottom: '18px',
                      }}
                    >
                      {(order.items || []).map((item, idx) => {
                        const slug = item.slug || '';
                        const fallback =
                          PRODUCT_FALLBACK_MAP[slug] || '/assets/products/Microcontrollers.png';
                        return (
                          <div
                            key={`${slug || item.name}-${idx}`}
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
                                width: '46px',
                                height: '46px',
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
                                src={withImageWidth(item.image || fallback, 120)}
                                alt={item.name}
                                width="36"
                                height="36"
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
                                  fontSize: '0.88rem',
                                  color: 'var(--text-primary)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {item.name}
                              </div>
                              <div
                                className="vc-mono"
                                style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}
                              >
                                {vnd(item.price)} × {item.quantity}
                              </div>
                            </div>

                            <div
                              className="vc-mono"
                              style={{
                                fontWeight: 700,
                                fontSize: '0.9rem',
                                color: 'var(--text-primary)',
                                flexShrink: 0,
                              }}
                            >
                              {vnd((Number(item.price) || 0) * (Number(item.quantity) || 1))}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Financial Summary */}
                    <div style={{ display: 'grid', gap: '10px', paddingTop: '4px' }}>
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
                          {vnd(order.subtotal)}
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
                        <span>{isEn ? 'Shipping Fee' : 'Phí vận chuyển'}</span>
                        <span
                          className="vc-mono"
                          style={{
                            fontWeight: 600,
                            color:
                              order.shippingFee === 0
                                ? 'var(--status-emerald-text)'
                                : 'var(--text-primary)',
                          }}
                        >
                          {order.shippingFee === 0
                            ? isEn
                              ? 'Free'
                              : 'Miễn phí'
                            : vnd(order.shippingFee)}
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
                        <span style={{ fontWeight: 700, fontSize: '1.02rem' }}>
                          {isEn ? 'Total Amount' : 'Tổng tiền thanh toán'}
                        </span>
                        <span
                          className="vc-mono"
                          style={{
                            fontSize: '1.32rem',
                            fontWeight: 800,
                            color: 'var(--accent)',
                          }}
                        >
                          {vnd(order.totalAmount)}
                        </span>
                      </div>
                    </div>

                    {/* Action Links */}
                    <div
                      className="vc-no-print"
                      style={{
                        display: 'flex',
                        gap: '12px',
                        marginTop: '24px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <Link
                        to="/shop"
                        className="vc-btn vc-btn-secondary"
                        style={{ flex: '1 1 160px' }}
                      >
                        {isEn ? 'Continue Shopping' : 'Tiếp tục mua sắm'}
                      </Link>
                      <Link
                        to="/account"
                        className="vc-btn vc-btn-primary"
                        style={{ flex: '1 1 160px' }}
                      >
                        {isEn ? 'Track Orders' : 'Theo dõi đơn hàng'}
                      </Link>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
