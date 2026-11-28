import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import {
  IconCheck,
  IconEye,
  IconEyeOff,
  IconShield,
} from '../components/admin/AdminIcons.jsx';
import { api } from '../lib/api.js';
import { useDevice } from '../lib/device.jsx';
import { useTranslation } from '../lib/i18n.jsx';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stayOnLogin = searchParams.get('switch') === '1';
  const { isMobile } = useDevice();
  const { lang, setLang } = useTranslation();
  const isEn = lang === 'en';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = isEn
      ? 'Admin Sign In — WRECore Console'
      : 'Đăng nhập Quản trị — WRECore Console';
  }, [isEn]);

  useEffect(() => {
    if (stayOnLogin) return undefined;

    let cancelled = false;
    api('/api/admin/me')
      .then((res) => {
        if (!cancelled && res.ok && res.data?.loggedIn && res.data?.role === 'admin') {
          navigate('/admin', { replace: true });
        }
      })
      .catch(() => {
        /* server offline — stay on admin login */
      });

    return () => {
      cancelled = true;
    };
  }, [navigate, stayOnLogin]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setFeedback({
        type: 'error',
        text: isEn
          ? 'Please enter both your administrator username and password.'
          : 'Vui lòng nhập đầy đủ tên tài khoản và mật khẩu quản trị.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const res = await api('/api/admin/login', {
        username: cleanUser,
        password,
      });

      if (!res.ok) {
        setFeedback({
          type: 'error',
          text:
            res.data?.error ||
            (isEn
              ? 'Invalid credentials or account lacks Administrator privileges.'
              : 'Thông tin xác thực chưa chính xác hoặc tài khoản không có quyền Quản trị.'),
        });
      } else {
        setFeedback({
          type: 'success',
          text: isEn
            ? 'Authenticated successfully. Redirecting to console...'
            : 'Xác thực thành công. Đang mở bảng điều hành...',
        });
        setTimeout(() => navigate('/admin', { replace: true }), 420);
      }
    } catch {
      setFeedback({
        type: 'error',
        text: isEn
          ? 'Unable to connect to the authentication server. Please verify the backend service and try again.'
          : 'Không thể kết nối đến máy chủ xác thực. Vui lòng kiểm tra kết nối và thử lại.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="vc-page">
      {/* Minimalist Top Bar with Direct VI | EN Switcher */}
      <header
        style={{
          minHeight: '64px',
          borderBottom: '1px solid var(--border)',
          background: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            paddingInline: 'clamp(12px, 3vw, 48px)',
            paddingBlock: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <Logo href="/" size="sm" />

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <div
              className="vc-segmented"
              role="group"
              aria-label={isEn ? 'Language switcher' : 'Chuyển đổi ngôn ngữ'}
            >
              <button
                type="button"
                className={`vc-segment-btn${lang === 'vi' ? ' active' : ''}`}
                aria-pressed={lang === 'vi'}
                onClick={() => setLang('vi')}
              >
                VI
              </button>
              <button
                type="button"
                className={`vc-segment-btn${lang === 'en' ? ' active' : ''}`}
                aria-pressed={lang === 'en'}
                onClick={() => setLang('en')}
              >
                EN
              </button>
            </div>

            <Link
              to="/"
              className="vc-btn vc-btn-ghost vc-btn-sm"
              style={{ padding: isMobile ? '7px 10px' : undefined }}
            >
              {isMobile
                ? isEn
                  ? 'Store'
                  : 'Cửa hàng'
                : isEn
                ? 'Back to WRECore Store'
                : 'Về cửa hàng WRECore'}
            </Link>
          </div>
        </div>
      </header>

      <main
        className="vc-main"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(28px, 5vw, 64px) 16px',
        }}
      >
        <div
          className="vc-card"
          style={{
            width: '100%',
            maxWidth: '452px',
            padding: 'clamp(24px, 4vw, 36px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '22px',
          }}
        >
          {/* Heading Group — clean Operate hierarchy, zero eyebrow kicker */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
              }}
            >
              <h1
                className="vc-h2"
                style={{ fontSize: '1.48rem', letterSpacing: '-0.025em' }}
              >
                {isEn ? 'WRECore Admin & Analytics' : 'Quản trị & Phân tích WRECore'}
              </h1>
              <span
                aria-hidden="true"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '11px',
                  background: 'var(--accent-soft)',
                  color: 'var(--accent)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <IconShield size={20} />
              </span>
            </div>
            <p
              className="vc-text-sub"
              style={{ margin: 0, fontSize: '0.9rem', lineHeight: 1.55 }}
            >
              {isEn
                ? 'Sign in with an Administrator account to manage orders, component inventory, and technical articles directly on MongoDB.'
                : 'Đăng nhập bằng tài khoản Quản trị viên để đồng bộ đơn hàng, tồn kho linh kiện và kiểm duyệt nội dung trực tiếp trên MongoDB.'}
            </p>
          </div>

          {feedback ? (
            <div
              role="alert"
              style={{
                padding: '11px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.85rem',
                fontWeight: 500,
                lineHeight: 1.45,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '9px',
                background:
                  feedback.type === 'success'
                    ? 'var(--status-emerald-bg)'
                    : 'var(--status-rose-bg)',
                color:
                  feedback.type === 'success'
                    ? 'var(--status-emerald-text)'
                    : 'var(--status-rose-text)',
                border: `1px solid ${
                  feedback.type === 'success'
                    ? 'var(--status-emerald-border)'
                    : 'var(--status-rose-border)'
                }`,
              }}
            >
              {feedback.type === 'success' ? (
                <span style={{ marginTop: '2px', flexShrink: 0 }}>
                  <IconCheck size={16} />
                </span>
              ) : null}
              <span>{feedback.text}</span>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <div>
              <label htmlFor="admin-username" className="vc-label">
                {isEn ? 'Admin Username' : 'Tài khoản Quản trị'}
              </label>
              <input
                id="admin-username"
                type="text"
                className="vc-input"
                autoComplete="username"
                placeholder={isEn ? 'Enter admin username' : 'Nhập username quản trị'}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="vc-label">
                {isEn ? 'Password' : 'Mật khẩu'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  className="vc-input"
                  autoComplete="current-password"
                  placeholder={isEn ? 'Enter secure password' : 'Nhập mật khẩu bảo mật'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '44px' }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? isEn
                        ? 'Hide password'
                        : 'Ẩn mật khẩu'
                      : isEn
                      ? 'Show password'
                      : 'Hiện mật khẩu'
                  }
                  style={{
                    position: 'absolute',
                    right: '8px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '32px',
                    height: '32px',
                    borderRadius: '8px',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="vc-btn vc-btn-primary vc-btn-lg"
              style={{ width: '100%', marginTop: '4px' }}
            >
              {busy
                ? isEn
                  ? 'Authenticating session...'
                  : 'Đang xác thực phiên quản trị...'
                : isEn
                ? 'Sign in to Console'
                : 'Đăng nhập Quản trị'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
