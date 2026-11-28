import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import {
  IconBook,
  IconBox,
  IconChart,
  IconLogout,
  IconReceipt,
  IconRefresh,
  IconUsers,
} from '../components/admin/AdminIcons.jsx';
import AdminOverviewSection from '../components/admin/AdminOverviewSection.jsx';
import AdminProductsSection from '../components/admin/AdminProductsSection.jsx';
import AdminOrdersSection from '../components/admin/AdminOrdersSection.jsx';
import AdminArticlesSection from '../components/admin/AdminArticlesSection.jsx';
import AdminUsersSection from '../components/admin/AdminUsersSection.jsx';
import { api } from '../lib/api.js';
import { buildAdminAnalytics } from '../lib/analyticsData.js';
import { useTranslation } from '../lib/i18n.jsx';
import { useToast } from '../lib/toast.jsx';

const VALID_TABS = ['overview', 'products', 'revenue', 'articles', 'users'];

export default function AdminDashboardPage({ defaultTab = 'overview' }) {
  const navigate = useNavigate();
  const showToast = useToast();
  const { lang, setLang } = useTranslation();
  const isEn = lang === 'en';

  // Pure tab state synced seamlessly whenever route-level defaultTab prop changes
  const normalizedDefault = VALID_TABS.includes(defaultTab) ? defaultTab : 'overview';
  const [tabState, setTabState] = useState({
    base: normalizedDefault,
    current: normalizedDefault,
  });
  const activeTab =
    tabState.base === normalizedDefault ? tabState.current : normalizedDefault;
  const setActiveTab = useCallback(
    (nextTab) => {
      setTabState({ base: normalizedDefault, current: nextTab });
    },
    [normalizedDefault]
  );

  const [timeRange, setTimeRange] = useState('30d');
  const [authStatus, setAuthStatus] = useState('checking'); // 'checking' | 'authorized' | 'unauthorized'
  const [adminUser, setAdminUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Live API collections (authorized admin only)
  const [stats, setStats] = useState(null);
  const [revenueData, setRevenueData] = useState(null);
  const [productList, setProductList] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [userList, setUserList] = useState([]);
  const [articleList, setArticleList] = useState([]);

  useEffect(() => {
    if (authStatus !== 'authorized') {
      document.title = isEn
        ? 'Admin Verification — WRECore'
        : 'Xác thực Quản trị — WRECore';
      return;
    }
    document.title = isEn
      ? 'Executive Admin & Analytics — WRECore'
      : 'Bảng điều hành & Phân tích — WRECore';
  }, [authStatus, isEn]);

  const loadLiveAdminData = useCallback(async () => {
    setRefreshing(true);

    try {
      const [statsRes, revRes, prodsRes, catsRes, usersRes, artsRes] = await Promise.all([
        api('/api/admin/stats'),
        api('/api/admin/revenue'),
        api('/api/admin/products'),
        api('/api/categories').catch(() => ({ ok: false })),
        api('/api/admin/users'),
        api('/api/admin/articles'),
      ]);

      if (statsRes.ok && statsRes.data) setStats(statsRes.data);
      if (revRes.ok && revRes.data) setRevenueData(revRes.data);
      if (prodsRes.ok && Array.isArray(prodsRes.data)) setProductList(prodsRes.data);
      if (catsRes.ok && Array.isArray(catsRes.data)) setCategoryList(catsRes.data);
      if (usersRes.ok && Array.isArray(usersRes.data)) setUserList(usersRes.data);
      if (artsRes.ok && Array.isArray(artsRes.data)) setArticleList(artsRes.data);
    } catch {
      showToast(
        isEn
          ? 'Could not sync all live endpoints — showing cached metrics.'
          : 'Không thể đồng bộ toàn bộ dữ liệu trực tiếp — đang dùng số liệu dự phòng.'
      );
    } finally {
      setRefreshing(false);
    }
  }, [isEn, showToast]);

  useEffect(() => {
    let cancelled = false;

    async function bootstrapConsole() {
      try {
        const meRes = await api('/api/admin/me');
        if (cancelled) return;

        if (
          meRes.ok &&
          meRes.data?.loggedIn === true &&
          meRes.data?.role === 'admin'
        ) {
          setAdminUser(meRes.data);
          setAuthStatus('authorized');
          await loadLiveAdminData();
          return;
        }
      } catch {
        /* Auth endpoint unreachable or failed -> unauthorized */
      }

      if (!cancelled) {
        setAdminUser(null);
        setAuthStatus('unauthorized');
      }
    }

    bootstrapConsole();
    return () => {
      cancelled = true;
    };
  }, [loadLiveAdminData]);

  // Unified Bilingual Analytics Model (only rendered when authStatus === 'authorized')
  const analytics = useMemo(
    () =>
      buildAdminAnalytics(
        {
          stats,
          revenueData,
          products: productList,
          users: userList,
          articles: articleList,
        },
        lang
      ),
    [stats, revenueData, productList, userList, articleList, lang]
  );

  const displayProducts =
    productList.length > 0 ? productList : analytics.fallbackProducts;
  const displayOrders = Array.isArray(revenueData?.orders) ? revenueData.orders : [];
  const displayUsers = userList.length > 0 ? userList : analytics.fallbackUsers;
  const displayArticles =
    articleList.length > 0 ? articleList : analytics.fallbackArticles;

  const handleLogout = async () => {
    try {
      await api('/api/admin/logout', {});
    } catch {
      /* ignore */
    }
    setAdminUser(null);
    setAuthStatus('unauthorized');
    navigate('/admin/login', { replace: true });
  };

  // --- CRUD Handlers: Products ---
  const handleCreateProduct = async (payload) => {
    if (authStatus !== 'authorized') return false;
    try {
      const res = await api('/api/admin/products', payload);
      if (res.ok) {
        showToast(
          isEn
            ? `Added component "${payload.name}" to inventory.`
            : `Đã thêm linh kiện "${payload.name}" vào kho dữ liệu.`
        );
        await loadLiveAdminData();
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to create component.' : 'Không thể lưu linh kiện mới.')
      );
      return false;
    } catch {
      showToast(
        isEn ? 'Network error while creating component.' : 'Lỗi kết nối máy chủ khi tạo linh kiện.'
      );
      return false;
    }
  };

  const handleUpdateProduct = async (id, payload) => {
    if (authStatus !== 'authorized') return false;
    try {
      const res = await api(`/api/admin/products/${id}`, {
        method: 'PUT',
        data: payload,
      });
      if (res.ok) {
        showToast(
          isEn
            ? `Updated component "${payload.name}".`
            : `Đã cập nhật linh kiện "${payload.name}".`
        );
        await loadLiveAdminData();
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to update component.' : 'Không thể cập nhật linh kiện.')
      );
      return false;
    } catch {
      showToast(
        isEn ? 'Network error while updating component.' : 'Lỗi kết nối máy chủ khi cập nhật linh kiện.'
      );
      return false;
    }
  };

  const handleToggleHideProduct = async (product) => {
    if (authStatus !== 'authorized') return false;
    const id = product._id || product.id;
    try {
      const res = await api(`/api/admin/products/${id}/toggle-hide`, {
        method: 'PATCH',
      });
      if (res.ok) {
        const nextHidden = Boolean(res.data?.isDeleted);
        setProductList((prev) =>
          prev.map((p) =>
            (p._id || p.id) === id ? { ...p, isDeleted: nextHidden } : p
          )
        );
        showToast(
          nextHidden
            ? isEn
              ? `Hidden "${product.name}" from public storefront.`
              : `Đã tạm ẩn "${product.name}" khỏi cửa hàng.`
            : isEn
            ? `Restored "${product.name}" on public storefront.`
            : `Đã hiển thị lại "${product.name}" trên cửa hàng.`
        );
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to toggle visibility.' : 'Không thể đổi trạng thái hiển thị.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (authStatus !== 'authorized') return false;
    const confirmMsg = isEn
      ? `Permanently delete component "${name}" from database?`
      : `Xóa vĩnh viễn linh kiện "${name}" khỏi cơ sở dữ liệu?`;
    if (!window.confirm(confirmMsg)) {
      return false;
    }
    try {
      const res = await api(`/api/admin/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setProductList((prev) => prev.filter((p) => (p._id || p.id) !== id));
        showToast(isEn ? `Deleted "${name}".` : `Đã xóa linh kiện "${name}".`);
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to delete component.' : 'Không thể xóa linh kiện.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  const handleResetSeed = async () => {
    if (authStatus !== 'authorized') return;
    const confirmMsg = isEn
      ? 'Restore reference seed catalog into MongoDB?'
      : 'Nạp lại bộ dữ liệu mẫu chuẩn vào MongoDB?';
    if (!window.confirm(confirmMsg)) return;
    try {
      const res = await api('/api/admin/reset-seed', {});
      if (res.ok) {
        showToast(
          isEn ? 'Seed data restored successfully.' : 'Đã khôi phục dữ liệu mẫu thành công.'
        );
        await loadLiveAdminData();
      } else {
        showToast(
          res.data?.error ||
            (isEn ? 'Failed to restore seed data.' : 'Không thể nạp dữ liệu mẫu.')
        );
      }
    } catch {
      showToast(
        isEn ? 'Connection error while restoring seed data.' : 'Lỗi kết nối khi khôi phục dữ liệu mẫu.'
      );
    }
  };

  // --- CRUD Handlers: Orders & Revenue ---
  const handleUpdateOrderStatus = async (orderId, nextStatus, nextPaymentStatus) => {
    if (authStatus !== 'authorized') return false;
    try {
      const res = await api(`/api/admin/orders/${orderId}/status`, {
        method: 'PATCH',
        body: { status: nextStatus, paymentStatus: nextPaymentStatus },
      });
      if (res.ok) {
        showToast(
          isEn ? 'Order status updated.' : 'Đã cập nhật trạng thái đơn hàng.'
        );
        await loadLiveAdminData();
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to update order.' : 'Không thể cập nhật đơn hàng.')
      );
      return false;
    } catch {
      showToast(
        isEn ? 'Connection error while updating order.' : 'Lỗi kết nối khi cập nhật trạng thái đơn hàng.'
      );
      return false;
    }
  };

  const handleDeleteOrder = async (orderId, orderCode) => {
    if (authStatus !== 'authorized') return false;
    const confirmMsg = isEn
      ? `Delete order ${orderCode} from system?`
      : `Xóa đơn hàng ${orderCode} khỏi hệ thống?`;
    if (!window.confirm(confirmMsg)) return false;
    try {
      const res = await api(`/api/admin/orders/${orderId}`, { method: 'DELETE' });
      if (res.ok) {
        showToast(isEn ? `Deleted order ${orderCode}.` : `Đã xóa đơn hàng ${orderCode}.`);
        await loadLiveAdminData();
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to delete order.' : 'Không thể xóa đơn hàng.')
      );
      return false;
    } catch {
      showToast(
        isEn ? 'Connection error while deleting order.' : 'Lỗi kết nối khi xóa đơn hàng.'
      );
      return false;
    }
  };

  // --- CRUD Handlers: Articles ---
  const handleCreateArticle = async (payload) => {
    if (authStatus !== 'authorized') return false;
    try {
      const res = await api('/api/admin/articles', payload);
      if (res.ok) {
        showToast(
          isEn
            ? `Published article "${payload.title}".`
            : `Đã xuất bản bài viết "${payload.title}".`
        );
        await loadLiveAdminData();
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to publish article.' : 'Không thể tạo bài viết mới.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  const handleUpdateArticle = async (id, payload) => {
    if (authStatus !== 'authorized') return false;
    try {
      const res = await api(`/api/admin/articles/${id}`, {
        method: 'PUT',
        data: payload,
      });
      if (res.ok && res.data?.article) {
        setArticleList((prev) =>
          prev.map((a) => ((a._id || a.id) === id ? res.data.article : a))
        );
        showToast(
          isEn
            ? `Updated article "${res.data.article.title}".`
            : `Đã cập nhật bài viết "${res.data.article.title}".`
        );
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to save article.' : 'Không thể lưu chỉnh sửa bài viết.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  const handleReviewArticle = async (art, nextStatus, reason = '') => {
    if (authStatus !== 'authorized') return false;
    const id = art._id || art.id;
    try {
      const res = await api(`/api/admin/articles/${id}/review`, {
        method: 'PATCH',
        data: { status: nextStatus, reason },
      });
      if (res.ok && res.data?.article) {
        const updated = {
          ...res.data.article,
          approvalStatus: res.data.article.approvalStatus || nextStatus,
          rejectionReason: res.data.article.rejectionReason || '',
        };
        setArticleList((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? updated : item))
        );
        showToast(
          nextStatus === 'approved'
            ? isEn
              ? `Approved "${art.title}" for publication.`
              : `Đã duyệt xuất bản "${art.title}".`
            : isEn
            ? `Rejected "${art.title}".`
            : `Đã từ chối bài viết "${art.title}".`
        );
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to review article.' : 'Không thể xét duyệt bài viết.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  const handleToggleHideArticle = async (art) => {
    if (authStatus !== 'authorized') return null;
    const id = art._id || art.id;
    try {
      const res = await api(`/api/admin/articles/${id}/toggle-hide`, {
        method: 'PATCH',
      });
      if (res.ok) {
        const nextHidden = Boolean(res.data?.isDeleted);
        const updated = { ...art, isDeleted: nextHidden };
        setArticleList((prev) =>
          prev.map((item) => ((item._id || item.id) === id ? updated : item))
        );
        showToast(
          nextHidden
            ? isEn
              ? `Hidden article "${art.title}".`
              : `Đã tạm ẩn bài viết "${art.title}".`
            : isEn
            ? `Restored article "${art.title}".`
            : `Đã khôi phục hiển thị "${art.title}".`
        );
        return updated;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to toggle article visibility.' : 'Không thể đổi trạng thái bài viết.')
      );
      return null;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return null;
    }
  };

  const handleDeleteArticle = async (id, title) => {
    if (authStatus !== 'authorized') return false;
    const confirmMsg = isEn
      ? `Permanently delete article "${title}"?`
      : `Xóa vĩnh viễn bài viết "${title}"?`;
    if (!window.confirm(confirmMsg)) return false;
    try {
      const res = await api(`/api/admin/articles/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setArticleList((prev) => prev.filter((item) => (item._id || item.id) !== id));
        showToast(isEn ? `Deleted article "${title}".` : `Đã xóa bài viết "${title}".`);
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to delete article.' : 'Không thể xóa bài viết.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  // --- CRUD Handlers: Users ---
  const handleDeleteUser = async (id, username) => {
    if (authStatus !== 'authorized') return false;
    const confirmMsg = isEn
      ? `Delete member account @${username}?`
      : `Xóa tài khoản thành viên @${username}?`;
    if (!window.confirm(confirmMsg)) return false;
    try {
      const res = await api(`/api/admin/users/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setUserList((prev) => prev.filter((u) => (u.id || u._id) !== id));
        showToast(
          isEn ? `Deleted account @${username}.` : `Đã xóa tài khoản @${username}.`
        );
        return true;
      }
      showToast(
        res.data?.error ||
          (isEn ? 'Failed to delete user.' : 'Không thể xóa tài khoản.')
      );
      return false;
    } catch {
      showToast(isEn ? 'Server connection error.' : 'Lỗi kết nối máy chủ.');
      return false;
    }
  };

  // CRITICAL RENDER GUARD: Zero admin UI, KPIs, charts, tabs, or tables in DOM unless strictly authorized
  if (authStatus === 'checking') {
    return (
      <div
        className="vc-page"
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}
      >
        <div
          className="vc-card"
          role="status"
          aria-live="polite"
          style={{
            padding: '24px 28px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.92rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
          }}
        >
          <span>
            {isEn
              ? 'Verifying Administrator access...'
              : 'Đang xác thực quyền Quản trị viên...'}
          </span>
        </div>
      </div>
    );
  }

  if (authStatus === 'unauthorized') {
    return <Navigate to="/admin/login" replace />;
  }

  const pendingArticlesCount = displayArticles.filter(
    (a) => !a.isDeleted && a.approvalStatus === 'pending'
  ).length;

  const navTabs = [
    {
      key: 'overview',
      label: isEn ? 'Analytics Overview' : 'Tổng quan Phân tích',
      icon: <IconChart size={16} />,
      badge: null,
    },
    {
      key: 'products',
      label: isEn ? 'Component Inventory' : 'Kho linh kiện',
      icon: <IconBox size={16} />,
      badge: displayProducts.length,
    },
    {
      key: 'revenue',
      label: isEn ? 'Orders & Revenue' : 'Đơn hàng & Doanh thu',
      icon: <IconReceipt size={16} />,
      badge: displayOrders.length,
    },
    {
      key: 'articles',
      label: isEn ? 'Articles' : 'Bài viết',
      icon: <IconBook size={16} />,
      badge:
        pendingArticlesCount > 0
          ? isEn
            ? `${pendingArticlesCount} pending`
            : `${pendingArticlesCount} chờ`
          : displayArticles.length,
    },
    {
      key: 'users',
      label: isEn ? 'Users' : 'Người dùng',
      icon: <IconUsers size={16} />,
      badge: displayUsers.length,
    },
  ];

  return (
    <div className="vc-page">
      {/* Wide Executive Top Header with Direct VI | EN Toggle */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 120,
          background: 'rgba(255, 255, 255, 0.92)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div
          style={{
            width: '100%',
            paddingInline: 'clamp(16px, 4vw, 48px)',
            minHeight: '68px',
            paddingTop: '10px',
            paddingBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Logo href="/" size="sm" />
            <span
              aria-hidden="true"
              style={{
                width: '1px',
                height: '20px',
                background: 'var(--border-strong)',
              }}
            />
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: '0.96rem',
                color: 'var(--text-primary)',
                letterSpacing: '-0.015em',
              }}
            >
              {isEn ? 'Operations & Analytics' : 'Điều hành & Phân tích'}
            </span>
            <span className="vc-badge vc-badge-emerald">
              {isEn ? 'MongoDB Live' : 'Trực tuyến MongoDB'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* Direct VI | EN Segmented Toggle */}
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

            <button
              type="button"
              className="vc-btn vc-btn-ghost vc-btn-sm"
              onClick={() => loadLiveAdminData()}
              disabled={refreshing}
            >
              <IconRefresh size={14} />
              <span>
                {refreshing
                  ? isEn
                    ? 'Syncing...'
                    : 'Đang tải...'
                  : isEn
                  ? 'Sync'
                  : 'Đồng bộ'}
              </span>
            </button>

            <Link to="/" className="vc-btn vc-btn-secondary vc-btn-sm">
              {isEn ? 'Storefront' : 'Cửa hàng'}
            </Link>

            <span
              className="vc-badge vc-badge-slate"
              style={{ padding: '6px 11px', fontSize: '0.8rem' }}
            >
              @{adminUser?.username || 'admin'}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="vc-btn vc-btn-danger vc-btn-sm"
            >
              <IconLogout size={14} />
              <span>{isEn ? 'Sign out' : 'Đăng xuất'}</span>
            </button>
          </div>
        </div>

        {/* Calm Core Operations Navigation Tabs */}
        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            background: 'var(--bg-surface)',
          }}
        >
          <div className="vc-container">
            <nav
              role="tablist"
              aria-label={isEn ? 'WRECore Admin Modules' : 'Phân hệ quản trị WRECore'}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                padding: '8px 0',
              }}
            >
              {navTabs.map((tab) => {
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 14px',
                      borderRadius: '10px',
                      border: 'none',
                      background: isActive ? 'var(--accent-soft)' : 'transparent',
                      color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: '0.86rem',
                      whiteSpace: 'nowrap',
                      transition: 'background-color 0.15s ease, color 0.15s ease',
                    }}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {tab.badge !== null ? (
                      <span
                        className={`vc-badge ${
                          isActive ? 'vc-badge-blue' : 'vc-badge-slate'
                        }`}
                        style={{ padding: '1px 7px', fontSize: '0.72rem' }}
                      >
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      {/* Main Console Workspace */}
      <main className="vc-main">
        <div
          className="vc-container"
          style={{
            paddingTop: 'clamp(18px, 2.5vw, 28px)',
            paddingBottom: 'clamp(36px, 5vw, 60px)',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
          }}
        >
          {activeTab === 'overview' ? (
            <AdminOverviewSection
              analytics={analytics}
              orders={displayOrders}
              timeRange={timeRange}
              onTimeRangeChange={setTimeRange}
              onNavigateTab={setActiveTab}
              lang={lang}
            />
          ) : null}

          {activeTab === 'products' ? (
            <AdminProductsSection
              products={displayProducts}
              categories={categoryList}
              lang={lang}
              onCreateProduct={handleCreateProduct}
              onUpdateProduct={handleUpdateProduct}
              onToggleHideProduct={handleToggleHideProduct}
              onDeleteProduct={handleDeleteProduct}
              onResetSeed={handleResetSeed}
              onNotify={showToast}
            />
          ) : null}

          {activeTab === 'revenue' ? (
            <AdminOrdersSection
              analytics={analytics}
              orders={displayOrders}
              refreshing={refreshing}
              lang={lang}
              onRefresh={() => loadLiveAdminData()}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onDeleteOrder={handleDeleteOrder}
            />
          ) : null}

          {activeTab === 'articles' ? (
            <AdminArticlesSection
              articles={displayArticles}
              lang={lang}
              onCreateArticle={handleCreateArticle}
              onUpdateArticle={handleUpdateArticle}
              onReviewArticle={handleReviewArticle}
              onToggleHideArticle={handleToggleHideArticle}
              onDeleteArticle={handleDeleteArticle}
              onNotify={showToast}
            />
          ) : null}

          {activeTab === 'users' ? (
            <AdminUsersSection
              users={displayUsers}
              lang={lang}
              onDeleteUser={handleDeleteUser}
            />
          ) : null}
        </div>
      </main>
    </div>
  );
}
