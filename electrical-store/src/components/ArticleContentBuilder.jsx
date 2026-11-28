import { useEffect, useRef, useState } from 'react';
import { compressImageFile } from '../lib/imageOptimize.js';
import { sanitizeRichHtml } from '../lib/sanitizeHtml.js';
import { useTranslation } from '../lib/i18n.jsx';

let blockSeq = 1;
function createBlockId(suffix = '') {
  blockSeq += 1;
  return suffix ? `b_${blockSeq}_${suffix}` : `b_${blockSeq}`;
}

function compileBlocksToHtml(blocks) {
  let h2Count = 0;
  return blocks
    .map((b) => {
      const text = b.content || '';
      if (!text.trim()) return '';
      switch (b.type) {
        case 'h2':
          return `<h2 id="s${h2Count++}">${text.trim()}</h2>`;
        case 'h3':
          return `<h3>${text.trim()}</h3>`;
        case 'code': {
          const escaped = text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
          return `<pre><code>${escaped.trim()}</code></pre>`;
        }
        case 'info':
          return `<div class="info-box"><p>${text.trim().replace(/\n/g, '<br/>')}</p></div>`;
        case 'quote':
          return `<blockquote><p>${text.trim().replace(/\n/g, '<br/>')}</p></blockquote>`;
        case 'list': {
          const lines = text
            .split('\n')
            .map((l) => l.trim().replace(/^[•\-*]\s*/, ''))
            .filter(Boolean);
          return lines.length ? `<ul>${lines.map((li) => `<li>${li}</li>`).join('')}</ul>` : '';
        }
        case 'image':
          return `<figure style="margin: 20px 0; text-align: center;"><img src="${text.trim()}" alt="Technical figure" style="max-width: 100%; border-radius: 12px; border: 1px solid #E2E8F0;" /></figure>`;
        default:
          return `<p>${text.trim().replace(/\n/g, '<br/>')}</p>`;
      }
    })
    .filter(Boolean)
    .join('\n\n');
}

function parseHtmlToBlocks(htmlString, isEn = false) {
  if (!htmlString || !htmlString.trim()) {
    return [
      {
        id: createBlockId('1'),
        type: 'h2',
        content: isEn ? 'Technical Overview' : 'Tổng quan kỹ thuật',
      },
      { id: createBlockId('2'), type: 'p', content: '' },
    ];
  }

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const children = Array.from(doc.body.children);
    if (!children.length) {
      return [{ id: createBlockId(), type: 'p', content: htmlString.trim() }];
    }

    const parsed = children.map((el, idx) => {
      const tag = el.tagName.toLowerCase();
      const id = createBlockId(String(idx));
      if (tag === 'h2') return { id, type: 'h2', content: el.textContent.trim() };
      if (tag === 'h3') return { id, type: 'h3', content: el.textContent.trim() };
      if (tag === 'pre') {
        const code = el.querySelector('code');
        return { id, type: 'code', content: code ? code.textContent : el.textContent };
      }
      if (el.classList.contains('info-box')) {
        return { id, type: 'info', content: el.textContent.trim() };
      }
      if (tag === 'blockquote') {
        return { id, type: 'quote', content: el.textContent.trim() };
      }
      if (tag === 'ul' || tag === 'ol') {
        const items = Array.from(el.querySelectorAll('li')).map((li) => li.textContent.trim());
        return { id, type: 'list', content: items.join('\n') };
      }
      if (tag === 'figure' || tag === 'img') {
        const img = tag === 'img' ? el : el.querySelector('img');
        return { id, type: 'image', content: img?.getAttribute('src') || '' };
      }
      return { id, type: 'p', content: el.textContent.trim() };
    });

    return parsed.length ? parsed : [{ id: createBlockId(), type: 'p', content: '' }];
  } catch {
    return [{ id: createBlockId(), type: 'p', content: htmlString }];
  }
}

