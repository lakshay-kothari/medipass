import { confidenceLevel, CONF_COLOR, CONF_LABEL } from '../features/uploads/lib';

/** A small confidence gauge: filled bar + percentage + qualitative label. */
export function ConfidenceMeter({ value, showLabel = true }: { value: number; showLabel?: boolean }) {
  const level = confidenceLevel(value);
  const color = CONF_COLOR[level];
  const pct = Math.round(value * 100);
  return (
    <div className="flex items-center gap-2" title={`${CONF_LABEL[level]} · ${pct}%`}>
      <div className="h-1.5 w-16 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="font-mono text-[0.7rem]" style={{ color }}>
        {pct}%
      </span>
      {showLabel && <span className="hidden text-[0.7rem] text-ink-soft sm:inline">{CONF_LABEL[level]}</span>}
    </div>
  );
}
