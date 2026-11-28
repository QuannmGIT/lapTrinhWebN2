import { useId, useState } from 'react';
import { compactNumber } from '../../lib/format.js';
import { useTranslation } from '../../lib/i18n.jsx';

const RANGE_LABELS = {
  vi: {
    '7d': '7 ngày',
    '30d': '30 ngày',
    '12m': '12 tháng',
  },
  en: {
    '7d': '7D',
    '30d': '30D',
    '12m': '12M',
  },
};

const DEFAULT_COLORS = ['#2563EB', '#10B981', '#0EA5E9', '#6366F1'];

function normalizeChartData({ dataByRange, rangeKey, labelsProp, seriesProp, isEn }) {
  const rawEntry = dataByRange ? dataByRange[rangeKey] ?? Object.values(dataByRange)[0] : null;
  const fallbackName = (idx) => (isEn ? `Series ${idx + 1}` : `Chuỗi ${idx + 1}`);

  if (rawEntry && !Array.isArray(rawEntry) && typeof rawEntry === 'object') {
    const resolvedLabels = Array.isArray(rawEntry.labels) ? rawEntry.labels : labelsProp || [];
    const rawSeries = Array.isArray(rawEntry.series) ? rawEntry.series : seriesProp || [];
    const normalizedSeries = rawSeries.map((s, idx) => ({
      key: s.key || `s_${idx}`,
      label: s.label || s.name || fallbackName(idx),
      color: s.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
      values: Array.isArray(s.values) ? s.values : Array.isArray(s.data) ? s.data : [],
      valueFormatter: s.valueFormatter || null,
    }));
    return { labels: resolvedLabels, series: normalizedSeries };
  }

  if (Array.isArray(rawEntry)) {
    const resolvedLabels = rawEntry.map((pt, i) => pt.label ?? pt.name ?? `#${i + 1}`);
    const inferredKeys =
      Array.isArray(seriesProp) && seriesProp.length > 0
        ? seriesProp
        : Object.keys(rawEntry[0] || {})
            .filter((k) => k !== 'label' && k !== 'name' && typeof rawEntry[0][k] === 'number')
            .map((k, idx) => ({ key: k, label: k, color: DEFAULT_COLORS[idx % DEFAULT_COLORS.length] }));

    const normalizedSeries = inferredKeys.map((s, idx) => ({
      key: s.key || `s_${idx}`,
      label: s.label || s.name || s.key,
      color: s.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
      values: rawEntry.map((pt) => Number(pt[s.key]) || 0),
      valueFormatter: s.valueFormatter || null,
    }));
    return { labels: resolvedLabels, series: normalizedSeries };
  }

  const fallbackSeries = (Array.isArray(seriesProp) ? seriesProp : []).map((s, idx) => ({
    key: s.key || `s_${idx}`,
    label: s.label || s.name || fallbackName(idx),
    color: s.color || DEFAULT_COLORS[idx % DEFAULT_COLORS.length],
    values: Array.isArray(s.values) ? s.values : Array.isArray(s.data) ? s.data : [],
    valueFormatter: s.valueFormatter || null,
  }));

  return {
    labels: Array.isArray(labelsProp) ? labelsProp : [],
    series: fallbackSeries,
  };
}

