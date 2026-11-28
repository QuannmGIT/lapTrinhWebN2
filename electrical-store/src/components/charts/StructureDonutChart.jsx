import { useState } from 'react';
import { compactNumber } from '../../lib/format.js';
import { useTranslation } from '../../lib/i18n.jsx';

const PALETTE = ['#2563EB', '#10B981', '#0EA5E9', '#F59E0B', '#6366F1', '#EF4444'];

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180.0;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeDonutArc(cx, cy, r, startAngle, endAngle) {
  const safeSpan = Math.min(359.8, Math.max(0.5, endAngle - startAngle));
  const actualEnd = startAngle + safeSpan;
  const start = polarToCartesian(cx, cy, r, actualEnd);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = safeSpan <= 180 ? '0' : '1';
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`;
}

export default function StructureDonutChart({
  title,
  subtitle,
  centerLabel,
  centerValue,
  segments = [],
  valueFormatter,
}) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const [hoveredIdx, setHoveredIdx] = useState(null);

  const resolvedCenterLabel = centerLabel ?? (isEn ? 'Total' : 'Tổng cộng');

  const validSegments = (Array.isArray(segments) ? segments : []).filter(
    (s) => (Number(s.value) || 0) > 0
  );
  const total = validSegments.reduce((sum, s) => sum + (Number(s.value) || 0), 0) || 1;

  const formatVal = (v) =>
    valueFormatter
      ? valueFormatter(v)
      : Number(v ?? 0).toLocaleString(isEn ? 'en-US' : 'vi-VN');

  const resolvedCenterValue =
    centerValue !== undefined && centerValue !== null
      ? centerValue
      : valueFormatter
      ? valueFormatter(total)
      : compactNumber(total);

  const cx = 100;
  const cy = 100;
  const radius = 72;
  const gapDeg = validSegments.length > 1 ? 2.2 : 0;

  const { slices: computedSlices } = validSegments.reduce(
    (acc, seg, idx) => {
      const val = Number(seg.value) || 0;
      const pct = (val / total) * 100;
      const rawSweep = (val / total) * 360;
      const startAngle = acc.cursor + gapDeg / 2;
      const endAngle = acc.cursor + Math.max(gapDeg + 0.8, rawSweep) - gapDeg / 2;
      return {
        cursor: acc.cursor + rawSweep,
        slices: [
          ...acc.slices,
          {
            ...seg,
            value: val,
            pct,
            pctText: `${pct.toFixed(1)}%`,
            color: seg.color || PALETTE[idx % PALETTE.length],
            pathD: describeDonutArc(cx, cy, radius, startAngle, endAngle),
          },
        ],
      };
    },
    { cursor: 0, slices: [] }
  );

  const activeSlice =
    hoveredIdx !== null && computedSlices[hoveredIdx] ? computedSlices[hoveredIdx] : null;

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

      <div
        style={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))',
          alignItems: 'center',
          gap: '20px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <svg
            width="196"
            height="196"
            viewBox="0 0 200 200"
            role="img"
            aria-label={title || (isEn ? 'Percentage structure donut chart' : 'Biểu đồ cơ cấu tỷ lệ phần trăm')}
            style={{ overflow: 'visible' }}
          >
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="22"
            />

            {computedSlices.map((slice, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;
              return (
                <path
                  key={`${slice.label}-${idx}`}
                  d={slice.pathD}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth={isHovered ? '26' : '22'}
                  strokeLinecap="butt"
                  tabIndex={0}
                  role="button"
                  aria-label={`${slice.label}: ${slice.pctText} (${formatVal(slice.value)})`}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  style={{
                    cursor: 'pointer',
                    opacity: isDimmed ? 0.58 : 1,
                    transition: 'stroke-width 0.16s ease, opacity 0.16s ease',
                    outline: 'none',
                  }}
                />
              );
            })}

            <text
              x={cx}
              y={cy - 7}
              textAnchor="middle"
              fill="#64748B"
              fontSize="11.5"
              fontWeight="600"
            >
              {activeSlice
                ? activeSlice.label.length > 15
                  ? `${activeSlice.label.slice(0, 14)}…`
                  : activeSlice.label
                : resolvedCenterLabel}
            </text>
            <text
              x={cx}
              y={cy + 15}
              textAnchor="middle"
              fill="#0F172A"
              fontSize="18"
              fontWeight="800"
              fontFamily="var(--font-display)"
            >
              {activeSlice ? activeSlice.pctText : resolvedCenterValue}
            </text>
          </svg>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
          {computedSlices.map((slice, idx) => {
            const isHovered = hoveredIdx === idx;
            return (
              <div
                key={`legend-${slice.label}-${idx}`}
                tabIndex={0}
                role="button"
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  padding: '8px 10px',
                  borderRadius: '10px',
                  background: isHovered ? 'var(--bg-muted)' : 'transparent',
                  transition: 'background-color 0.14s ease',
                  cursor: 'pointer',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '9px',
                    minWidth: 0,
                    fontSize: '0.84rem',
                    fontWeight: isHovered ? 700 : 500,
                    color: 'var(--text-primary)',
                  }}
                >
                  <span
                    style={{
                      width: '10px',
                      height: '10px',
                      borderRadius: '3px',
                      backgroundColor: slice.color,
                      flexShrink: 0,
                    }}
                  />
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {slice.label}
                  </span>
                </span>

                <span
                  className="vc-mono"
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: isHovered ? slice.color : 'var(--text-secondary)',
                    flexShrink: 0,
                  }}
                >
                  {slice.pctText}
                </span>
              </div>
            );
          })}
        </div>

        {activeSlice ? (
          <div
            className="vc-tooltip"
            role="tooltip"
            style={{
              bottom: 'calc(100% + 6px)',
              right: '8px',
            }}
          >
            <div className="vc-tooltip-title">{activeSlice.label}</div>
            <div className="vc-tooltip-row">
              <span className="vc-tooltip-label">
                <span className="vc-tooltip-dot" style={{ backgroundColor: activeSlice.color }} />
                <span>{isEn ? 'Share' : 'Tỷ lệ cơ cấu'}</span>
              </span>
              <span className="vc-tooltip-val">{activeSlice.pctText}</span>
            </div>
            <div className="vc-tooltip-row">
              <span className="vc-tooltip-label">
                {isEn ? 'Value' : 'Số liệu tuyệt đối'}
              </span>
              <span className="vc-tooltip-val">{formatVal(activeSlice.value)}</span>
            </div>
            {activeSlice.note ? (
              <div
                style={{
                  marginTop: '5px',
                  paddingTop: '5px',
                  borderTop: '1px solid rgba(255,255,255,0.12)',
                  color: '#CBD5E1',
                  fontSize: '0.74rem',
                }}
              >
                {activeSlice.note}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
