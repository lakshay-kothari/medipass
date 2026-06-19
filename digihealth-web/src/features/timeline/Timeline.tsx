import { useMemo, useState } from 'react';
import type { LabSeries, TimelineEvent, TimelineEventType } from '../../types';
import { dataClient } from '../../data/dataClient';
import { useAsync } from '../../lib/useAsync';
import { EventCard } from './EventCard';
import { EventDetailDrawer } from './EventDetailDrawer';
import { TimelineFilters, type FilterState } from './TimelineFilters';

const TYPE_ORDER: TimelineEventType[] = [
  'encounter',
  'diagnosis',
  'lab',
  'imaging',
  'medication',
  'procedure',
  'vital',
  'immunization',
  'document',
];

export function Timeline() {
  const { data: events, loading } = useAsync(() => dataClient.getTimeline());
  const { data: labs } = useAsync(() => dataClient.getLabSeries());
  const [filter, setFilter] = useState<FilterState>({ type: 'all', provider: 'all', year: 'all' });
  const [active, setActive] = useState<TimelineEvent | null>(null);

  const seriesByCode = useMemo(() => {
    const m = new Map<string, LabSeries>();
    (labs ?? []).forEach((s) => m.set(s.code, s));
    return m;
  }, [labs]);

  const seriesForEvent = (e: TimelineEvent) => {
    const code = e.values?.[0]?.code;
    return code ? seriesByCode.get(code) : undefined;
  };

  const { types, providers, years } = useMemo(() => {
    const evs = events ?? [];
    const typeSet = new Set(evs.map((e) => e.type));
    return {
      types: TYPE_ORDER.filter((t) => typeSet.has(t)),
      providers: [...new Set(evs.map((e) => e.source.system))].sort(),
      years: [...new Set(evs.map((e) => new Date(e.date).getFullYear().toString()))].sort((a, b) => +b - +a),
    };
  }, [events]);

  const filtered = useMemo(() => {
    return (events ?? []).filter(
      (e) =>
        (filter.type === 'all' || e.type === filter.type) &&
        (filter.provider === 'all' || e.source.system === filter.provider) &&
        (filter.year === 'all' || new Date(e.date).getFullYear().toString() === filter.year),
    );
  }, [events, filter]);

  return (
    <section className="reveal" style={{ animationDelay: '160ms' }}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-ink">Unified Timeline</h2>
          <p className="text-[0.82rem] text-ink-soft">Your whole health history, every source, in one thread.</p>
        </div>
      </div>

      <div className="surface mb-6 p-4 sm:p-5">
        {loading ? (
          <div className="h-9 animate-pulse rounded bg-line/60" />
        ) : (
          <TimelineFilters
            types={types}
            providers={providers}
            years={years}
            value={filter}
            onChange={setFilter}
            resultCount={filtered.length}
          />
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="grid grid-cols-[40px_1fr] gap-4">
              <div className="h-10 w-10 animate-pulse rounded-full bg-line/60" />
              <div className="h-28 animate-pulse rounded-[12px] bg-line/40" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="surface p-10 text-center text-ink-soft">No events match these filters.</div>
      ) : (
        <div className="relative">
          <div className="absolute bottom-6 left-5 top-6 w-px bg-line" aria-hidden="true" />
          <ol className="space-y-3">
            {filtered.map((e, i) => (
              <li key={e.id}>
                <EventCard event={e} series={seriesForEvent(e)} index={i} onOpen={setActive} />
              </li>
            ))}
          </ol>
        </div>
      )}

      <EventDetailDrawer event={active} series={active ? seriesForEvent(active) : undefined} onClose={() => setActive(null)} />
    </section>
  );
}
