import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { useApi } from '../lib/useApi.js';
import { FALLBACK_ARTICLES } from '../lib/analyticsData.js';
import { dateLabel, readsLabel } from '../lib/format.js';
import { useTranslation } from '../lib/i18n.jsx';
import { sanitizeHtml } from '../lib/sanitizeHtml.js';
import { withImageWidth } from '../lib/imageOptimize.js';
import { useToast } from '../lib/toast.jsx';

const CATEGORY_LABELS = {
  vi: {
    Tutorials: 'Hướng dẫn thực hành',
    Technical: 'Kiến trúc phần cứng',
    'AI & IoT': 'AI & IoT Nhúng',
    Reviews: 'Đánh giá thiết bị',
    Projects: 'Thực hành lắp mạch',
    'Tips & Tricks': 'Tối ưu nguồn',
  },
  en: {
    Tutorials: 'Tutorials',
    Technical: 'Hardware Architecture',
    'AI & IoT': 'Embedded AI & IoT',
    Reviews: 'Hardware Reviews',
    Projects: 'Hardware Builds',
    'Tips & Tricks': 'Power & Lab Tips',
  },
};

function HeroFigure({ post }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const src = post?.img ? withImageWidth(post.img, 1080) : '';
  const showImage = Boolean(src) && failedSrc !== src;

  if (!showImage) return null;

  return (
    <figure
      style={{
        margin: '0 0 32px',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
        background: 'var(--bg-muted)',
        border: '1px solid var(--border)',
        aspectRatio: '16 / 9',
      }}
    >
      <img
        src={src}
        alt={post.title || ''}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        onError={() => setFailedSrc(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />
    </figure>
  );
}

function RelatedArticles({ category, currentSlug, lang }) {
  const isEn = lang === 'en';
  const catMap = CATEGORY_LABELS[isEn ? 'en' : 'vi'];

  const relatedApi = useApi('/api/articles', {
    category: category || undefined,
    sort: 'popular',
    limit: 6,
  });

  const relatedList = useMemo(() => {
    const liveItems = Array.isArray(relatedApi.data?.items) ? relatedApi.data.items : [];
    const pool = liveItems.length > 0 ? liveItems : FALLBACK_ARTICLES;
    const sameCategory = pool.filter(
      (a) => a.slug !== currentSlug && (!category || a.category === category)
    );
    const others = pool.filter(
      (a) => a.slug !== currentSlug && !sameCategory.some((s) => s.slug === a.slug)
    );
    return [...sameCategory, ...others].slice(0, 3);
  }, [relatedApi.data, category, currentSlug]);

  if (relatedList.length === 0) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {relatedList.map((item) => (
        <Link
          key={item.slug}
          to={`/blog/${item.slug}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
            padding: '10px 12px',
            borderRadius: '10px',
            background: 'var(--bg-muted)',
            transition: 'background-color 0.15s ease',
          }}
        >
          <span
            style={{
              fontSize: '0.86rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              lineHeight: 1.4,
            }}
          >
            {item.title}
          </span>
          <span className="vc-mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
            {item.minutes || 6} {isEn ? 'min read' : 'phút đọc'} ·{' '}
            {catMap[item.category] || item.category}
          </span>
        </Link>
      ))}
    </div>
  );
}

export default function PostPage() {
  const { slug } = useParams();
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const catMap = CATEGORY_LABELS[isEn ? 'en' : 'vi'];

  const toast = useToast();
  const articleApi = useApi(`/api/articles/${slug}`);
  const [progress, setProgress] = useState(0);
  const [copied, setCopied] = useState(false);

  const fallbackMatch = useMemo(
    () => FALLBACK_ARTICLES.find((a) => a.slug === slug) || null,
    [slug]
  );

  const post = articleApi.data || fallbackMatch;
  const isNotFound = !post && !articleApi.loading;

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} — WRECore ${isEn ? 'Knowledge' : 'Kiến thức'}`;
    } else if (isNotFound) {
      document.title = isEn
        ? 'Article Not Found — WRECore'
        : 'Không tìm thấy bài viết — WRECore';
    }
  }, [post?.title, isNotFound, isEn]);

  useEffect(() => {
    const handleScroll = () => {
      const el = document.getElementById('vc-article-body');
      if (!el) {
        setProgress(0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.5);
      const currentRead = Math.max(0, -rect.top);
      setProgress(Math.min(100, Math.round((currentRead / totalScrollable) * 100)));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [slug]);

  const handleCopyLink = () => {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      toast?.(isEn ? 'Article link copied to clipboard' : 'Đã sao chép liên kết bài viết');
      setTimeout(() => setCopied(false), 1800);
    });
  };

  const relatedHardwareQuery =
    (Array.isArray(post?.tags) && post.tags[0]) || post?.category || 'ESP32';

  return (
    <div className="vc-page">
      {/* Subtle Top Reading Progress Bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          height: '3px',
          width: `${progress}%`,
          backgroundColor: 'var(--accent)',
          zIndex: 160,
          transition: 'width 0.1s linear',
        }}
      />

      <Navbar />

      <main className="vc-main">
        <style>{`
          .vc-post-layout {
            display: grid;
            grid-template-columns: minmax(0, 72ch) minmax(250px, 310px);
            justify-content: space-between;
            gap: clamp(28px, 4.5vw, 56px);
            align-items: start;
          }
          .vc-post-aside {
            position: sticky;
            top: 90px;
            display: flex;
            flex-direction: column;
            gap: 20px;
          }
          @media (max-width: 1024px) {
            .vc-post-layout {
              grid-template-columns: minmax(0, 1fr);
            }
            .vc-post-aside {
              position: static;
            }
          }
        `}</style>

        <div className="vc-container vc-section">
          {/* Breadcrumb Back Navigation */}
          <div style={{ marginBottom: '24px' }}>
            <Link
              to="/blog"
              className="vc-btn vc-btn-ghost vc-btn-sm"
              style={{ paddingLeft: '8px', color: 'var(--text-secondary)' }}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              <span>{isEn ? 'Back to Knowledge Hub' : 'Quay lại Thư viện Kiến thức'}</span>
            </Link>
          </div>

          {articleApi.loading && !post ? (
            <div className="vc-card-flat" style={{ maxWidth: '72ch', padding: '40px 28px' }}>
              <p className="vc-text-sub" style={{ margin: 0 }}>
                {isEn
                  ? 'Loading technical article...'
                  : 'Đang tải nội dung bài viết kỹ thuật...'}
              </p>
            </div>
          ) : isNotFound ? (
            <div
              className="vc-card-flat"
              style={{
                maxWidth: '640px',
                padding: '44px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                alignItems: 'flex-start',
              }}
            >
              <h1 className="vc-h2">
                {isEn
                  ? 'Article not found or moved'
                  : 'Bài viết không tồn tại hoặc đã chuyển chuyên mục'}
              </h1>
              <p className="vc-text-sub" style={{ margin: 0 }}>
                {isEn
                  ? 'Return to the Knowledge Hub to browse the latest guides on ESP32, Arduino, embedded protocols, and bench instruments.'
                  : 'Bạn có thể quay về trang tổng hợp để tra cứu các hướng dẫn mới nhất về ESP32, Arduino, giao thức nhúng và thiết bị đo kiểm.'}
              </p>
              <Link to="/blog" className="vc-btn vc-btn-primary">
                {isEn ? 'Go to Knowledge Hub' : 'Về Thư viện Kiến thức'}
              </Link>
            </div>
          ) : (
            <div className="vc-post-layout">
              {/* Primary Distraction-Free Editorial Column (<= 72ch) */}
              <article id="vc-article-body" style={{ minWidth: 0 }}>
                <header style={{ marginBottom: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <span className="vc-badge vc-badge-blue">
                      {catMap[post.category] ||
                        post.catLabel ||
                        post.category ||
                        (isEn ? 'Technical' : 'Kỹ thuật')}
                    </span>
                  </div>

                  <h1 className="vc-h1" style={{ lineHeight: 1.22 }}>
                    {post.title}
                  </h1>

                  {post.excerpt ? (
                    <p className="vc-lead" style={{ maxWidth: '70ch' }}>
                      {post.excerpt}
                    </p>
                  ) : null}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      flexWrap: 'wrap',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--border)',
                      fontSize: '0.85rem',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <strong style={{ color: 'var(--text-primary)' }}>
                        {post.author || 'WRECore Lab'}
                      </strong>
                      <span>·</span>
                      <span>{dateLabel(post.published, lang)}</span>
                      <span>·</span>
                      <span className="vc-tabular">
                        {post.minutes || 6} {isEn ? 'min read' : 'phút đọc'}
                      </span>
                      {post.reads ? (
                        <>
                          <span>·</span>
                          <span className="vc-tabular">
                            {readsLabel(post.reads)} {isEn ? 'reads' : 'lượt đọc'}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      className="vc-btn vc-btn-secondary vc-btn-sm"
                      onClick={handleCopyLink}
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
                        {copied ? (
                          <polyline points="20 6 9 17 4 12" />
                        ) : (
                          <>
                            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                          </>
                        )}
                      </svg>
                      <span>
                        {copied
                          ? isEn
                            ? 'Copied'
                            : 'Đã sao chép'
                          : isEn
                          ? 'Copy link'
                          : 'Sao chép liên kết'}
                      </span>
                    </button>
                  </div>
                </header>

                <HeroFigure post={post} />

                {/* Sanitized Editorial HTML Content (max-width: 72ch via .vc-prose) */}
                <div
                  className="vc-prose"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content || '') }}
                />

                {/* Tags & Related Component Action */}
                <footer
                  style={{
                    marginTop: '40px',
                    paddingTop: '24px',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '20px',
                  }}
                >
                  {Array.isArray(post.tags) && post.tags.length > 0 ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                        {isEn ? 'Related topics:' : 'Chủ đề liên quan:'}
                      </span>
                      {post.tags.map((tag) => (
                        <Link
                          key={tag}
                          to={`/blog?q=${encodeURIComponent(tag)}`}
                          className="vc-pill"
                          style={{ padding: '5px 12px', fontSize: '0.8rem' }}
                        >
                          {tag}
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  <div
                    className="vc-card-flat"
                    style={{
                      background: 'var(--bg-surface)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <h3 className="vc-h3" style={{ fontSize: '1rem' }}>
                        {isEn
                          ? 'Build with verified components from this guide'
                          : 'Thực hành ngay với linh kiện chuẩn trong bài viết'}
                      </h3>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                        {isEn
                          ? 'Find matching microcontrollers, sensors, and bench instruments in our catalog.'
                          : 'Tra cứu nhanh các module, vi điều khiển và thiết bị đo kiểm tương thích tại cửa hàng.'}
                      </p>
                    </div>
                    <Link
                      to={`/shop?q=${encodeURIComponent(relatedHardwareQuery)}`}
                      className="vc-btn vc-btn-primary vc-btn-sm"
                    >
                      <span>
                        {isEn
                          ? `Shop ${relatedHardwareQuery}`
                          : `Tìm linh kiện ${relatedHardwareQuery}`}
                      </span>
                      <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </footer>
              </article>

              {/* Calm Sticky Sidebar: Table of Contents & Related Articles */}
              <aside
                className="vc-post-aside"
                aria-label={isEn ? 'Table of contents and related posts' : 'Mục lục và bài viết liên quan'}
              >
                {Array.isArray(post.toc) && post.toc.length > 0 ? (
                  <div className="vc-card-flat" style={{ padding: '18px 20px' }}>
                    <h2
                      style={{
                        fontSize: '0.88rem',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        marginBottom: '12px',
                      }}
                    >
                      {isEn ? 'Table of Contents' : 'Mục lục bài viết'}
                    </h2>
                    <nav aria-label={isEn ? 'Article sections' : 'Mục lục nội dung'}>
                      <ul
                        style={{
                          listStyle: 'none',
                          margin: 0,
                          padding: 0,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                        }}
                      >
                        {post.toc.map((heading, idx) => (
                          <li key={`${heading}-${idx}`}>
                            <a
                              href={`#s${idx}`}
                              style={{
                                display: 'block',
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                                lineHeight: 1.45,
                                padding: '4px 0',
                              }}
                            >
                              {heading}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </div>
                ) : null}

                <div className="vc-card-flat" style={{ padding: '18px 20px' }}>
                  <h2
                    style={{
                      fontSize: '0.88rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      marginBottom: '12px',
                    }}
                  >
                    {isEn ? 'Related Articles' : 'Bài viết cùng chuyên mục'}
                  </h2>
                  <RelatedArticles
                    category={post.category}
                    currentSlug={post.slug || slug}
                    lang={lang}
                  />
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
