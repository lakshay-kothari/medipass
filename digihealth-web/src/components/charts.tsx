import type { Flag, LabSeries } from '../types';

const FLAG_COLOR: Record<Flag, string> = {
  low: 'var(--signal-low)',
  normal: 'var(--signal-normal)',
  high: 'var(--signal-high)',
};

/** Small inline sparkline for timeline cards. */
export function Sparkline({
  values,
  width = 76,
  height = 26,
  stroke = 'var(--evergreen)',
}: {
  values: number[];
  width?: number;
  height?: number;
  stroke?: string;
}) {
  if (values.length < 2) return null;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => pad + (i * (width - pad * 2)) / (values.length - 1);
  const y = (v: number) => pad + (height - pad * 2) * (1 - (v - min) / span);
  const points = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const last = values.length - 1;
  return (
    <svg width={width} height={height} aria-hidden="true" style={{ overflow: 'visible' }}>
      <polyline points={points} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(last)} cy={y(values[last])} r={2.4} fill={stroke} />
    </svg>
  );
}

/**
 * Bespoke SVG trend chart with an "in-range" reference band and flag-coloured
 * points. Animates the line draw on mount. Drives the Doctor Dashboard.
 */
export function TrendChart({ series }: { series: LabSeries }) {
  const W = 340;
  const H = 170;
  const left = 38;
  const right = 14;
  const top = 16;
  const bottom = 30;
  const plotW = W - left - right;
  const plotH = H - top - bottom;

  const vals = series.points.map((p) => p.value);
  const refs = [series.refLow, series.refHigh].filter((n): n is number => typeof n === 'number');
  const dataMin = Math.min(...vals, ...refs);
  const dataMax = Math.max(...vals, ...refs);
  const pad = (dataMax - dataMin) * 0.18 || 1;
  const yMin = dataMin - pad;
  const yMax = dataMax + pad;

  const x = (i: number) => left + (series.points.length === 1 ? plotW / 2 : (i * plotW) / (series.points.length - 1));
  const y = (v: number) => top + plotH * (1 - (v - yMin) / (yMax - yMin));

  // In-range band
  const bandTop = series.refHigh !== undefined ? y(series.refHigh) : top;
  const bandBottom = series.refLow !== undefined ? y(series.refLow) : top + plotH;

  const linePts = series.points.map((p, i) => [x(i), y(p.value)] as const);
  const d = linePts.map(([px, py], i) => `${i === 0 ? 'M' : 'L'}${px.toFixed(1)} ${py.toFixed(1)}`).join(' ');
  // Approx path length for the draw animation
  let len = 0;
  for (let i = 1; i < linePts.length; i++) {
    len += Math.hypot(linePts[i][0] - linePts[i - 1][0], linePts[i][1] - linePts[i - 1][1]);
  }

  const last = series.points[series.points.length - 1];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${series.label} trend`} style={{ display: 'block' }}>
      {/* in-range band */}
      <rect
        x={left}
        y={Math.min(bandTop, bandBottom)}
        width={plotW}
        height={Math.abs(bandBottom - bandTop)}
        fill="var(--signal-normal)"
        opacity={0.10}
      />
      {series.refHigh !== undefined && (
        <line x1={left} x2={left + plotW} y1={y(series.refHigh)} y2={y(series.refHigh)} stroke="var(--signal-normal)" strokeWidth={1} strokeDasharray="3 3" opacity={0.55} />
      )}
      {series.refLow !== undefined && (
        <line x1={left} x2={left + plotW} y1={y(series.refLow)} y2={y(series.refLow)} stroke="var(--signal-normal)" strokeWidth={1} strokeDasharray="3 3" opacity={0.45} />
      )}

      {/* y bounds labels */}
      <text x={left - 8} y={y(yMax) + 9} textAnchor="end" fontSize="9" fill="var(--ink-soft)" fontFamily="var(--font-mono)">
        {Math.round(yMax)}
      </text>
      <text x={left - 8} y={y(yMin)} textAnchor="end" fontSize="9" fill="var(--ink-soft)" fontFamily="var(--font-mono)">
        {Math.round(yMin)}
      </text>

      {/* the line */}
      <path d={d} fill="none" stroke="var(--evergreen)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="draw" style={{ ['--len' as string]: len }} />

      {/* points + x labels */}
      {series.points.map((p, i) => (
        <g key={p.date}>
          <circle cx={x(i)} cy={y(p.value)} r={3.4} fill="var(--paper-2)" stroke={p.flag ? FLAG_COLOR[p.flag] : 'var(--evergreen)'} strokeWidth={2} />
          <text x={x(i)} y={H - 10} textAnchor="middle" fontSize="9" fill="var(--ink-soft)" fontFamily="var(--font-mono)">
            {new Date(p.date).getFullYear().toString().slice(2)}
          </text>
        </g>
      ))}

      {/* last value callout */}
      <text x={x(series.points.length - 1)} y={y(last.value) - 9} textAnchor="middle" fontSize="11" fontWeight="600" fill={last.flag ? FLAG_COLOR[last.flag] : 'var(--ink)'} fontFamily="var(--font-mono)">
        {last.value}
      </text>
    </svg>
  );
}