function buildSmoothPath(points) {
  if (!points.length) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

export default function TrendLineChart({
  title,
  subtitle,
  dataByRange,
  labels: labelsProp,
  series: seriesProp,
  defaultRange = '30d',
  activeRange,
  onRangeChange,
  valueFormatter,
  height = 280,
}) {
  const { lang } = useTranslation();
  const isEn = lang === 'en';
  const [internalRange, setInternalRange] = useState(defaultRange);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const uid = useId().replace(/:/g, '');

  const availableRanges = dataByRange ? Object.keys(dataByRange) : [];
  const currentRange = activeRange !== undefined ? activeRange : internalRange;
  const rangeDict = isEn ? RANGE_LABELS.en : RANGE_LABELS.vi;

  const handleSelectRange = (rk) => {
    if (onRangeChange) onRangeChange(rk);
    else setInternalRange(rk);
    setHoveredIdx(null);
  };

  const { labels, series } = normalizeChartData({
    dataByRange,
    rangeKey: currentRange,
    labelsProp,
    seriesProp,
    isEn,
  });

  const formatVal = (val, sObj) => {
    if (sObj?.valueFormatter) return sObj.valueFormatter(val);
    if (valueFormatter) return valueFormatter(val);
    return Number(val ?? 0).toLocaleString(isEn ? 'en-US' : 'vi-VN');
  };

  const formatAxisTick = (val) => {
    if (valueFormatter) {
      const sample = valueFormatter(val);
      if (sample.length <= 9) return sample;
    }
    return compactNumber(val);
  };

  const svgW = 680;
  const svgH = Math.max(210, Number(height) || 280);
  const padLeft = 54;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 34;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;

  const primarySeries = series[0] || {
    key: 'empty',
    label: isEn ? 'Data' : 'Dữ liệu',
    color: '#2563EB',
    values: [0, 0],
  };
  const primaryMaxRaw = Math.max(1, ...primarySeries.values.map((v) => Number(v) || 0));

  const sharedMaxRaw = Math.max(
    primaryMaxRaw,
    ...series.flatMap((s) => s.values.map((v) => Number(v) || 0))
  );
  const primaryAxisMax = sharedMaxRaw * 1.12;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    ratio,
    value: Math.round(primaryAxisMax * ratio),
    y: padTop + plotH - ratio * plotH,
  }));

  const count = Math.max(labels.length, primarySeries.values.length, 2);
  const xAt = (idx) =>
    count <= 1 ? padLeft + plotW / 2 : padLeft + (idx / (count - 1)) * plotW;

  const plottedSeries = series.map((s, sIdx) => {
    const sMax = Math.max(1, ...s.values.map((v) => Number(v) || 0));
    const useIndependentScale = sIdx > 0 && sMax < sharedMaxRaw * 0.1;
    const denom = useIndependentScale ? sMax * 1.18 : primaryAxisMax;

    const pts = Array.from({ length: count }, (_, idx) => {
      const rawVal = Number(s.values[idx]) || 0;
      const yRatio = denom > 0 ? Math.min(1, Math.max(0, rawVal / denom)) : 0;
      return {
        x: xAt(idx),
        y: padTop + plotH - yRatio * plotH,
        value: rawVal,
      };
    });

    const linePath = buildSmoothPath(pts);
    const areaPath =
      pts.length > 1
        ? `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
        : '';

    return {
      ...s,
      pts,
      linePath,
      areaPath,
    };
  });

  const activeIndex =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < count ? hoveredIdx : null;
  const activeX = activeIndex !== null ? xAt(activeIndex) : null;
  const tooltipAlignRight = activeIndex !== null && activeIndex > (count - 1) * 0.6;

  return (
    <div className="vc-chart-card">
      <div className="vc-chart-header">
        <div>
          {title ? <h3 className="vc-chart-title">{title}</h3> : null}
          {subtitle ? <p className="vc-chart-subtitle">{subtitle}</p> : null}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {series.length > 1 ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              {series.map((s) => (
                <span
                  key={s.key}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span
                    style={{
                      width: '9px',
                      height: '9px',
                      borderRadius: '50%',
                      backgroundColor: s.color,
                    }}
                  />
                  <span>{s.label}</span>
                </span>
              ))}
            </div>
          ) : null}

          {availableRanges.length > 1 ? (
            <div
              className="vc-segmented"
              role="tablist"
              aria-label={isEn ? 'Select time range' : 'Chọn khung thời gian'}
            >
              {availableRanges.map((rk) => (
                <button
                  key={rk}
                  type="button"
                  role="tab"
                  aria-selected={currentRange === rk}
                  className={`vc-segment-btn${currentRange === rk ? ' active' : ''}`}
                  onClick={() => handleSelectRange(rk)}
                >
                  {rangeDict[rk] || rk}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      <div
        style={{ position: 'relative', width: '100%' }}
        onMouseLeave={() => setHoveredIdx(null)}
      >
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          width="100%"
          height={svgH}
          role="img"
          aria-label={title || (isEn ? 'Time-series trend chart' : 'Biểu đồ xu hướng theo thời gian')}
          style={{ overflow: 'visible' }}
        >
          <defs>
            {plottedSeries.map((s, idx) => (
              <linearGradient
                key={s.key}
                id={`trend-area-${uid}-${idx}`}
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor={s.color} stopOpacity={idx === 0 ? '0.20' : '0.08'} />
                <stop offset="100%" stopColor={s.color} stopOpacity="0.0" />
              </linearGradient>
            ))}
          </defs>

          {yTicks.map((t, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={svgW - padRight}
                y2={t.y}
                stroke="#E2E8F0"
                strokeDasharray={idx === 0 ? undefined : '4 4'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 10}
                y={t.y + 4}
                textAnchor="end"
                fill="#64748B"
                fontSize="11"
                fontFamily="var(--font-mono)"
              >
                {formatAxisTick(t.value)}
              </text>
            </g>
          ))}

          {plottedSeries.map((s, idx) =>
            idx === 0 && s.areaPath ? (
              <path key={`area-${s.key}`} d={s.areaPath} fill={`url(#trend-area-${uid}-${idx})`} />
            ) : null
          )}

          {plottedSeries.map((s) => (
            <path
              key={`line-${s.key}`}
              d={s.linePath}
              fill="none"
              stroke={s.color}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {activeX !== null ? (
            <line
              x1={activeX}
              y1={padTop}
              x2={activeX}
              y2={padTop + plotH}
              stroke="#94A3B8"
              strokeWidth="1.2"
              strokeDasharray="3 3"
            />
          ) : null}

          {plottedSeries.map((s) =>
            s.pts.map((pt, pIdx) => {
              const isActive = activeIndex === pIdx;
              return (
                <circle
                  key={`${s.key}-pt-${pIdx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 5.2 : count <= 8 ? 3.2 : 2.4}
                  fill="#FFFFFF"
                  stroke={s.color}
                  strokeWidth={isActive ? 2.8 : 2}
                  style={{ transition: 'r 0.12s ease' }}
                />
              );
            })
          )}

          {Array.from({ length: count }, (_, idx) => {
            const lbl = labels[idx] ?? `#${idx + 1}`;
            const isHighlighted = activeIndex === idx;
            return (
              <text
                key={`x-${idx}`}
                x={xAt(idx)}
                y={svgH - 8}
                textAnchor="middle"
                fill={isHighlighted ? '#0F172A' : '#64748B'}
                fontWeight={isHighlighted ? '700' : '500'}
                fontSize="11.5"
              >
                {lbl}
              </text>
            );
          })}

          {Array.from({ length: count }, (_, idx) => {
            const colW = plotW / count;
            const colX = padLeft + idx * colW;
            const lbl = labels[idx] ?? (isEn ? `Point ${idx + 1}` : `Mốc ${idx + 1}`);
            return (
              <rect
                key={`hit-${idx}`}
                x={colX}
                y={padTop}
                width={colW}
                height={plotH}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${lbl}: ${plottedSeries
                  .map((s) => `${s.label} ${formatVal(s.pts[idx]?.value, s)}`)
                  .join(', ')}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onFocus={() => setHoveredIdx(idx)}
                onBlur={() => setHoveredIdx(null)}
                style={{ cursor: 'crosshair', outline: 'none' }}
              />
            );
          })}
        </svg>

        {activeIndex !== null ? (
          <div
            className="vc-tooltip"
            role="tooltip"
            style={{
              top: '12px',
              left: tooltipAlignRight ? undefined : `${Math.max(8, ((activeX || 0) / svgW) * 100 + 2)}%`,
              right: tooltipAlignRight ? `${Math.max(8, 100 - ((activeX || 0) / svgW) * 100 + 2)}%` : undefined,
            }}
          >
            <div className="vc-tooltip-title">
              {isEn ? 'Period: ' : 'Kỳ: '}
              {labels[activeIndex] ?? `#${activeIndex + 1}`}
            </div>
            {plottedSeries.map((s) => (
              <div className="vc-tooltip-row" key={s.key}>
                <span className="vc-tooltip-label">
                  <span className="vc-tooltip-dot" style={{ backgroundColor: s.color }} />
                  <span>{s.label}</span>
                </span>
                <span className="vc-tooltip-val">
                  {formatVal(s.pts[activeIndex]?.value, s)}
                </span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
