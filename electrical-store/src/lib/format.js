export function vnd(n) {
  return `${Math.round(Number(n ?? 0)).toLocaleString('vi-VN')}₫`;
}

export function compactVnd(n, lang = 'vi') {
  const v = Number(n ?? 0);
  const abs = Math.abs(v);
  const isEn = lang === 'en';
  if (abs >= 1_000_000_000) {
    return `${(v / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}${isEn ? 'B₫' : ' tỷ'}`;
  }
  if (abs >= 1_000_000) {
    return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}${isEn ? 'M₫' : 'tr₫'}`;
  }
  if (abs >= 1_000) {
    return `${Math.round(v / 1_000)}k₫`;
  }
  return `${Math.round(v)}₫`;
}

export function compactNumber(n) {
  const v = Number(n ?? 0);
  const abs = Math.abs(v);
  if (abs >= 1_000_000) return `${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (abs >= 1_000) return `${(v / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return v.toLocaleString('vi-VN');
}

export function dateLabel(iso, lang = 'vi') {
  if (!iso) return '–';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const locale = lang === 'vi' ? 'vi-VN' : 'en-US';
  return d.toLocaleDateString(locale, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function readsLabel(n) {
  const v = Number(n ?? 0);
  if (v >= 1000) return `${(v / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(v);
}