export default function ArticleContentBuilder({ value = '', onChange }) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';

  const blockTypes = isEn
    ? [
        { key: 'h2', label: 'Section Heading (H2)' },
        { key: 'h3', label: 'Sub-heading (H3)' },
        { key: 'p', label: 'Paragraph (P)' },
        { key: 'code', label: 'Code Block (Code)' },
        { key: 'info', label: 'Technical Callout' },
        { key: 'quote', label: 'Quote' },
        { key: 'list', label: 'Bullet List' },
        { key: 'image', label: 'Figure / Diagram' },
      ]
    : [
        { key: 'h2', label: 'Tiêu đề mục (H2)' },
        { key: 'h3', label: 'Tiêu đề phụ (H3)' },
        { key: 'p', label: 'Đoạn văn (P)' },
        { key: 'code', label: 'Mã nguồn (Code)' },
        { key: 'info', label: 'Ghi chú kỹ thuật' },
        { key: 'quote', label: 'Trích dẫn' },
        { key: 'list', label: 'Danh sách' },
        { key: 'image', label: 'Hình minh họa' },
      ];

  const [mode, setMode] = useState('builder');
  const [blocks, setBlocks] = useState(() => parseHtmlToBlocks(value, isEn));
  const lastEmittedRef = useRef(value);

  useEffect(() => {
    if (typeof value === 'string' && value !== lastEmittedRef.current) {
      lastEmittedRef.current = value;
      setBlocks(parseHtmlToBlocks(value, isEn));
    }
  }, [value, isEn]);

  const commit = (updater) => {
    setBlocks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      const html = compileBlocksToHtml(next);
      lastEmittedRef.current = html;
      onChange?.(html);
      return next;
    });
  };

  const handleImageFile = async (blockId, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    try {
      const res = await compressImageFile(file, { maxWidth: 1080, maxHeight: 780 });
      commit((prev) => prev.map((b) => (b.id === blockId ? { ...b, content: res.dataUrl } : b)));
    } catch {
      /* ignore invalid image */
    }
  };

  return (
    <div
      className="vc-card-flat"
      style={{ display: 'flex', flexDirection: 'column', gap: '14px', padding: '16px' }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          flexWrap: 'wrap',
          paddingBottom: '10px',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <div className="vc-segmented">
          <button
            type="button"
            className={`vc-segment-btn${mode === 'builder' ? ' active' : ''}`}
            onClick={() => setMode('builder')}
          >
            {isEn ? `Block Builder (${blocks.length})` : `Trình dựng khối (${blocks.length})`}
          </button>
          <button
            type="button"
            className={`vc-segment-btn${mode === 'preview' ? ' active' : ''}`}
            onClick={() => setMode('preview')}
          >
            {isEn ? 'Live Preview' : 'Xem trước bài viết'}
          </button>
        </div>

        <button
          type="button"
          className="vc-btn vc-btn-soft vc-btn-sm"
          onClick={() =>
            commit((prev) => [...prev, { id: createBlockId(), type: 'p', content: '' }])
          }
        >
          {isEn ? '+ Add Block' : '+ Thêm khối nội dung'}
        </button>
      </div>

      {mode === 'builder' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {blocks.map((block, idx) => (
            <div
              key={block.id}
              style={{
                background: 'var(--bg-muted)',
                borderRadius: '12px',
                padding: '12px',
                border: '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="vc-badge vc-badge-slate">#{idx + 1}</span>
                  <select
                    value={block.type}
                    onChange={(e) =>
                      commit((prev) =>
                        prev.map((b) => (b.id === block.id ? { ...b, type: e.target.value } : b))
                      )
                    }
                    className="vc-select"
                    style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem' }}
                  >
                    {blockTypes.map((t) => (
                      <option key={t.key} value={t.key}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    className="vc-btn vc-btn-secondary vc-btn-sm"
                    onClick={() =>
                      commit((prev) => {
                        const copy = [...prev];
                        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                        return copy;
                      })
                    }
                  >
                    {isEn ? 'Up' : 'Lên'}
                  </button>
                  <button
                    type="button"
                    disabled={idx === blocks.length - 1}
                    className="vc-btn vc-btn-secondary vc-btn-sm"
                    onClick={() =>
                      commit((prev) => {
                        const copy = [...prev];
                        [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                        return copy;
                      })
                    }
                  >
                    {isEn ? 'Down' : 'Xuống'}
                  </button>
                  <button
                    type="button"
                    className="vc-btn vc-btn-danger vc-btn-sm"
                    onClick={() =>
                      commit((prev) =>
                        prev.length <= 1
                          ? [{ id: createBlockId(), type: 'p', content: '' }]
                          : prev.filter((b) => b.id !== block.id)
                      )
                    }
                  >
                    {isEn ? 'Delete' : 'Xóa'}
                  </button>
                </div>
              </div>

              {block.type === 'image' ? (
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <label className="vc-btn vc-btn-secondary vc-btn-sm" style={{ cursor: 'pointer' }}>
                    {isEn ? 'Upload Image' : 'Tải ảnh từ máy'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageFile(block.id, e)}
                      style={{ display: 'none' }}
                    />
                  </label>
                  <input
                    type="text"
                    className="vc-input"
                    style={{ flex: 1, minWidth: '200px' }}
                    placeholder={
                      isEn ? 'Or paste image URL (/assets/posts/...)' : 'Hoặc dán URL hình ảnh (/assets/posts/...)'
                    }
                    value={block.content.startsWith('data:') ? '' : block.content}
                    onChange={(e) =>
                      commit((prev) =>
                        prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
                      )
                    }
                  />
                </div>
              ) : (
                <textarea
                  rows={block.type === 'code' ? 5 : block.type === 'h2' || block.type === 'h3' ? 2 : 3}
                  className="vc-textarea"
                  style={{
                    fontFamily: block.type === 'code' ? 'var(--font-mono)' : 'var(--font-sans)',
                  }}
                  placeholder={isEn ? 'Enter block content...' : 'Nhập nội dung khối...'}
                  value={block.content}
                  onChange={(e) =>
                    commit((prev) =>
                      prev.map((b) => (b.id === block.id ? { ...b, content: e.target.value } : b))
                    )
                  }
                />
              )}
            </div>
          ))}
        </div>
      ) : (
        <div
          className="vc-prose"
          style={{ padding: '12px 6px' }}
          dangerouslySetInnerHTML={{
            __html: sanitizeRichHtml(compileBlocksToHtml(blocks)),
          }}
        />
      )}
    </div>
  );
}
