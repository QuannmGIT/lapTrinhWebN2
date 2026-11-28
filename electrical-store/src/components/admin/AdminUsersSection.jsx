import { useMemo, useState } from 'react';
import StructureDonutChart from '../charts/StructureDonutChart.jsx';
import { IconSearch, IconTrash } from './AdminIcons.jsx';
import { CHART_PALETTE } from '../../lib/analyticsData.js';
import { dateLabel } from '../../lib/format.js';

export default function AdminUsersSection({
  users = [],
  lang = 'vi',
  onDeleteUser,
}) {
  const isEn = lang === 'en';
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const authMethodSegments = useMemo(() => {
    const googleCount = users.filter((u) => u.isGoogleUser).length;
    const passwordCount = Math.max(0, users.length - googleCount);
    return [
      {
        label: 'Google OAuth 2.0',
        value: googleCount,
        color: CHART_PALETTE.primary,
        note: isEn
          ? 'Fast sign-in via verified Google identity'
          : 'Đăng nhập nhanh qua tài khoản Google xác thực',
      },
      {
        label: isEn ? 'Password Account' : 'Tài khoản mật khẩu',
        value: passwordCount,
        color: CHART_PALETTE.emerald,
        note: isEn
          ? 'Authenticated via username & bcrypt password'
          : 'Xác thực username & mật khẩu mã hóa bcrypt',
      },
    ].filter((s) => s.value > 0);
  }, [users, isEn]);

  const roleSegments = useMemo(() => {
    const adminCount = users.filter((u) => u.role === 'admin').length;
    const customerCount = Math.max(0, users.length - adminCount);
    return [
      {
        label: isEn ? 'Customer Members' : 'Khách hàng thành viên',
        value: customerCount,
        color: CHART_PALETTE.sky,
        note: isEn
          ? 'Order components & track purchase history'
          : 'Đặt mua linh kiện & theo dõi lịch sử đơn hàng',
      },
      {
        label: isEn ? 'Administrators' : 'Quản trị viên (Admin)',
        value: adminCount,
        color: CHART_PALETTE.indigo,
        note: isEn
          ? 'Full inventory, revenue & editorial access'
          : 'Toàn quyền vận hành kho, đơn hàng & nội dung',
      },
    ].filter((s) => s.value > 0);
  }, [users, isEn]);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== 'all' && u.role !== roleFilter) return false;
      if (!q) return true;
      return (
        String(u.username || '').toLowerCase().includes(q) ||
        String(u.email || '').toLowerCase().includes(q)
      );
    });
  }, [users, query, roleFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Visual User Composition Charts */}
      <div className="vc-charts-grid">
        <StructureDonutChart
          title={
            isEn ? 'Account Authentication Methods' : 'Phương thức Xác thực Tài khoản'
          }
          subtitle={
            isEn
              ? 'Share of members using Google OAuth vs internal password'
              : 'Tỷ lệ thành viên sử dụng Google OAuth và mật khẩu nội bộ'
          }
          centerLabel={isEn ? 'Total accounts' : 'Tổng tài khoản'}
          centerValue={`${users.length}`}
          segments={authMethodSegments}
          valueFormatter={(v) => (isEn ? `${v} accounts` : `${v} tài khoản`)}
        />

        <StructureDonutChart
          title={isEn ? 'System Role Distribution' : 'Phân quyền Người dùng Hệ thống'}
          subtitle={
            isEn
              ? 'Breakdown of customer members and WRECore operations staff'
              : 'Cơ cấu tài khoản khách hàng và đội ngũ vận hành WRECore'
          }
          centerLabel={isEn ? 'Active users' : 'Đang hoạt động'}
          centerValue={`${users.length}`}
          segments={roleSegments}
          valueFormatter={(v) => (isEn ? `${v} accounts` : `${v} tài khoản`)}
        />
      </div>

      {/* Filter & Search Toolbar */}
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
            position: 'relative',
            flex: '1 1 260px',
            maxWidth: '420px',
          }}
        >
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
                ? 'Search by @username or email address...'
                : 'Tìm theo @username hoặc địa chỉ email...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ paddingLeft: '36px' }}
          />
        </div>

        <div
          className="vc-pills"
          role="tablist"
          aria-label={isEn ? 'Filter user role' : 'Lọc vai trò người dùng'}
        >
          {[
            { key: 'all', label: isEn ? 'All Roles' : 'Tất cả vai trò' },
            { key: 'customer', label: isEn ? 'Customers' : 'Khách hàng' },
            { key: 'admin', label: isEn ? 'Administrators' : 'Quản trị viên' },
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              className={`vc-pill${roleFilter === pill.key ? ' active' : ''}`}
              onClick={() => setRoleFilter(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="vc-table-wrap">
        <table className="vc-table">
          <thead>
            <tr>
              <th>{isEn ? 'Account' : 'Tài khoản'}</th>
              <th>{isEn ? 'Email' : 'Email liên hệ'}</th>
              <th>{isEn ? 'Sign-In Method' : 'Phương thức đăng nhập'}</th>
              <th>{isEn ? 'Role' : 'Vai trò'}</th>
              <th>{isEn ? 'Joined' : 'Ngày tham gia'}</th>
              <th style={{ textAlign: 'right' }}>{isEn ? 'Actions' : 'Thao tác'}</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  style={{
                    padding: '36px 16px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {isEn
                    ? 'No user accounts match the current filter.'
                    : 'Không tìm thấy tài khoản nào khớp bộ lọc hiện tại.'}
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const uid = u.id || u._id;
                const isProtected = u.username === 'gay' || u.role === 'admin';
                return (
                  <tr key={uid}>
                    <td>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                        }}
                      >
                        {u.avatar ? (
                          <img
                            src={u.avatar}
                            alt=""
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border: '1px solid var(--border)',
                            }}
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '50%',
                              background:
                                u.role === 'admin'
                                  ? 'var(--status-indigo-bg)'
                                  : 'var(--accent-soft)',
                              color:
                                u.role === 'admin'
                                  ? 'var(--status-indigo-text)'
                                  : 'var(--accent)',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 700,
                              fontSize: '0.8rem',
                              flexShrink: 0,
                            }}
                          >
                            {String(u.username || 'U')[0].toUpperCase()}
                          </span>
                        )}
                        <span style={{ fontWeight: 600 }}>@{u.username}</span>
                      </div>
                    </td>
                    <td className="vc-text-sub">{u.email || '–'}</td>
                    <td>
                      <span
                        className={`vc-badge ${
                          u.isGoogleUser ? 'vc-badge-blue' : 'vc-badge-slate'
                        }`}
                      >
                        {u.isGoogleUser
                          ? 'Google OAuth'
                          : isEn
                          ? 'Password'
                          : 'Mật khẩu nội bộ'}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`vc-badge ${
                          u.role === 'admin' ? 'vc-badge-indigo' : 'vc-badge-emerald'
                        }`}
                      >
                        {u.role === 'admin'
                          ? isEn
                            ? 'Administrator'
                            : 'Quản trị viên'
                          : isEn
                          ? 'Customer'
                          : 'Khách hàng'}
                      </span>
                    </td>
                    <td className="vc-text-muted" style={{ fontSize: '0.82rem' }}>
                      {dateLabel(u.createdAt, lang)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {isProtected ? (
                        <span
                          className="vc-text-muted"
                          style={{ fontSize: '0.78rem', fontWeight: 600 }}
                        >
                          {isEn ? 'System Protected' : 'Bảo vệ hệ thống'}
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="vc-btn vc-btn-danger vc-btn-sm"
                          onClick={() => onDeleteUser(uid, u.username)}
                          title={
                            isEn
                              ? `Delete @${u.username}`
                              : `Xóa tài khoản @${u.username}`
                          }
                        >
                          <IconTrash size={14} />
                          <span>{isEn ? 'Delete' : 'Xóa'}</span>
                        </button>
                      )}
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
