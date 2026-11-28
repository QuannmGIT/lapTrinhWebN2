import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import {
  KpiStatCard,
  CategoryBarChart,
  StructureDonutChart,
} from '../components/charts/index.js';
import { useApi } from '../lib/useApi.js';
import { buildBlogAnalytics } from '../lib/analyticsData.js';
import { dateLabel, readsLabel } from '../lib/format.js';
import { useTranslation } from '../lib/i18n.jsx';
import { rankArticlesByQuery } from '../lib/fuzzySearch.js';
import { withImageWidth } from '../lib/imageOptimize.js';

const CATEGORY_DEFS = [
  { key: 'All', vi: 'Tất cả chuyên đề', en: 'All Topics' },
  { key: 'Tutorials', vi: 'Hướng dẫn thực hành', en: 'Tutorials' },
  { key: 'Technical', vi: 'Kiến trúc phần cứng', en: 'Hardware Architecture' },
  { key: 'AI & IoT', vi: 'AI & IoT Nhúng', en: 'Embedded AI & IoT' },
  { key: 'Reviews', vi: 'Đánh giá thiết bị', en: 'Hardware Reviews' },
  { key: 'Projects', vi: 'Thực hành lắp mạch', en: 'Hardware Builds' },
  { key: 'Tips & Tricks', vi: 'Tối ưu nguồn', en: 'Power & Lab Tips' },
];

const CATEGORY_BADGE = {
  Tutorials: 'vc-badge-blue',
  Technical: 'vc-badge-indigo',
  'AI & IoT': 'vc-badge-emerald',
  Reviews: 'vc-badge-amber',
  Projects: 'vc-badge-blue',
  'Tips & Tricks': 'vc-badge-slate',
};

const PAGE_SIZE = 9;

