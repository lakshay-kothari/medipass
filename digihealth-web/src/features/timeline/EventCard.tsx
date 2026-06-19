import type { LabSeries, TimelineEvent } from '../../types';
import { TypeIcon, ChevronRight, ShieldPlus } from '../../components/icons';
import { ProvenanceBadge } from '../../components/ProvenanceBadge';
import { Sparkline } from '../../components/charts';
import { formatDate, relativeFromNow, TYPE_LABEL } from '../../lib/format';

const FLAG_CLASS: Record<string, string> = {
  low: 'border-signal-low/40 bg-signal-low/10 text-signal-low',
  high: 'border-signal-high/40 bg-signal-high/10 text-signal-high',
  normal: 'border-line bg-paper text-ink-soft',
};

export function EventCard({
  event,
  series,
  index,
  onOpen,
}: {
  event: TimelineEvent;
  series?: LabSeries;
  index: number;
  onOpen: (e: TimelineEvent) => void;
}) {
  return (
    <button
      onClick={() => onOpen(event)}
      className={`dot-${event.type} reveal group block w-full text-left`}
      style={{ animationDelay: `${Math.min(index * 45, 420)}ms` }}
    >
      <article className="grid grid-cols-[40px_1fr] gap-3 sm:gap-4">
        {/* node */}
        <div className="relative flex justify-center pt-1.5">
          <span
            className="z-[1] grid h-10 w-10 place-items-center rounded-full border bg-paper-2 shadow-card transition-transform group-hover:scale-105"
            style={{ color: 'var(--accent)', borderColor: 'color-mix(in srgb, var(--accent) 35%, var(--line))' }}
          >
            <TypeIcon type={event.type} size={19} />
          </span>
        </div>

        {/* card */}
        <div className="surface rounded-[12px] p-4 transition-all group-hover:-translate-y-0.5 group-hover:shadow-lift">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="chip rounded-full px-2 py-0.5 text-[0.56rem]" style={{ color: 'var(--accent)', background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}>
                  {TYPE_LABEL[event.type]}
                </span>
                {event.medication?.status === 'active' && (
                  <span className="chip rounded-full bg-signal-normal/12 px-2 py-0.5 text-[0.56rem] text-signal-normal">Active</span>
                )}
                {event.contributed && (
                  <span className="chip inline-flex items-center gap-1 rounded-full bg-gold/12 px-2 py-0.5 text-[0.56rem] text-gold" title={`From your upload · ${Math.round(event.contributed.confidence * 100)}% confidence`}>
                    <ShieldPlus size={10} /> Your upload
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 font-display text-[1.05rem] font-semibold leading-snug text-ink">{event.title}</h3>
            </div>
            <div className="shrink-0 text-right">
              <div className="font-mono text-[0.78rem] text-ink">{formatDate(event.date)}</div>
              <div className="text-[0.68rem] text-ink-soft">{relativeFromNow(event.date)}</div>
            </div>
          </div>

          <p className="mt-1.5 text-[0.88rem] leading-snug text-ink-soft">{event.summary}</p>

          {/* values */}
          {event.values && event.values.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {event.values.slice(0, 4).map((v) => (
                <span
                  key={v.code}
                  className={`rounded-md border px-2 py-1 font-mono text-[0.72rem] ${FLAG_CLASS[v.flag ?? 'normal']}`}
                  title={v.refRange ? `Ref: ${v.refRange}` : undefined}
                >
                  <span className="opacity-70">{v.label}</span> {v.value}
                  {v.unit ? ` ${v.unit}` : ''}
                </span>
              ))}
              {series && series.points.length > 1 && (
                <span className="ml-1 inline-flex items-center gap-1 text-ink-soft" title={`${series.label} trend`}>
                  <Sparkline values={series.points.map((p) => p.value)} />
                </span>
              )}
            </div>
          )}

          {/* medication */}
          {event.medication && (
            <div className="mt-3 inline-flex items-center gap-2 rounded-md border border-line bg-paper px-2.5 py-1.5 font-mono text-[0.74rem] text-ink">
              {event.medication.name}
              {event.medication.dose ? ` · ${event.medication.dose}` : ''}
              {event.medication.frequency ? ` · ${event.medication.frequency}` : ''}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-2 border-t hairline pt-2.5">
            <ProvenanceBadge source={event.source} />
            <span className="flex items-center gap-1 text-[0.72rem] font-medium text-evergreen opacity-0 transition-opacity group-hover:opacity-100">
              Details <ChevronRight size={13} />
            </span>
          </div>
        </div>
      </article>
    </button>
  );
}
