import { useEffect, useMemo, useState } from 'react';
import StructureDonutChart from '../charts/StructureDonutChart.jsx';
import ArticleContentBuilder from '../ArticleContentBuilder.jsx';
import {
  IconCheck,
  IconClose,
  IconEdit,
  IconEye,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
} from './AdminIcons.jsx';
import { CHART_PALETTE } from '../../lib/analyticsData.js';
import { compressImageFile } from '../../lib/imageOptimize.js';
import { sanitizeRichHtml } from '../../lib/sanitizeHtml.js';
import { readsLabel } from '../../lib/format.js';

const BLOG_CATEGORIES = [
  'Tutorials',
  'Projects',
  'AI & IoT',
  'Hardware',
  'Technical',
  'Reviews',
  'Tips & Tricks',
  'News',
];

const EMPTY_ARTICLE_FORM = {
  title: '',
  category: 'Tutorials',
  authorName: 'WRECore Dev Team',
  minutes: '6',
  excerpt: '',
  contentHtml: '',
  tags: '',
  img: '',
  featured: false,
};

function approvalBadge(art, isEn) {
  if (art.isDeleted) {
    return { cls: 'vc-badge-slate', text: isEn ? 'Hidden' : 'Đang ẩn' };
  }
  const st = art.approvalStatus || 'approved';
  if (st === 'pending') {
    return { cls: 'vc-badge-amber', text: isEn ? 'Pending' : 'Chờ duyệt' };
  }
  if (st === 'rejected') {
    return { cls: 'vc-badge-rose', text: isEn ? 'Rejected' : 'Đã từ chối' };
  }
  return { cls: 'vc-badge-emerald', text: isEn ? 'Approved' : 'Đã duyệt' };
}

