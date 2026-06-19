import { useEffect } from 'react';
import type { LabSeries, TimelineEvent } from '../../types';
import { Close, TypeIcon, External, ShieldPlus, Check } from '../../components/icons';
import { TrendChart } from '../../components/charts';
import { formatDate, relativeFromNow, TYPE_LABEL } from '../../lib/format';

const FLAG_COLOR: Record<string, string> = {
  low: 'var(--signal-low)',
  high: 'var(--signal-high)',
  normal: 'var(--signal-normal)',
};

export function EventDetailDrawer({
  event,
  series,
  onClose,
}: {
  event: TimelineEvent | null;
  series?: LabSeries;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!event) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [event, onClose]);

  if (!event) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="reveal-fade absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <aside
        className="reveal relative h-full w-full max-w-md overflow-y-auto border-l hairline bg-paper shadow-lift"
        style={{ animationDuration: '0.32s' }}
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
      >
        <div className={`dot-${event.type} sticky top-0 z-[1] flex items-start justify-between gap-3 border-b hairline bg-paper/90 px-6 py-5 backdrop-blur`}>
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-full border bg-paper-2" style={{ color: 'var(--accent)', borderColor: 'color-mix(in srgb, var(--accent) 35%, var(--line))' }}>
              <TypeIcon type={event.type} size={21} />
            </span>
            <div>
              <span className="chip" style={{ color: 'var(--accent)' }}>{TYPE_LABEL[event.type]}</span>
              <h2 className="font-display text-xl font-semibold leading-tight text-ink">{event.title}</h2>
            </div>
          </div>
          <button onClick={onClose} className="btn grid h-9 w-9 place-items-center rounded-full border border-line text-ink-soft hover:bg-paper-2 hover:text-ink" aria-label="Close">
            <Close size={17} />
          </button>
        </div>

        <div className="space-y-6 px-6 py-6">
          <div className="flex items-center justify-between text-[0.82rem]">
            <span className="font-mono text-ink">{formatDate(event.date)}</span>
            <span className="text-ink-soft">{relativeFromNow(event.date)}</span>
          </div>

          <p className="text-[0.95rem] leading-relaxed text-ink">{event.summary}</p>

          {event.practitioner && (
            <div>
              <div className="eyebrow mb-1">Clinician</div>
              <div className="text-[0.9rem] text-ink">{event.practitioner.name}</div>
              {event.practitioner.hprId && <div className="font-mono text-[0.72rem] text-ink-soft">HPR {event.practitioner.hprId}</div>}
            </div>
          )}

          {event.values && event.values.length > 0 && (
            <div>
              <div className="eyebrow mb-2">Results</div>
              <div className="overflow-hidden rounded-[12px] border hairline">
                {event.values.map((v, i) => (
                  <div key={v.code} className={`flex items-center justify-between gap-3 px-4 py-2.5 ${i ? 'border-t hairline' : ''}`}>
                    <div>
                      <div className="text-[0.86rem] text-ink">{v.label}</div>
                      {v.refRange && <div className="font-mono text-[0.68rem] text-ink-soft">Ref {v.refRange}</div>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[0.95rem] font-semibold" style={{ color: v.flag ? FLAG_COLOR[v.flag] : 'var(--ink)' }}>
                        {v.value}
                        {v.unit ? ` ${v.unit}` : ''}
                      </span>
                      {v.flag && v.flag !== 'normal' && (
                        <span className="chip rounded-full px-2 py-0.5 text-[0.55rem]" style={{ color: FLAG_COLOR[v.flag], background: `color-mix(in srgb, ${FLAG_COLOR[v.flag]} 14%, transparent)` }}>
                          {v.flag}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {series && series.points.length > 1 && (
            <div>
              <div className="eyebrow mb-1">{series.label} · trend</div>
              <div className="surface rounded-[12px] p-3">
                <TrendChart series={series} />
              </div>
            </div>
          )}

          {event.medication && (
            <div>
              <div className="eyebrow mb-2">Prescription</div>
              <div className="surface flex items-center justify-between rounded-[12px] px-4 py-3">
                <div className="font-mono text-[0.9rem] text-ink">{event.medication.name}</div>
                <div className="text-right text-[0.78rem] text-ink-soft">
                  {event.medication.dose && <div>{event.medication.dose}</div>}
                  {event.medication.frequency && <div>{event.medication.frequency}</div>}
                </div>
              </div>
            </div>
          )}

          {event.documentRef && (
            <a
              href={event.documentRef.url}
              onClick={(e) => e.preventDefault()}
              className="btn flex items-center justify-between gap-3 rounded-[12px] border border-evergreen/30 bg-evergreen-soft px-4 py-3 text-[0.86rem] font-medium text-evergreen-deep hover:bg-evergreen hover:text-paper-2"
            >
              <span>{event.documentRef.label ?? 'Open document'}</span>
              <External size={16} />
            </a>
          )}

          {event.contributed && (
            <div className="rounded-[12px] border border-gold/30 bg-gold/[0.05] px-4 py-3">
              <div className="mb-2 flex items-center gap-1.5">
                <ShieldPlus size={14} className="text-gold" />
                <span className="eyebrow text-gold">Patient-contributed</span>
              </div>
              <dl className="space-y-1.5 text-[0.8rem]">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">From document</dt>
                  <dd className="font-mono text-ink">{event.contributed.documentName}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Extraction confidence</dt>
                  <dd className="font-mono text-ink">{Math.round(event.contributed.confidence * 100)}%</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Status</dt>
                  <dd className="inline-flex items-center gap-1 text-signal-normal">
                    <Check size={13} /> {event.contributed.status === 'provider-verified' ? 'Provider-verified' : event.contributed.status === 'edited' ? 'Verified (edited)' : 'Verified'}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <div className="rounded-[12px] border hairline bg-paper-2 px-4 py-3">
            <div className="mb-2 flex items-center gap-1.5">
              <ShieldPlus size={14} className="text-evergreen" />
              <span className="eyebrow">Provenance</span>
            </div>
            <dl className="space-y-1.5 text-[0.8rem]">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Source (HIP)</dt>
                <dd className="text-right text-ink">{event.source.system}</dd>
              </div>
              {event.source.hfrId && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Facility (HFR)</dt>
                  <dd className="font-mono text-ink">{event.source.hfrId}</dd>
                </div>
              )}
              {event.source.consentArtefactId && event.source.consentArtefactId !== 'self' && (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Consent artefact</dt>
                  <dd className="font-mono text-ink">{event.source.consentArtefactId}</dd>
                </div>
              )}
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">FHIR reference</dt>
                <dd className="font-mono text-ink">{event.fhirRef}</dd>
              </div>
            </dl>
          </div>
        </div>
      </aside>
    </div>
  );
}
