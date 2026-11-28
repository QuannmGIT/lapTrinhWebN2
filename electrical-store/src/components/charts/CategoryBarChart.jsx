import { useState } from 'react';
import { compactNumber } from '../../lib/format.js';
import { useTranslation } from '../../lib/i18n.jsx';

const PALETTE = ['#2563EB', '#10B981', '#0EA5E9', '#F59E0B', '#6366F1', '#EF4444'];

export default function CategoryBarChart({
  title,
  subtitle,
  items = [],
  valueFormatter,
  horizontal = false,
  height = 260,
}) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const safeItems = Array.isArray(items) ? items : [];
  const total = safeItems.reduce((s, it) => s + (Number(it.value) || 0), 0) || 1;
  const maxVal = Math.max(1, ...safeItems.map((it) => Number(it.value) || 0));

  const formatVal = (v) =>
    valueFormatter
      ? valueFormatter(v)
      : Number(v ?? 0).toLocaleString(isEn ? 'en-US' : 'vi-VN');

  const formatCompact = (v) => {
    if (valueFormatter) {
      const full = valueFormatter(v);
      if (full.length <= 10) return full;
    }
    return compactNumber(v);
  };

  const activeItem =
    hoveredIdx !== null && safeItems[hoveredIdx] ? safeItems[hoveredIdx] : null;

  if (horizontal) {
    return (
      <div className="vc-chart-card" onMouseLeave={() => setHoveredIdx(null)}>
        {(title || subtitle) && (
          <div className="vc-chart-header">
            <div>
              {title ? <h3 className="vc-chart-title">{title}</h3> : null}
              {subtitle ? <p className="vc-chart-subtitle">{subtitle}</p> : null}
            </div>
          </div>
        )}

        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '13px' }}>
          {safeItems.map((item, idx) => {
            const val = Number(item.value) || 0;
            const pctWidth = Math.max(4, (val / maxVal) * 100);
            const sharePct = ((val / total) * 100).toFixed(1);
            const barColor = item.color || PALETTE[idx % PALETTE.length];
            const isHovered = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHovered;

            return (
              <div
                key={`${item.label}-${idx}`}
                tabIndex={0}
                role="button"
                aria-label={`${item.label}: ${formatVal(val)} (${sharePct}%)`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  opacity: isDimmed ? 0.65 : 1,
                  transition: 'opacity 0.15s ease',
                  cursor: 'pointer',
                  outlineOffset: '3px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    fontSize: '0.84rem',
                  }}
                >
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.label}
                  </span>
                  <span
                    className="vc-mono"
                    style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}
                  >
                    {formatVal(val)}
                    {item.secondaryValue ? (
                      <span style={{ color: 'var(--text-muted)', fontWeight: 500, marginLeft: '8px' }}>
                        · {item.secondaryValue}
                      </span>
                    ) : null}
                  </span>
                </div>

                <svg width="100%" height="12" viewBox="0 0 400 12" preserveAspectRatio="none">
                  <rect x="0" y="0" width="400" height="12" rx="6" fill="#F1F5F9" />
                  <rect
                    x="0"
                    y="0"
                    width={(pctWidth * 4).toFixed(1)}
                    height="12"
                    rx="6"
                    fill={barColor}
                  />
                </svg>
              </div>
            );
          })}

          {activeItem ? (
            <div
              className="vc-tooltip"
              role="tooltip"
              style={{
                top: '0',
                right: '8px',
              }}
            >
              <div className="vc-tooltip-title">{activeItem.label}</div>
              <div className="vc-tooltip-row">
                <span className="vc-tooltip-label">{isEn ? 'Value' : 'Giá trị'}</span>
                <span className="vc-tooltip-val">{formatVal(activeItem.value)}</span>
              </div>
              <div className="vc-tooltip-row">
                <span className="vc-tooltip-label">{isEn ? 'Share' : 'Tỷ trọng'}</span>
                <span className="vc-tooltip-val">
                  {(((Number(activeItem.value) || 0) / total) * 100).toFixed(1)}%
                </span>
              </div>
              {activeItem.secondaryLabel && activeItem.secondaryValue ? (
                <div className="vc-tooltip-row">
                  <span className="vc-tooltip-label">{activeItem.secondaryLabel}</span>
                  <span className="vc-tooltip-val">{activeItem.secondaryValue}</span>
                </div>
              ) : null}
              {Array.isArray(activeItem.details) &&
                activeItem.details.map((d, dIdx) => (
                  <div className="vc-tooltip-row" key={`${d.label}-${dIdx}`}>
                    <span className="vc-tooltip-label">{d.label}</span>
                    <span className="vc-tooltip-val">{d.value}</span>
                  </div>
                ))}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  const svgW = 540;
  const svgH = Math.max(210, Number(height) || 260);
  const padLeft = 50;
  const padRight = 16;
  const padTop = 24;
  const padBottom = 42;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const axisMax = maxVal * 1.15;
  const yTicks = [0, 0.33, 0.66, 1].map((r) => ({
    value: Math.round(axisMax * r),
    y: padTop + plotH - r * plotH,
  }));

  const count = Math.max(1, safeItems.length);
  const slotW = plotW / count;
  const barW = Math.min(54, Math.max(22, slotW * 0.52));

  return (
    <div className="vc-chart-card" onMouseLeave={() => setHoveredIdx(null)}>
      {(title || subtitle) && (
        <div className="vc-chart-header">
          <div>
            {title ? <h3 className="vc-chart-title">{title}</h3> : null}
            {subtitle ? <p className="vc-chart-subtitle">{subtitle}</p> : null}
          </div>
        </div>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          width="100%"
          height={svgH}
          role="img"
          aria-label={title || (isEn ? 'Category comparison bar chart' : 'Biểu đồ cột so sánh danh mục')}
          style={{ overflow: 'visible' }}
        >
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={svgW - padRight}
                y2={t.y}
                stroke="#E2E8F0"
                strokeDasharray={i === 0 ? undefined : '4 4'}
              />
              <text
                x={padLeft - 8}
                y={t.y + 4}
                textAnchor="end"
                fill="#64748B"
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                {formatCompact(t.value)}
              </text>
            </g>
          ))}

          {safeItems.map((item, idx) => {
            const val = Number(item.value) || 0;
            const barH = Math.max(6, (val / axisMax) * plotH);
            const cx = padLeft + idx * slotW + slotW / 2;
            const bx = cx - barW / 2;
            const by = padTop + plotH - barH;
            const barColor = item.color || PALETTE[idx % PALETTE.length];
            const isHovered = hoveredIdx === idx;
            const isDimmed = hoveredIdx !== null && !isHovered;

            return (
              <g
                key={`${item.label}-${idx}`}
                tabIndex={0}
                role="button"
                aria-label={`${item.label}: ${formatVal(val)}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                style={{
                  cursor: 'pointer',
                  opacity: isDimmed ? 0.62 : 1,
                  transition: 'opacity 0.16s ease',
                  outline: 'none',
                }}
              >
                <rect
                  x={bx}
                  y={padTop}
                  width={barW}
                  height={plotH}
                  rx="8"
                  fill={isHovered ? '#EEF2F6' : '#F8FAFC'}
                />

                <rect
                  x={bx}
                  y={by}
                  width={barW}
                  height={barH}
                  rx="8"
                  fill={barColor}
                />

                <text
                  x={cx}
                  y={by - 7}
                  textAnchor="middle"
                  fill={isHovered ? '#0F172A' : '#475569'}
                  fontWeight={isHovered ? '700' : '600'}
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                >
                  {formatCompact(val)}
                </text>

                <text
                  x={cx}
                  y={svgH - 14}
                  textAnchor="middle"
                  fill={isHovered ? '#0F172A' : '#475569'}
                  fontWeight={isHovered ? '700' : '600'}
                  fontSize="11.5"
                >
                  {item.label.length > 16 ? `${item.label.slice(0, 15)}…` : item.label}
                </text>
              </g>
            );
          })}
        </svg>

        {activeItem && hoveredIdx !== null ? (
          <div
            className="vc-tooltip"
            role="tooltip"
            style={{
              top: '8px',
              left: hoveredIdx > count / 2 ? '16px' : undefined,
              right: hoveredIdx <= count / 2 ? '16px' : undefined,
            }}
          >
            <div className="vc-tooltip-title">{activeItem.label}</div>
            <div className="vc-tooltip-row">
              <span className="vc-tooltip-label">
                <span
                  className="vc-tooltip-dot"
                  style={{
                    backgroundColor:
                      activeItem.color || PALETTE[hoveredIdx % PALETTE.length],
                  }}
                />
                <span>{isEn ? 'Value' : 'Giá trị'}</span>
              </span>
              <span className="vc-tooltip-val">{formatVal(activeItem.value)}</span>
            </div>
            <div className="vc-tooltip-row">
              <span className="vc-tooltip-label">{isEn ? 'Share' : 'Tỷ trọng'}</span>
              <span className="vc-tooltip-val">
                {(((Number(activeItem.value) || 0) / total) * 100).toFixed(1)}%
              </span>
            </div>
            {activeItem.secondaryLabel && activeItem.secondaryValue ? (
              <div className="vc-tooltip-row">
                <span className="vc-tooltip-label">{activeItem.secondaryLabel}</span>
                <span className="vc-tooltip-val">{activeItem.secondaryValue}</span>
              </div>
            ) : null}
            {Array.isArray(activeItem.details) &&
              activeItem.details.map((d, dIdx) => (
                <div className="vc-tooltip-row" key={`${d.label}-${dIdx}`}>
                  <span className="vc-tooltip-label">{d.label}</span>
                  <span className="vc-tooltip-val">{d.value}</span>
                </div>
              ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