export default function AdminArticlesSection({
  articles = [],
  lang = 'vi',
  onCreateArticle,
  onUpdateArticle,
  onReviewArticle,
  onToggleHideArticle,
  onDeleteArticle,
  onNotify,
}) {
  const isEn = lang === 'en';
  const [statusFilter, setStatusFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [reviewingArticle, setReviewingArticle] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [reviewBusyId, setReviewBusyId] = useState(null);

  const [editorMode, setEditorMode] = useState(null); // 'create' | 'edit' | null
  const [editingArticle, setEditingArticle] = useState(null);
  const [form, setForm] = useState(EMPTY_ARTICLE_FORM);
  const [uploadInfo, setUploadInfo] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!reviewingArticle && !editorMode) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setReviewingArticle(null);
        setEditorMode(null);
        setEditingArticle(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [reviewingArticle, editorMode]);

  // Interactive Moderation & Category Donuts
  const moderationSegments = useMemo(() => {
    const approved = articles.filter(
      (a) => !a.isDeleted && (a.approvalStatus || 'approved') === 'approved'
    ).length;
    const pending = articles.filter(
      (a) => !a.isDeleted && a.approvalStatus === 'pending'
    ).length;
    const rejected = articles.filter(
      (a) => !a.isDeleted && a.approvalStatus === 'rejected'
    ).length;
    const hidden = articles.filter((a) => Boolean(a.isDeleted)).length;

    return [
      {
        label: isEn ? 'Published & Approved' : 'Đã duyệt xuất bản',
        value: approved,
        color: CHART_PALETTE.emerald,
        note: isEn
          ? 'Live on the public Knowledge Hub'
          : 'Đang hiển thị công khai tại chuyên mục Kiến thức',
      },
      {
        label: isEn ? 'Pending Review' : 'Chờ xét duyệt',
        value: pending,
        color: CHART_PALETTE.amber,
        note: isEn
          ? 'Awaiting Administrator editorial review'
          : 'Bài mới chờ Quản trị viên kiểm tra nội dung',
      },
      {
        label: isEn ? 'Rejected' : 'Đã từ chối',
        value: rejected,
        color: CHART_PALETTE.rose,
        note: isEn
          ? 'Requires pinout or technical revision'
          : 'Cần bổ sung sơ đồ hoặc hiệu chỉnh kỹ thuật',
      },
      {
        label: isEn ? 'Archived / Hidden' : 'Đang tạm ẩn',
        value: hidden,
        color: CHART_PALETTE.indigo,
        note: isEn
          ? 'Internal draft hidden from public blog'
          : 'Lưu trữ nội bộ không hiển thị công khai',
      },
    ].filter((s) => s.value > 0);
  }, [articles, isEn]);

  const categorySegments = useMemo(() => {
    const counts = {};
    for (const art of articles) {
      const cat = art.category || 'Tutorials';
      counts[cat] = (counts[cat] || 0) + 1;
    }
    const palette = [
      CHART_PALETTE.primary,
      CHART_PALETTE.sky,
      CHART_PALETTE.emerald,
      CHART_PALETTE.indigo,
      CHART_PALETTE.amber,
      CHART_PALETTE.rose,
    ];
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([cat, count], idx) => ({
        label: cat,
        value: count,
        color: palette[idx % palette.length],
        note: isEn
          ? 'Embedded hardware & electronics guide'
          : 'Chuyên đề kỹ thuật điện tử & nhúng',
      }));
  }, [articles, isEn]);

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      const st = a.approvalStatus || 'approved';
      if (statusFilter === 'pending' && (st !== 'pending' || a.isDeleted)) return false;
      if (statusFilter === 'approved' && (st !== 'approved' || a.isDeleted)) return false;
      if (statusFilter === 'rejected' && (st !== 'rejected' || a.isDeleted)) return false;
      if (!q) return true;
      return (
        String(a.title || '').toLowerCase().includes(q) ||
        String(a.authorName || '').toLowerCase().includes(q) ||
        String(a.category || '').toLowerCase().includes(q)
      );
    });
  }, [articles, statusFilter, query]);

  const openCreateEditor = () => {
    setEditingArticle(null);
    setUploadInfo(null);
    setForm(EMPTY_ARTICLE_FORM);
    setEditorMode('create');
  };

  const openEditEditor = (art) => {
    setEditingArticle(art);
    setUploadInfo(null);
    setForm({
      title: art.title || '',
      category: art.category || 'Tutorials',
      authorName: art.authorName || 'WRECore Dev Team',
      minutes: String(art.minutes || 5),
      excerpt: art.excerpt || '',
      contentHtml: art.contentHtml || art.content || '',
      tags: Array.isArray(art.tags) ? art.tags.join(', ') : art.tags || '',
      img: art.img || '',
      featured: Boolean(art.featured),
    });
    setEditorMode('edit');
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.(
        isEn ? 'Please select a valid image file.' : 'Vui lòng chọn định dạng hình ảnh hợp lệ.'
      );
      return;
    }
    try {
      const optimized = await compressImageFile(file, {
        maxWidth: 1080,
        maxHeight: 720,
        quality: 0.82,
      });
      setForm((prev) => ({ ...prev, img: optimized.dataUrl }));
      setUploadInfo({ name: file.name, sizeKb: optimized.sizeKb });
    } catch {
      onNotify?.(
        isEn ? 'Could not optimize cover image.' : 'Không thể tối ưu hóa ảnh bìa vừa chọn.'
      );
    }
  };

  const handleSaveEditor = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      onNotify?.(
        isEn ? 'Please enter an article title.' : 'Vui lòng nhập tiêu đề bài viết.'
      );
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        minutes: Number(form.minutes) > 0 ? Number(form.minutes) : 5,
      };
      const ok =
        editorMode === 'create'
          ? await onCreateArticle(payload)
          : await onUpdateArticle(editingArticle._id || editingArticle.id, payload);
      if (ok) {
        setEditorMode(null);
        setEditingArticle(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const triggerReview = async (art, nextStatus, reason = '') => {
    const id = art._id || art.id;
    setReviewBusyId(id);
    try {
      const ok = await onReviewArticle(art, nextStatus, reason);
      if (ok && reviewingArticle && (reviewingArticle._id || reviewingArticle.id) === id) {
        setReviewingArticle(null);
        setRejectReason('');
      }
    } finally {
      setReviewBusyId(null);
    }
  };

  const pendingCount = articles.filter(
    (a) => !a.isDeleted && a.approvalStatus === 'pending'
  ).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Visual Knowledge & Moderation Structure Donuts */}
      <div className="vc-charts-grid">
        <StructureDonutChart
          title={
            isEn ? 'Article Moderation Status' : 'Trạng thái Kiểm duyệt Bài viết'
          }
          subtitle={
            isEn
              ? 'Share of published, pending, and archived technical posts'
              : 'Tỷ lệ bài đã xuất bản, chờ duyệt và tạm ẩn trên hệ thống'
          }
          centerLabel={isEn ? 'Total articles' : 'Tổng bài viết'}
          centerValue={isEn ? `${articles.length} posts` : `${articles.length} bài`}
          segments={moderationSegments}
          valueFormatter={(v) => (isEn ? `${v} articles` : `${v} bài viết`)}
        />

        <StructureDonutChart
          title={
            isEn ? 'Distribution by Technical Topic' : 'Phân bổ theo Chuyên đề Kỹ thuật'
          }
          subtitle={
            isEn
              ? 'Composition across Tutorials, Hardware, and AI & IoT'
              : 'Cơ cấu nội dung hướng dẫn, phần cứng và AI & IoT'
          }
          centerLabel={isEn ? 'Topics' : 'Chuyên đề'}
          centerValue={
            isEn
              ? `${categorySegments.length} topics`
              : `${categorySegments.length} nhóm`
          }
          segments={categorySegments}
          valueFormatter={(v) => (isEn ? `${v} articles` : `${v} bài viết`)}
        />
      </div>

      {/* Filter Pills, Search & Create Article Button */}
      <div
        className="vc-card-flat"
        style={{
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', flex: '1 1 260px', maxWidth: '420px' }}>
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
                  ? 'Search article title, author, topic...'
                  : 'Tìm tiêu đề bài viết, tác giả, chuyên mục...'
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ paddingLeft: '36px' }}
            />
          </div>

          <button
            type="button"
            className="vc-btn vc-btn-primary vc-btn-sm"
            onClick={openCreateEditor}
          >
            <IconPlus size={15} />
            <span>{isEn ? 'New Technical Article' : 'Viết bài kỹ thuật mới'}</span>
          </button>
        </div>

        <div
          className="vc-pills"
          role="tablist"
          aria-label={isEn ? 'Filter moderation status' : 'Lọc trạng thái kiểm duyệt'}
        >
          {[
            {
              key: 'all',
              label: isEn ? `All (${articles.length})` : `Tất cả (${articles.length})`,
            },
            {
              key: 'pending',
              label:
                pendingCount > 0
                  ? isEn
                    ? `Pending (${pendingCount})`
                    : `Chờ duyệt (${pendingCount})`
                  : isEn
                  ? 'Pending'
                  : 'Chờ duyệt',
            },
            { key: 'approved', label: isEn ? 'Approved' : 'Đã duyệt' },
            { key: 'rejected', label: isEn ? 'Rejected' : 'Đã từ chối' },
          ].map((pill) => (
            <button
              key={pill.key}
              type="button"
              className={`vc-pill${statusFilter === pill.key ? ' active' : ''}`}
              onClick={() => setStatusFilter(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Table */}
      <div className="vc-table-wrap">
        <table className="vc-table">
          <thead>
            <tr>
              <th>{isEn ? 'Article & Excerpt' : 'Bài viết & Tóm tắt'}</th>
              <th>{isEn ? 'Category' : 'Chuyên mục'}</th>
              <th>{isEn ? 'Author & Reads' : 'Tác giả & Lượt đọc'}</th>
              <th>{isEn ? 'Status' : 'Trạng thái'}</th>
              <th style={{ textAlign: 'right' }}>
                {isEn ? 'Review & Edit' : 'Kiểm duyệt & Biên tập'}
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredArticles.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: '38px 16px',
                    textAlign: 'center',
                    color: 'var(--text-secondary)',
                  }}
                >
                  {isEn
                    ? 'No articles found in this filter.'
                    : 'Không có bài viết nào trong nhóm lọc này.'}
                </td>
              </tr>
            ) : (
              filteredArticles.map((art) => {
                const id = art._id || art.id || art.slug;
                const badge = approvalBadge(art, isEn);
                const status = art.approvalStatus || 'approved';
                const busy = reviewBusyId === id;

                return (
                  <tr
                    key={id}
                    style={{
                      opacity: art.isDeleted ? 0.72 : 1,
                    }}
                  >
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img
                          src={art.img || '/assets/posts/esp32 getting started.png'}
                          alt=""
                          onError={(e) => {
                            e.currentTarget.src = '/assets/posts/esp32 getting started.png';
                          }}
                          style={{
                            width: '56px',
                            height: '40px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            background: 'var(--bg-muted)',
                            border: '1px solid var(--border)',
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontWeight: 600,
                              color: 'var(--text-primary)',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '6px',
                              flexWrap: 'wrap',
                            }}
                          >
                            <span>{art.title}</span>
                            {art.featured ? (
                              <span className="vc-badge vc-badge-indigo">
                                {isEn ? 'Featured' : 'Nổi bật'}
                              </span>
                            ) : null}
                          </div>
                          <div
                            className="vc-text-muted"
                            style={{
                              fontSize: '0.78rem',
                              marginTop: '2px',
                              maxWidth: '340px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {art.excerpt || art.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="vc-badge vc-badge-blue">
                        {art.category || 'Tutorials'}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {art.authorName || 'WRECore Team'}
                      </div>
                      <div className="vc-text-muted" style={{ fontSize: '0.76rem' }}>
                        {art.published || (isEn ? 'Recently updated' : 'Mới cập nhật')} ·{' '}
                        {readsLabel(art.reads ?? 0)} {isEn ? 'reads' : 'lượt đọc'}
                      </div>
                    </td>

                    <td>
                      <span className={`vc-badge ${badge.cls}`}>{badge.text}</span>
                      {status === 'rejected' && art.rejectionReason ? (
                        <div
                          style={{
                            fontSize: '0.73rem',
                            color: 'var(--status-rose-text)',
                            marginTop: '4px',
                            maxWidth: '180px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                          title={art.rejectionReason}
                        >
                          {isEn ? 'Note:' : 'Ghi chú:'} {art.rejectionReason}
                        </div>
                      ) : null}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          flexWrap: 'wrap',
                          justifyContent: 'flex-end',
                        }}
                      >
                        <button
                          type="button"
                          className="vc-btn vc-btn-ghost vc-btn-sm"
                          onClick={() => {
                            setReviewingArticle(art);
                            setRejectReason(art.rejectionReason || '');
                          }}
                        >
                          <IconEye size={14} />
                          <span>{isEn ? 'Review' : 'Đọc duyệt'}</span>
                        </button>

                        {status !== 'approved' ? (
                          <button
                            type="button"
                            disabled={busy}
                            className="vc-btn vc-btn-soft vc-btn-sm"
                            onClick={() => triggerReview(art, 'approved')}
                          >
                            <IconCheck size={14} />
                            <span>{isEn ? 'Approve' : 'Duyệt'}</span>
                          </button>
                        ) : null}

                        <button
                          type="button"
                          className="vc-btn vc-btn-secondary vc-btn-sm"
                          onClick={() => openEditEditor(art)}
                        >
                          <IconEdit size={14} />
                          <span>{isEn ? 'Edit' : 'Sửa'}</span>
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

      {/* Article Review & Read Preview Modal */}
      {reviewingArticle ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-article-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setReviewingArticle(null);
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 230,
            background: 'var(--backdrop-bg)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="vc-card"
            style={{
              width: '100%',
              maxWidth: '840px',
              maxHeight: '90dvh',
              overflowY: 'auto',
              padding: 'clamp(20px, 3vw, 30px)',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '12px',
                paddingBottom: '14px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <h3 id="review-article-title" className="vc-h2" style={{ fontSize: '1.3rem' }}>
                  {reviewingArticle.title}
                </h3>
                <div className="vc-text-sub" style={{ fontSize: '0.84rem' }}>
                  {isEn ? 'Author:' : 'Tác giả:'}{' '}
                  <strong>{reviewingArticle.authorName || 'WRECore Team'}</strong> ·{' '}
                  {isEn ? 'Category:' : 'Chuyên mục:'}{' '}
                  <strong>{reviewingArticle.category || 'Tutorials'}</strong> ·{' '}
                  {reviewingArticle.minutes || 5} {isEn ? 'min read' : 'phút đọc'}
                </div>
              </div>

              <button
                type="button"
                className="vc-btn vc-btn-ghost vc-btn-sm"
                onClick={() => setReviewingArticle(null)}
                aria-label={isEn ? 'Close dialog' : 'Đóng cửa sổ'}
                style={{ padding: '6px' }}
              >
                <IconClose size={18} />
              </button>
            </div>

            {reviewingArticle.excerpt ? (
              <div className="vc-card-muted" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {reviewingArticle.excerpt}
              </div>
            ) : null}

            <div
              className="vc-prose"
              style={{
                maxWidth: '72ch',
                padding: '8px 2px',
              }}
              dangerouslySetInnerHTML={{
                __html: sanitizeRichHtml(
                  reviewingArticle.contentHtml ||
                    reviewingArticle.content ||
                    `<p>${
                      reviewingArticle.excerpt ||
                      (isEn
                        ? 'No detailed article body provided.'
                        : 'Bài viết chưa có nội dung chi tiết.')
                    }</p>`
                ),
              }}
            />

            <div
              style={{
                paddingTop: '14px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
              }}
            >
              <div>
                <label htmlFor="reject-reason-input" className="vc-label">
                  {isEn
                    ? 'Editorial feedback note (if rejecting)'
                    : 'Ghi chú phản hồi (nếu từ chối xuất bản)'}
                </label>
                <input
                  id="reject-reason-input"
                  type="text"
                  className="vc-input"
                  placeholder={
                    isEn
                      ? 'e.g. Please include GPIO pinout diagram or verify firmware snippet...'
                      : 'Ví dụ: Vui lòng bổ sung sơ đồ chân GPIO hoặc kiểm tra lại mã nguồn...'
                  }
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="vc-btn vc-btn-secondary"
                  onClick={() => setReviewingArticle(null)}
                >
                  {isEn ? 'Close' : 'Đóng'}
                </button>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={reviewBusyId === (reviewingArticle._id || reviewingArticle.id)}
                    className="vc-btn vc-btn-danger"
                    onClick={() =>
                      triggerReview(reviewingArticle, 'rejected', rejectReason)
                    }
                  >
                    {isEn ? 'Reject Article' : 'Từ chối bài viết'}
                  </button>
                  <button
                    type="button"
                    disabled={reviewBusyId === (reviewingArticle._id || reviewingArticle.id)}
                    className="vc-btn vc-btn-primary"
                    onClick={() => triggerReview(reviewingArticle, 'approved')}
                  >
                    <IconCheck size={16} />
                    <span>{isEn ? 'Approve & Publish' : 'Duyệt & Xuất bản'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Create / Edit Article Modal with ArticleContentBuilder */}
      {editorMode ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-article-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setEditorMode(null);
              setEditingArticle(null);
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 230,
            background: 'var(--backdrop-bg)',
            backdropFilter: 'blur(4px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
          }}
        >
          <div
            className="vc-card"
            style={{
              width: '100%',
              maxWidth: '920px',
              maxHeight: '92dvh',
              overflowY: 'auto',
              padding: 'clamp(20px, 3vw, 28px)',
              boxShadow: 'var(--shadow-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                paddingBottom: '12px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <h3 id="editor-article-title" className="vc-h3">
                {editorMode === 'create'
                  ? isEn
                    ? 'Compose New Technical Article'
                    : 'Soạn bài viết kỹ thuật mới'
                  : isEn
                  ? 'Edit Technical Article'
                  : 'Biên tập nội dung bài viết'}
              </h3>
              <button
                type="button"
                className="vc-btn vc-btn-ghost vc-btn-sm"
                onClick={() => {
                  setEditorMode(null);
                  setEditingArticle(null);
                }}
                aria-label={isEn ? 'Close dialog' : 'Đóng cửa sổ'}
                style={{ padding: '6px' }}
              >
                <IconClose size={18} />
              </button>
            </div>

            <form
              onSubmit={handleSaveEditor}
              style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
            >
              <div>
                <label htmlFor="art-title" className="vc-label">
                  {isEn ? 'Article Title *' : 'Tiêu đề bài viết *'}
                </label>
                <input
                  id="art-title"
                  type="text"
                  className="vc-input"
                  placeholder={
                    isEn
                      ? 'e.g. High-Speed SPI Display Interfacing on ESP32-S3'
                      : 'Ví dụ: Hướng dẫn giao tiếp SPI tốc độ cao trên ESP32-S3'
                  }
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>

              <div className="vc-grid-3" style={{ gap: '12px' }}>
                <div>
                  <label htmlFor="art-cat" className="vc-label">
                    {isEn ? 'Category *' : 'Chuyên mục *'}
                  </label>
                  <select
                    id="art-cat"
                    className="vc-select"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                  >
                    {BLOG_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="art-author" className="vc-label">
                    {isEn ? 'Author' : 'Tác giả'}
                  </label>
                  <input
                    id="art-author"
                    type="text"
                    className="vc-input"
                    value={form.authorName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, authorName: e.target.value }))
                    }
                  />
                </div>

                <div>
                  <label htmlFor="art-mins" className="vc-label">
                    {isEn ? 'Reading Time (min)' : 'Thời lượng đọc (phút)'}
                  </label>
                  <input
                    id="art-mins"
                    type="number"
                    min="1"
                    className="vc-input vc-mono"
                    value={form.minutes}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, minutes: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div className="vc-grid-2" style={{ gap: '12px' }}>
                <div>
                  <span className="vc-label">
                    {isEn ? 'Cover Image' : 'Ảnh bìa bài viết'}
                  </span>
                  <div
                    className="vc-card-muted"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div
                      style={{
                        width: '72px',
                        height: '52px',
                        borderRadius: '8px',
                        background: 'var(--bg-surface)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                        flexShrink: 0,
                      }}
                    >
                      {form.img ? (
                        <img
                          src={form.img}
                          alt=""
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      ) : (
                        <span className="vc-text-muted">
                          <IconUpload size={18} />
                        </span>
                      )}
                    </div>

                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label className="vc-btn vc-btn-secondary vc-btn-sm" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                        <IconUpload size={14} />
                        <span>{isEn ? 'Upload cover' : 'Tải ảnh bìa'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={handleCoverUpload}
                          style={{ display: 'none' }}
                        />
                      </label>
                      {uploadInfo ? (
                        <span style={{ fontSize: '0.75rem', color: 'var(--status-emerald-text)', fontWeight: 600 }}>
                          {isEn ? 'Selected' : 'Đã chọn'} {uploadInfo.name} ({uploadInfo.sizeKb} KB)
                        </span>
                      ) : (
                        <input
                          type="text"
                          className="vc-input"
                          placeholder={
                            isEn
                              ? 'Or paste URL (/assets/posts/...)'
                              : 'Hoặc dán URL (/assets/posts/...)'
                          }
                          value={form.img.startsWith('data:') ? '' : form.img}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, img: e.target.value }));
                            setUploadInfo(null);
                          }}
                          style={{ padding: '6px 10px', fontSize: '0.8rem' }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="art-excerpt" className="vc-label">
                    {isEn ? 'Short Excerpt' : 'Tóm tắt ngắn (Excerpt)'}
                  </label>
                  <textarea
                    id="art-excerpt"
                    rows={3}
                    className="vc-textarea"
                    placeholder={
                      isEn
                        ? 'Concise summary of this technical article...'
                        : 'Tóm tắt trọng tâm bài viết kỹ thuật...'
                    }
                    value={form.excerpt}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, excerpt: e.target.value }))
                    }
                  />
                </div>
              </div>

              <div>
                <span className="vc-label">
                  {isEn ? 'Structured Article Content' : 'Nội dung bài viết chi tiết'}
                </span>
                <ArticleContentBuilder
                  key={editingArticle?._id || editingArticle?.id || 'create-article'}
                  value={form.contentHtml}
                  onChange={(html) => setForm((prev) => ({ ...prev, contentHtml: html }))}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ flex: '1 1 240px' }}>
                  <label htmlFor="art-tags" className="vc-label">
                    {isEn ? 'Tags (comma-separated)' : 'Thẻ chủ đề (phân cách bằng dấu phẩy)'}
                  </label>
                  <input
                    id="art-tags"
                    type="text"
                    className="vc-input"
                    placeholder="ESP32, SPI, Embedded C, IoT"
                    value={form.tags}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tags: e.target.value }))
                    }
                  />
                </div>

                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginTop: '18px',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, featured: e.target.checked }))
                    }
                    style={{ width: '16px', height: '16px', accentColor: 'var(--accent)' }}
                  />
                  <span>{isEn ? 'Pin as Featured Article' : 'Ghim làm bài viết nổi bật'}</span>
                </label>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                  paddingTop: '12px',
                  borderTop: '1px solid var(--border)',
                }}
              >
                {editorMode === 'edit' && editingArticle ? (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="vc-btn vc-btn-secondary vc-btn-sm"
                      onClick={async () => {
                        const updated = await onToggleHideArticle(editingArticle);
                        if (updated) setEditingArticle(updated);
                      }}
                    >
                      {editingArticle.isDeleted
                        ? isEn
                          ? 'Restore to Blog'
                          : 'Hiện lại trên Blog'
                        : isEn
                        ? 'Hide Article'
                        : 'Tạm ẩn bài viết'}
                    </button>
                    <button
                      type="button"
                      className="vc-btn vc-btn-danger vc-btn-sm"
                      onClick={async () => {
                        const ok = await onDeleteArticle(
                          editingArticle._id || editingArticle.id,
                          editingArticle.title
                        );
                        if (ok) {
                          setEditorMode(null);
                          setEditingArticle(null);
                        }
                      }}
                    >
                      <IconTrash size={14} />
                      <span>{isEn ? 'Delete Permanently' : 'Xóa vĩnh viễn'}</span>
                    </button>
                  </div>
                ) : (
                  <span />
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="vc-btn vc-btn-secondary"
                    onClick={() => {
                      setEditorMode(null);
                      setEditingArticle(null);
                    }}
                  >
                    {isEn ? 'Cancel' : 'Hủy'}
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="vc-btn vc-btn-primary"
                  >
                    {saving
                      ? isEn
                        ? 'Saving...'
                        : 'Đang lưu...'
                      : editorMode === 'create'
                      ? isEn
                        ? 'Publish Article'
                        : 'Xuất bản bài viết'
                      : isEn
                      ? 'Save Changes'
                      : 'Lưu thay đổi'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
