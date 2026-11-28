import { useId, useState } from 'react';

function buildSparklineGeometry(values, width = 120, height = 38) {
  const nums = Array.isArray(values) && values.length >= 2
    ? values.map((v) => Number(v) || 0)
    : [10, 14, 13, 18, 22];

  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  const padX = 4;
  const padY = 5;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const pts = nums.map((val, idx) => ({
    x: padX + (idx / (nums.length - 1)) * innerW,
    y: padY + innerH - ((val - min) / span) * innerH,
  }));

  let lineD = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    lineD += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const last = pts[pts.length - 1];
  const areaD = `${lineD} L ${last.x.toFixed(1)} ${(height - 2).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(height - 2).toFixed(1)} Z`;

  return { lineD, areaD, last };
}

export default function KpiStatCard({
  label,
  value,
  delta,
  positive = true,
  sparkline = [],
  tooltipTitle,
  tooltipRows = [],
  accent = '#2563EB',
  icon,
}) {
  const [hovered, setHovered] = useState(false);
  const gradId = useId().replace(/:/g, '');
  const { lineD, areaD, last } = buildSparklineGeometry(sparkline);

  const deltaStr =
    delta === undefined || delta === null || delta === ''
      ? null
      : typeof delta === 'number'
      ? `${delta >= 0 ? '+' : ''}${delta}%`
      : String(delta);

  const hasTooltip = Boolean(tooltipTitle || (Array.isArray(tooltipRows) && tooltipRows.length > 0));

  return (
    <div
      className="vc-card vc-card-interactive"
      tabIndex={0}
      role="group"
      aria-label={`${label}: ${value}${deltaStr ? ` (${deltaStr})` : ''}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        position: 'relative',
        padding: '18px 20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '14px',
        cursor: hasTooltip ? 'default' : undefined,
        outlineOffset: '2px',
      }}
    >
      {/* Header: Label + optional subtle icon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <span
          style={{
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--text-secondary)',
            lineHeight: 1.35,
          }}
        >
          {label}
        </span>
        {icon ? (
          <span
            aria-hidden="true"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '9px',
              background: 'var(--bg-muted)',
              color: accent,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {icon}
          </span>
        ) : null}
      </div>

      {/* Bottom Row: Prominent Value + % Delta Badge on left, Mini Sparkline on right */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', minWidth: 0 }}>
          <div
            className="vc-kpi-value"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(1.38rem, 2vw, 1.68rem)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
            }}
          >
            {value}
          </div>

          {deltaStr ? (
            <div>
              <span className={`vc-badge ${positive ? 'vc-badge-emerald' : 'vc-badge-rose'}`}>
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 12 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {positive ? (
                    <path d="M2.5 8.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5" />
                  ) : (
                    <path d="M2.5 3.5L9.5 8.5M9.5 8.5H4.5M9.5 8.5V3.5" />
                  )}
                </svg>
                <span>{deltaStr}</span>
              </span>
            </div>
          ) : null}
        </div>

        {/* Mini SVG Sparkline */}
        <svg
          width="112"
          height="40"
          viewBox="0 0 120 38"
          aria-hidden="true"
          style={{ flexShrink: 0, overflow: 'visible' }}
        >
          <defs>
            <linearGradient id={`kpi-grad-${gradId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accent} stopOpacity="0.24" />
              <stop offset="100%" stopColor={accent} stopOpacity="0.0" />
            </linearGradient>
          </defs>
          <path d={areaD} fill={`url(#kpi-grad-${gradId})`} />
          <path
            d={lineD}
            fill="none"
            stroke={accent}
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle
            cx={last.x}
            cy={last.y}
            r={hovered ? 4 : 3}
            fill="#FFFFFF"
            stroke={accent}
            strokeWidth="2.2"
          />
        </svg>
      </div>

      {/* Floating High-Contrast Detail Tooltip on Hover / Focus */}
      {hovered && hasTooltip ? (
        <div
          className="vc-tooltip"
          role="tooltip"
          style={{
            top: 'calc(100% + 8px)',
            left: '16px',
            right: '16px',
            maxWidth: 'none',
          }}
        >
          {tooltipTitle ? <div className="vc-tooltip-title">{tooltipTitle}</div> : null}
          {Array.isArray(tooltipRows) &&
            tooltipRows.map((row, idx) => (
              <div className="vc-tooltip-row" key={`${row.label}-${idx}`}>
                <span className="vc-tooltip-label">
                  <span className="vc-tooltip-dot" style={{ backgroundColor: accent }} />
                  <span>{row.label}</span>
                </span>
                <span className="vc-tooltip-val">{row.value}</span>
              </div>
            ))}
        </div>
      ) : null}
    </div>
  );
}