function ArticleCover({ item, priority = false, aspectRatio = '16 / 10' }) {
  const [failedKey, setFailedKey] = useState(null);
  const identity = `${item?.slug || ''}|${item?.img || ''}`;
  const hasImg = Boolean(item?.img) && failedKey !== identity;
  const resolvedSrc = hasImg ? withImageWidth(item.img, priority ? 880 : 540) : '';

  return (
    <div
      style={{
        position: 'relative',
        aspectRatio,
        width: '100%',
        background: 'var(--bg-muted)',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderBottom: aspectRatio === '16 / 10' ? '1px solid var(--border-subtle)' : undefined,
      }}
    >
      {hasImg ? (
        <img
          src={resolvedSrc}
          alt={item.title || ''}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onError={() => setFailedKey(identity)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      ) : (
        <svg
          width="42"
          height="42"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#64748B"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      )}
    </div>
  );
}

export default function BlogPage() {
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') ?? '';

  const [activeCat, setActiveCat] = useState('All');
  const [query, setQuery] = useState(initialQ);
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);

  const articlesApi = useApi('/api/articles', { limit: 48 });

  useEffect(() => {
    document.title = isEn
      ? 'Engineering Knowledge Hub — WRECore'
      : 'Thư viện Kiến thức Kỹ thuật — WRECore';
  }, [isEn]);

  const analytics = useMemo(
    () => buildBlogAnalytics(articlesApi.data, lang),
    [articlesApi.data, lang]
  );

  const categoryLabels = useMemo(
    () =>
      Object.fromEntries(
        CATEGORY_DEFS.map((c) => [c.key, isEn ? c.en : c.vi])
      ),
    [isEn]
  );

  const handleQueryChange = (nextVal) => {
    setQuery(nextVal);
    setPage(1);
    const nextParams = new URLSearchParams(searchParams);
    if (nextVal.trim()) {
      nextParams.set('q', nextVal);
    } else {
      nextParams.delete('q');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const trimmedQuery = query.trim();
  const isFiltering = activeCat !== 'All' || trimmedQuery !== '';

  const processedArticles = useMemo(() => {
    let list =
      activeCat === 'All'
        ? [...analytics.articlesList]
        : analytics.articlesList.filter((a) => a.category === activeCat);

    if (trimmedQuery) {
      list = rankArticlesByQuery(list, trimmedQuery);
    }

    if (sort === 'popular') {
      list = [...list].sort((a, b) => (Number(b.reads) || 0) - (Number(a.reads) || 0));
    } else if (sort === 'shortest') {
      list = [...list].sort((a, b) => (Number(a.minutes) || 5) - (Number(b.minutes) || 5));
    } else if (sort === 'oldest') {
      list = [...list].reverse();
    }

    return list;
  }, [analytics.articlesList, activeCat, trimmedQuery, sort]);

  const totalPages = Math.max(1, Math.ceil(processedArticles.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageSlice = processedArticles.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const showFeaturedHero = !isFiltering && safePage === 1 && pageSlice.length > 0;
  const featuredArticle = showFeaturedHero
    ? pageSlice.find((a) => a.featured) || pageSlice[0]
    : null;
  const gridArticles = featuredArticle
    ? pageSlice.filter((a) => a.slug !== featuredArticle.slug)
    : pageSlice;

  return (
    <div className="vc-page">
      <Navbar />

      <main className="vc-main">
        {/* Calm Read-Mode Header */}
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
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '24px',
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <h1 className="vc-h1">
                  {isEn
                    ? 'WRECore Knowledge & Technical Library'
                    : 'Thư viện Kiến thức & Tài liệu Kỹ thuật WRECore'}
                </h1>
                <p className="vc-lead">
                  {isEn
                    ? 'In-depth guides on microcontroller programming, embedded buses, low-power circuits, and lab bench diagnostics authored by WRECore engineers.'
                    : 'Bài viết chuyên sâu về lập trình vi điều khiển, giao thức truyền thông nhúng, tối ưu nguồn pin và kỹ năng đo kiểm phòng Lab do đội ngũ kỹ sư WRECore biên soạn.'}
                </p>
              </div>

              <Link to="/shop" className="vc-btn vc-btn-secondary">
                <span>{isEn ? 'Browse Components →' : 'Khám phá Linh kiện →'}</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Compact Knowledge Overview: KPIs + Topic Donut & Readership Bar */}
        <section
          className="vc-section-sm"
          aria-label={isEn ? 'Knowledge library overview' : 'Tổng quan thư viện kiến thức'}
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
              <StructureDonutChart
                title={isEn ? 'Technical Topic Composition' : 'Cơ cấu chuyên đề kỹ thuật'}
                subtitle={
                  isEn
                    ? 'Share of published guides across hardware & firmware domains'
                    : 'Tỷ trọng bài viết theo từng mảng kiến thức phần cứng & firmware'
                }
                centerLabel={isEn ? 'Topics' : 'Chuyên đề'}
                centerValue={
                  isEn
                    ? `${analytics.articlesList.length} posts`
                    : `${analytics.articlesList.length} bài`
                }
                segments={analytics.topicDonut}
                valueFormatter={(v) => (isEn ? `${v} articles` : `${v} bài viết`)}
              />

              <CategoryBarChart
                title={isEn ? 'Readership by Subject Area' : 'Mức độ quan tâm theo nhóm chủ đề'}
                subtitle={
                  isEn
                    ? 'Cumulative engineering reads across technical categories'
                    : 'Tổng lượt đọc tích lũy trên từng chuyên mục kỹ thuật'
                }
                items={analytics.categoryBars}
                horizontal
                valueFormatter={(v) =>
                  isEn
                    ? `${Number(v).toLocaleString('en-US')} reads`
                    : `${Number(v).toLocaleString('vi-VN')} lượt`
                }
              />
            </div>
          </div>
        </section>

        {/* Editorial Filter Bar & Article Index */}
        <section className="vc-section">
          <div className="vc-container" style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            {/* Filter Controls */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                paddingBottom: '20px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '14px',
                  flexWrap: 'wrap',
                }}
              >
                <div
                  className="vc-pills"
                  role="group"
                  aria-label={isEn ? 'Article categories' : 'Chuyên mục bài viết'}
                >
                  {CATEGORY_DEFS.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      className={`vc-pill${activeCat === cat.key ? ' active' : ''}`}
                      onClick={() => {
                        setActiveCat(cat.key);
                        setPage(1);
                      }}
                    >
                      {isEn ? cat.en : cat.vi}
                    </button>
                  ))}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <div style={{ position: 'relative', width: 'min(260px, 100%)' }}>
                    <input
                      type="search"
                      className="vc-input"
                      value={query}
                      onChange={(e) => handleQueryChange(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Search topics, ESP32, I2C, BMS...'
                          : 'Tìm chủ đề, ESP32, I2C, BMS...'
                      }
                      aria-label={isEn ? 'Search technical articles' : 'Tìm kiếm bài viết kỹ thuật'}
                      style={{ height: '38px', padding: '6px 12px 6px 34px', fontSize: '0.86rem' }}
                    />
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#64748B"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: '11px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        pointerEvents: 'none',
                      }}
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="M21 21l-4.35-4.35" />
                    </svg>
                  </div>

                  <select
                    className="vc-select"
                    value={sort}
                    onChange={(e) => {
                      setSort(e.target.value);
                      setPage(1);
                    }}
                    aria-label={isEn ? 'Sort articles' : 'Sắp xếp bài viết'}
                    style={{ width: 'auto', height: '38px', padding: '6px 12px', fontSize: '0.85rem' }}
                  >
                    <option value="newest">{isEn ? 'Newest' : 'Mới nhất'}</option>
                    <option value="popular">{isEn ? 'Most Read' : 'Đọc nhiều nhất'}</option>
                    <option value="shortest">{isEn ? 'Quick Read' : 'Đọc nhanh'}</option>
                    <option value="oldest">{isEn ? 'Oldest' : 'Cũ nhất'}</option>
                  </select>
                </div>
              </div>

              {isFiltering ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    flexWrap: 'wrap',
                    fontSize: '0.85rem',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>
                    {isEn ? (
                      <>
                        Showing <strong className="vc-tabular">{processedArticles.length}</strong> matching articles
                        {trimmedQuery ? ` for “${trimmedQuery}”` : ''}
                      </>
                    ) : (
                      <>
                        Hiển thị <strong className="vc-tabular">{processedArticles.length}</strong> bài viết phù hợp
                        {trimmedQuery ? ` cho từ khóa “${trimmedQuery}”` : ''}
                      </>
                    )}
                  </span>
                  <button
                    type="button"
                    className="vc-btn vc-btn-ghost vc-btn-sm"
                    onClick={() => {
                      setActiveCat('All');
                      handleQueryChange('');
                    }}
                  >
                    {isEn ? 'Clear filters' : 'Xóa bộ lọc'}
                  </button>
                </div>
              ) : null}
            </div>

            {/* Featured Editorial Lead Article */}
            {featuredArticle ? (
              <Link
                to={`/blog/${featuredArticle.slug}`}
                className="vc-card vc-card-interactive"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
                  textDecoration: 'none',
                }}
              >
                <ArticleCover item={featuredArticle} priority aspectRatio="16 / 10" />

                <div
                  style={{
                    padding: 'clamp(22px, 3.2vw, 36px)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    gap: '14px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className={`vc-badge ${CATEGORY_BADGE[featuredArticle.category] || 'vc-badge-blue'}`}>
                      {categoryLabels[featuredArticle.category] ||
                        featuredArticle.catLabel ||
                        featuredArticle.category}
                    </span>
                    <span className="vc-mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {featuredArticle.minutes || 6} {isEn ? 'min read' : 'phút đọc'} ·{' '}
                      {readsLabel(featuredArticle.reads)} {isEn ? 'reads' : 'lượt đọc'}
                    </span>
                  </div>

                  <h2 className="vc-h2" style={{ lineHeight: 1.28 }}>
                    {featuredArticle.title}
                  </h2>

                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.95rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.68,
                      maxWidth: '62ch',
                    }}
                  >
                    {featuredArticle.excerpt}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      paddingTop: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                      {featuredArticle.author || 'WRECore Lab'} ·{' '}
                      {dateLabel(featuredArticle.published, lang)}
                    </span>
                    <span
                      style={{
                        fontSize: '0.88rem',
                        fontWeight: 700,
                        color: 'var(--accent)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                      }}
                    >
                      <span>{isEn ? 'Read full guide' : 'Đọc bài chuyên sâu'}</span>
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            ) : null}

            {/* Clean Editorial Article Grid */}
            {processedArticles.length === 0 ? (
              <div
                className="vc-card-flat"
                style={{
                  textAlign: 'center',
                  padding: '48px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '12px',
                }}
              >
                <h3 className="vc-h3">
                  {isEn
                    ? 'No articles matched your current filter'
                    : 'Chưa có bài viết khớp truy vấn tìm kiếm'}
                </h3>
                <p className="vc-text-sub" style={{ margin: 0, maxWidth: '46ch' }}>
                  {isEn
                    ? 'Try shorter keywords such as ESP32, Arduino, I2C, SPI, TFLite, or select All Topics.'
                    : 'Hãy thử từ khóa ngắn gọn hơn như ESP32, Arduino, I2C, SPI, TFLite hoặc chọn chuyên mục Tất cả chuyên đề.'}
                </p>
                <button
                  type="button"
                  className="vc-btn vc-btn-secondary vc-btn-sm"
                  onClick={() => {
                    setActiveCat('All');
                    handleQueryChange('');
                  }}
                >
                  {isEn ? 'View all articles' : 'Xem toàn bộ thư viện'}
                </button>
              </div>
            ) : gridArticles.length > 0 ? (
              <div className="vc-grid-3">
                {gridArticles.map((art) => (
                  <Link
                    key={art.slug}
                    to={`/blog/${art.slug}`}
                    className="vc-card vc-card-interactive"
                    style={{
                      padding: 0,
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column',
                      textDecoration: 'none',
                    }}
                  >
                    <ArticleCover item={art} />

                    <div
                      style={{
                        padding: '18px 20px 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px',
                        flex: 1,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className={`vc-badge ${CATEGORY_BADGE[art.category] || 'vc-badge-slate'}`}>
                          {categoryLabels[art.category] || art.catLabel || art.category}
                        </span>
                        <span className="vc-mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {art.minutes || 5} {isEn ? 'min' : 'phút'} · {readsLabel(art.reads)}{' '}
                          {isEn ? 'reads' : 'đọc'}
                        </span>
                      </div>

                      <h3
                        className="vc-h3"
                        style={{
                          fontSize: '1.04rem',
                          lineHeight: 1.38,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {art.title}
                      </h3>

                      <p
                        style={{
                          margin: 0,
                          fontSize: '0.86rem',
                          color: 'var(--text-secondary)',
                          lineHeight: 1.6,
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {art.excerpt}
                      </p>

                      <div
                        style={{
                          marginTop: 'auto',
                          paddingTop: '12px',
                          borderTop: '1px solid var(--border-subtle)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          fontSize: '0.8rem',
                        }}
                      >
                        <span style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                          {art.author || 'WRECore Lab'} · {dateLabel(art.published, lang)}
                        </span>
                        <span style={{ color: 'var(--accent)', fontWeight: 600 }}>
                          {isEn ? 'Read →' : 'Đọc →'}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}

            {/* Pagination */}
            {totalPages > 1 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  paddingTop: '8px',
                }}
              >
                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`vc-btn vc-btn-sm ${
                      safePage === pageNum ? 'vc-btn-primary' : 'vc-btn-secondary'
                    }`}
                    onClick={() => {
                      setPage(pageNum);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
