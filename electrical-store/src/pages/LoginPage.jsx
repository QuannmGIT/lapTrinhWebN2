import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { api } from '../lib/api.js';
import { useAuth } from '../lib/auth.jsx';
import { useTranslation } from '../lib/i18n.jsx';

function sanitizeNextPath(rawNext) {
  if (
    typeof rawNext === 'string' &&
    rawNext.startsWith('/') &&
    !rawNext.startsWith('//')
  ) {
    return rawNext;
  }
  return '/';
}

export default function LoginPage() {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const { user, setUser } = useAuth() || {};
  const navigate = useNavigate();
  const location = useLocation();
  const nextPath = sanitizeNextPath(location.state?.next);

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const [alertState, setAlertState] = useState(() => {
    const err = new URLSearchParams(window.location.search).get('error');
    return err ? { msg: err, type: 'error' } : { msg: null, type: '' };
  });

  const [googleClientId, setGoogleClientId] = useState('');
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const tokenClientRef = useRef(null);

  const showAlert = useCallback((msg, type) => {
    setAlertState({ msg, type });
  }, []);

  const completeGoogleLogin = useCallback(
    async (payload) => {
      setBusy(true);
      try {
        const authRes = await api('/api/auth/google', payload);
        if (authRes.ok) {
          setUser?.({
            id: authRes.data.id || null,
            username: authRes.data.username,
            email: authRes.data.email,
            role: authRes.data.role || 'customer',
            avatar: authRes.data.avatar || '',
          });
          showAlert(
            isEn
              ? `Signed in with Google! Welcome @${authRes.data.username}`
              : `Đăng nhập Google thành công! Chào mừng @${authRes.data.username}`,
            'success'
          );
          setTimeout(() => navigate(nextPath), 550);
        } else {
          showAlert(
            authRes.data?.error ||
              (isEn ? 'Google sign-in failed' : 'Đăng nhập Google không thành công'),
            'error'
          );
        }
      } catch {
        showAlert(
          isEn
            ? 'Unable to connect to authentication server'
            : 'Không thể kết nối đến máy chủ xác thực',
          'error'
        );
      } finally {
        setBusy(false);
      }
    },
    [isEn, navigate, nextPath, setUser, showAlert]
  );

  useEffect(() => {
    document.title = isEn ? 'Sign in — WRECore' : 'Đăng nhập — WRECore';
  }, [isEn]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const googleStatus = searchParams.get('google_login');
    const authErr = searchParams.get('error');

    if (googleStatus === 'success') {
      window.history.replaceState({}, '', window.location.pathname);
      api('/api/auth/me').then((res) => {
        if (res.ok && res.data?.loggedIn) {
          setUser?.({
            id: res.data.id || null,
            username: res.data.username,
            email: res.data.email,
            role: res.data.role || 'customer',
            avatar: res.data.avatar || '',
          });
          showAlert(
            isEn
              ? `Signed in with Google! Welcome @${res.data.username}`
              : `Đăng nhập Google thành công! Chào mừng @${res.data.username}`,
            'success'
          );
          setTimeout(() => navigate(nextPath), 600);
        }
      });
    } else if (authErr) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    api('/api/auth/google/config').then((res) => {
      if (res.ok && res.data?.configured && res.data?.clientId) {
        setGoogleClientId(res.data.clientId);
      }
    });
  }, [isEn, navigate, nextPath, setUser, showAlert]);

  useEffect(() => {
    if (!googleClientId) return undefined;

    let attempts = 0;
    const setupGsi = () => {
      if (window.google?.accounts?.oauth2) {
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: googleClientId,
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: (tokenResponse) => {
            if (tokenResponse?.access_token) {
              completeGoogleLogin({ accessToken: tokenResponse.access_token });
            } else if (tokenResponse?.error) {
              showAlert(
                isEn
                  ? 'Google account selection was not completed. Please try again.'
                  : 'Chưa hoàn tất chọn tài khoản Google. Vui lòng thử lại.',
                'error'
              );
            }
          },
          error_callback: (err) => {
            if (err?.type === 'popup_closed') return;
            window.location.assign('/api/auth/google');
          },
        });
      }

      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: googleClientId,
          ux_mode: 'popup',
          callback: (response) => {
            if (response?.credential) {
              completeGoogleLogin({ credential: response.credential });
            }
          },
        });
      }
    };

    setupGsi();
    const pollId = setInterval(() => {
      attempts += 1;
      if (tokenClientRef.current || attempts > 20) {
        clearInterval(pollId);
        return;
      }
      setupGsi();
    }, 350);

    return () => clearInterval(pollId);
  }, [googleClientId, completeGoogleLogin, isEn, showAlert]);

  useEffect(() => {
    if (!showConfigDialog) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowConfigDialog(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showConfigDialog]);

  const handleGoogleClick = () => {
    if (!googleClientId) {
      setShowConfigDialog(true);
      return;
    }

    if (tokenClientRef.current) {
      tokenClientRef.current.requestAccessToken({ prompt: 'select_account' });
      return;
    }

    if (window.google?.accounts?.oauth2) {
      const client = window.google.accounts.oauth2.initTokenClient({
        client_id: googleClientId,
        scope: 'openid email profile',
        callback: (tokenResponse) => {
          if (tokenResponse?.access_token) {
            completeGoogleLogin({ accessToken: tokenResponse.access_token });
          }
        },
      });
      tokenClientRef.current = client;
      client.requestAccessToken({ prompt: 'select_account' });
      return;
    }

    setBusy(true);
    window.location.assign('/api/auth/google');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput) {
      showAlert(
        isEn
          ? 'Please enter both your username (or email) and password.'
          : 'Vui lòng nhập đầy đủ tên đăng nhập (hoặc email) và mật khẩu.',
        'error'
      );
      return;
    }

    setBusy(true);
    try {
      const res = await api('/api/auth/login', {
        username: usernameInput.trim(),
        password: passwordInput,
      });
      if (!res.ok) {
        showAlert(
          res.data?.error ||
            (isEn ? 'Invalid username or password' : 'Sai tên đăng nhập hoặc mật khẩu'),
          'error'
        );
      } else {
        setUser?.({
          id: res.data.id || null,
          username: res.data.username,
          email: res.data.email || '',
          role: res.data.role || 'customer',
          avatar: res.data.avatar || '',
        });
        showAlert(
          isEn
            ? 'Signed in! Redirecting...'
            : 'Đăng nhập thành công! Đang chuyển hướng...',
          'success'
        );
        setTimeout(() => navigate(nextPath), 500);
      }
    } catch {
      showAlert(
        isEn
          ? 'Unable to connect to server. Please check your network.'
          : 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng.',
        'error'
      );
    } finally {
      setBusy(false);
    }
  };

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';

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
            maxWidth: '440px',
            padding: 'clamp(24px, 4vw, 36px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <h1 className="vc-h2">
              {isEn ? 'Sign in to WRECore' : 'Đăng nhập WRECore'}
            </h1>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {isEn
                ? 'Track component orders, VietQR payment invoices, and manage your WRECore profile.'
                : 'Theo dõi đơn hàng linh kiện, lịch sử thanh toán VietQR và quản lý hồ sơ cá nhân tại WRECore.'}
            </p>
          </div>

          {user ? (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--accent-soft)',
                border: '1px solid var(--accent-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '10px',
                fontSize: '0.85rem',
              }}
            >
              <span>
                {isEn ? 'Signed in as: ' : 'Đang đăng nhập: '}
                <strong>@{user.username}</strong>
              </span>
              <Link to="/account" className="vc-btn vc-btn-primary vc-btn-sm">
                {isEn ? 'Go to Account →' : 'Tới Tài khoản →'}
              </Link>
            </div>
          ) : null}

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
            style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
          >
            <div>
              <label htmlFor="vc-login-username" className="vc-label">
                {isEn ? 'Username or Email' : 'Tên đăng nhập hoặc Email'}
              </label>
              <input
                id="vc-login-username"
                name="username"
                type="text"
                className="vc-input"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder={
                  isEn
                    ? 'e.g. minhquan_vku or you@email.com'
                    : 'vd: minhquan_vku hoặc ban@email.com'
                }
                autoComplete="username"
                required
              />
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '6px',
                }}
              >
                <label htmlFor="vc-login-password" className="vc-label" style={{ marginBottom: 0 }}>
                  {isEn ? 'Password' : 'Mật khẩu'}
                </label>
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
              <input
                id="vc-login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                className="vc-input"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isEn ? 'Enter your password' : 'Nhập mật khẩu'}
                autoComplete="current-password"
                required
              />
            </div>

            <button
              type="submit"
              className="vc-btn vc-btn-primary vc-btn-lg"
              disabled={busy}
              style={{ width: '100%', marginTop: '4px' }}
            >
              {busy
                ? isEn
                  ? 'Signing in...'
                  : 'Đang xác thực...'
                : isEn
                ? 'Sign in'
                : 'Đăng nhập'}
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
            <span>{isEn ? 'or continue with' : 'hoặc tiếp tục với'}</span>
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
            <span>{isEn ? 'Continue with Google' : 'Đăng nhập bằng Google'}</span>
          </button>

          <p
            style={{
              margin: 0,
              textAlign: 'center',
              fontSize: '0.88rem',
              color: 'var(--text-secondary)',
            }}
          >
            {isEn ? "Don't have an account? " : 'Chưa có tài khoản? '}
            <Link to="/signup" style={{ color: 'var(--accent)', fontWeight: 600 }}>
              {isEn ? 'Create account' : 'Tạo tài khoản mới'}
            </Link>
          </p>
        </div>
      </main>

      {showConfigDialog ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isEn ? 'Google OAuth Configuration' : 'Hướng dẫn cấu hình Google OAuth'}
          onClick={() => setShowConfigDialog(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'var(--backdrop-bg)',
            backdropFilter: 'blur(4px)',
            zIndex: 220,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="vc-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: '500px', width: '100%', display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <h2 className="vc-h3">
              {isEn ? 'Google OAuth Server Configuration' : 'Cấu hình Google OAuth trên máy chủ'}
            </h2>
            <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {isEn ? (
                <>
                  <code className="vc-mono">GOOGLE_CLIENT_ID</code> is not yet configured in{' '}
                  <code className="vc-mono">server/.env</code>. Add the following origin in Google Cloud Console when deploying:
                </>
              ) : (
                <>
                  Máy chủ hiện chưa khai báo biến môi trường <code className="vc-mono">GOOGLE_CLIENT_ID</code> trong <code className="vc-mono">server/.env</code>. Khi triển khai, hãy thêm địa chỉ sau vào Google Cloud Console:
                </>
              )}
            </p>
            <div className="vc-card-muted vc-mono" style={{ fontSize: '0.8rem', wordBreak: 'break-all' }}>
              <div>Origin: {currentOrigin}</div>
              <div style={{ marginTop: '4px' }}>Redirect: {currentOrigin}/api/auth/google/callback</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="vc-btn vc-btn-secondary vc-btn-sm"
                onClick={() => setShowConfigDialog(false)}
              >
                {isEn ? 'Got it' : 'Đã hiểu'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <Footer variant="auth" />
    </div>
  );
}
