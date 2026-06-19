import type { TimelineEventType } from '../../types';
import { TYPE_LABEL } from '../../lib/format';
import { Filter } from '../../components/icons';

export interface FilterState {
  type: TimelineEventType | 'all';
  provider: string;
  year: string;
}

export function TimelineFilters({
  types,
  providers,
  years,
  value,
  onChange,
  resultCount,
}: {
  types: TimelineEventType[];
  providers: string[];
  years: string[];
  value: FilterState;
  onChange: (next: FilterState) => void;
  resultCount: number;
}) {
  const chip = (active: boolean) =>
    [
      'chip rounded-full border px-3 py-1.5 transition-colors',
      active ? 'border-evergreen bg-evergreen text-paper-2' : 'border-line bg-paper-2 text-ink-soft hover:text-ink',
    ].join(' ');

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 flex items-center gap-1.5 text-ink-soft">
          <Filter size={14} />
          <span className="eyebrow">Filter</span>
        </span>
        <button className={chip(value.type === 'all')} onClick={() => onChange({ ...value, type: 'all' })}>
          All
        </button>
        {types.map((t) => (
          <button key={t} className={chip(value.type === t)} onClick={() => onChange({ ...value, type: t })}>
            {TYPE_LABEL[t]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-[0.78rem] text-ink-soft">
          <span className="eyebrow">Source</span>
          <select
            value={value.provider}
            onChange={(e) => onChange({ ...value, provider: e.target.value })}
            className="rounded-full border border-line bg-paper-2 px-3 py-1.5 text-[0.8rem] text-ink focus:border-evergreen focus:outline-none"
          >
            <option value="all">All sources</option>
            {providers.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2 text-[0.78rem] text-ink-soft">
          <span className="eyebrow">Year</span>
          <select
            value={value.year}
            onChange={(e) => onChange({ ...value, year: e.target.value })}
            className="rounded-full border border-line bg-paper-2 px-3 py-1.5 text-[0.8rem] text-ink focus:border-evergreen focus:outline-none"
          >
            <option value="all">All years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </label>

        <span className="ml-auto font-mono text-[0.72rem] text-ink-soft">{resultCount} events</span>
      </div>
    </div>
  );
}
