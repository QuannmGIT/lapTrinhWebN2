import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useTranslation } from '../lib/i18n.jsx';

export default function SignupPage() {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const { setUser } = useAuth() || {};
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alertState, setAlertState] = useState({ msg: null, type: '' });

  const [googleClientId, setGoogleClientId] = useState('');
  const tokenClientRef = useRef(null);

  const showAlert = useCallback((msg, type) => {
    setAlertState({ msg, type });
  }, []);

  const completeGoogleSignup = useCallback(
    async (payload) => {
      setBusy(true);
      try {
        const res = await api('/api/auth/google', payload);
        if (res.ok) {
          setUser?.({
            id: res.data.id || null,
            username: res.data.username,
            email: res.data.email,
            role: res.data.role || 'customer',
            avatar: res.data.avatar || '',
          });
          showAlert(
            isEn
              ? 'Google account connected! Redirecting...'
              : 'Tạo tài khoản Google thành công! Đang chuyển hướng...',
            'success'
          );
          setTimeout(() => navigate('/'), 550);
        } else {
          showAlert(
            res.data?.error || (isEn ? 'Google authentication failed' : 'Xác thực Google thất bại'),
            'error'
          );
        }
      } catch {
        showAlert(isEn ? 'Unable to connect to server' : 'Không thể kết nối đến máy chủ', 'error');
      } finally {
        setBusy(false);
      }
    },
    [isEn, navigate, setUser, showAlert]
  );

  useEffect(() => {
    document.title = isEn ? 'Create Account — WRECore' : 'Tạo tài khoản — WRECore';
  }, [isEn]);

  useEffect(() => {
    api('/api/auth/google/config').then((res) => {
      if (res.ok && res.data?.configured && res.data?.clientId) {
        setGoogleClientId(res.data.clientId);
      }
    });
  }, []);

  useEffect(() => {
    if (!googleClientId || !window.google?.accounts?.oauth2) return;
    tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
      client_id: googleClientId,
      scope: 'openid email profile',
      prompt: 'select_account',
      callback: (tokenResponse) => {
        if (tokenResponse?.access_token) {
          completeGoogleSignup({ accessToken: tokenResponse.access_token });
        }
      },
    });
  }, [googleClientId, completeGoogleSignup]);

  const handleGoogleClick = () => {
    if (!googleClientId) {
      navigate('/login');
      return;
    }
    if (tokenClientRef.current) {
      tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
      return;
    }
    window.location.assign('/api/auth/google');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanUser = username.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanUser.length < 3 || cleanUser.length > 30 || !/^[a-zA-Z0-9._-]+$/.test(cleanUser)) {
      showAlert(
        isEn
          ? 'Username must be 3–30 characters using letters, numbers, or . _ -'
          : 'Tên đăng nhập cần từ 3–30 ký tự, chỉ gồm chữ cái, số và dấu . _ -',
        'error'
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      showAlert(isEn ? 'Please enter a valid email address.' : 'Địa chỉ email không hợp lệ.', 'error');
      return;
    }
    if (password.length < 6) {
      showAlert(
        isEn ? 'Password must be at least 6 characters.' : 'Mật khẩu cần tối thiểu 6 ký tự.',
        'error'
      );
      return;
    }
    if (password !== confirmPassword) {
      showAlert(
        isEn ? 'Password confirmation does not match.' : 'Mật khẩu xác nhận chưa trùng khớp.',
        'error'
      );
      return;
    }

    setBusy(true);
    try {
      const res = await api('/api/auth/signup', {
        username: cleanUser,
        email: cleanEmail,
        password,
        confirmPassword,
      });

      if (!res.ok) {
        showAlert(
          res.data?.error || (isEn ? 'Account registration failed' : 'Không thể đăng ký tài khoản'),
          'error'
        );
      } else {
        setUser?.({
          id: res.data.id || null,
          username: res.data.username || cleanUser,
          email: res.data.email || cleanEmail,
          role: res.data.role || 'customer',
        });
        showAlert(
          isEn
            ? 'Account created! Redirecting...'
            : 'Đăng ký tài khoản thành công! Đang chuyển hướng...',
          'success'
        );
        setTimeout(() => navigate('/'), 550);
      }
    } catch {
      showAlert(
        isEn
          ? 'Unable to connect to server. Please try again.'
          : 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="vc-page">
      <Navbar />

      <main
        className="vc-main"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(32px, 6vw, 64px) 16px',
        }}
      >
        <div
          className="vc-card"
          style={{
            width: '100%',
            maxWidth: '460px',
            padding: 'clamp(24px, 4vw, 36px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h1 className="vc-h2">
              {isEn ? 'Create WRECore Account' : 'Tạo tài khoản WRECore'}
            </h1>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {isEn
                ? 'Order electronic components faster, save VietQR invoices, and track hardware spending.'
                : 'Đặt mua linh kiện nhanh hơn, lưu lịch sử hóa đơn VietQR và quản lý chi tiêu thiết bị.'}
            </p>
          </div>

          {alertState.msg ? (
            <div
              role="alert"
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.86rem',
                fontWeight: 500,
                background:
                  alertState.type === 'success'
                    ? 'var(--status-emerald-bg)'
                    : 'var(--status-rose-bg)',
                color:
                  alertState.type === 'success'
                    ? 'var(--status-emerald-text)'
                    : 'var(--status-rose-text)',
                border: `1px solid ${
                  alertState.type === 'success'
                    ? 'var(--status-emerald-border)'
                    : 'var(--status-rose-border)'
                }`,
              }}
            >
              {alertState.msg}
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div>
              <label htmlFor="vc-signup-username" className="vc-label">
                {isEn ? 'Username' : 'Tên đăng nhập'}
              </label>
              <input
                id="vc-signup-username"
                name="username"
                type="text"
                className="vc-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={isEn ? 'e.g. embedded_dev' : 'vd: ky_su_nhung'}
                autoComplete="username"
                required
              />
            </div>

            <div>
              <label htmlFor="vc-signup-email" className="vc-label">
                {isEn ? 'Email Address' : 'Địa chỉ Email'}
              </label>
              <input
                id="vc-signup-email"
                name="email"
                type="email"
                className="vc-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isEn ? 'you@email.com' : 'ban@email.com'}
                autoComplete="email"
                required
              />
            </div>

            <div className="vc-grid-2" style={{ gap: '12px' }}>
              <div>
                <label htmlFor="vc-signup-password" className="vc-label">
                  {isEn ? 'Password' : 'Mật khẩu'}
                </label>
                <input
                  id="vc-signup-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  className="vc-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? 'Min 6 characters' : 'Tối thiểu 6 ký tự'}
                  autoComplete="new-password"
                  required
                />
              </div>

              <div>
                <label htmlFor="vc-signup-confirm" className="vc-label">
                  {isEn ? 'Confirm Password' : 'Xác nhận mật khẩu'}
                </label>
                <input
                  id="vc-signup-confirm"
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  className="vc-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder={isEn ? 'Repeat password' : 'Nhập lại mật khẩu'}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                style={{
                  border: 'none',
                  background: 'transparent',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  padding: 0,
                }}
              >
                {showPassword
                  ? isEn
                    ? 'Hide password'
                    : 'Ẩn mật khẩu'
                  : isEn
                  ? 'Show password'
                  : 'Hiện mật khẩu'}
              </button>
            </div>

            <button
              type="submit"
              className="vc-btn vc-btn-primary vc-btn-lg"
              disabled={busy}
              style={{ width: '100%' }}
            >
              {busy
                ? isEn
                  ? 'Creating account...'
                  : 'Đang tạo tài khoản...'
                : isEn
                ? 'Create account'
                : 'Tạo tài khoản'}
            </button>
          </form>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
            }}
          >
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            <span>{isEn ? 'or' : 'hoặc'}</span>
            <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
          </div>

          <button
            type="button"
            className="vc-btn vc-btn-secondary vc-btn-lg"
            onClick={handleGoogleClick}
            disabled={busy}
            style={{ width: '100%' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isEn ? 'Sign up with Google' : 'Đăng ký nhanh bằng Google'}</span>
          </button>

          <p
            style={{
              margin: 0,
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            {isEn ? 'Already have an account? ' : 'Đã có tài khoản? '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              {isEn ? 'Sign in' : 'Đăng nhập'}
            </Link>
          </p>
        </div>
      </main>

      <Footer variant="auth" />
    </div>
  );
}
