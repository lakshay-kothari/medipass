import { dataClient } from '../../data/dataClient';
import { useAsync } from '../../lib/useAsync';
import { Sparkle, Alert } from '../../components/icons';
import { activeSummaryProvider } from './summaryProvider';
import type { HealthSummary } from '../../types';

function Group({ label, items, danger = false }: { label: string; items: string[]; danger?: boolean }) {
  if (!items.length) return null;
  return (
    <div>
      <div className="eyebrow mb-2">{label}</div>
      <ul className="space-y-1.5">
        {items.map((it) => (
          <li key={it} className="flex items-start gap-2 text-[0.9rem] leading-snug text-ink">
            <span
              className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ background: danger ? 'var(--signal-high)' : 'var(--evergreen)' }}
            />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HealthSummaryCard() {
  const { data, loading } = useAsync<HealthSummary>(async () => {
    const [diagnoses, medications, critical, timeline, labs] = await Promise.all([
      dataClient.getDiagnoses(),
      dataClient.getActiveMedications(),
      dataClient.getCriticalCard(),
      dataClient.getTimeline(),
      dataClient.getLabSeries(),
    ]);
    return activeSummaryProvider.summarize({ diagnoses, medications, critical, timeline, labs });
  });

  return (
    <section
      className="reveal surface relative overflow-hidden p-6 sm:p-7"
      style={{ animationDelay: '80ms', background: 'linear-gradient(180deg, var(--evergreen-soft), var(--paper-2) 42%)' }}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-evergreen text-paper-2">
            <Sparkle size={16} />
          </span>
          <div>
            <h2 className="font-display text-xl font-semibold text-ink">AI Health Summary</h2>
            <p className="text-[0.74rem] text-ink-soft">Auto-generated overview of the record</p>
          </div>
        </div>
        <span
          className="chip rounded-full border border-gold/40 bg-gold/8 px-2.5 py-1 text-[0.58rem] text-gold"
          title="v1 uses a deterministic, rule-based summary. A later phase swaps in the Claude API behind the same interface — no UI change. See docs/FRONTEND.md §5."
        >
          Simulated · rule-based
        </span>
      </div>

      {loading || !data ? (
        <div className="grid animate-pulse grid-cols-1 gap-5 sm:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-3 w-24 rounded bg-line" />
              <div className="h-3 w-full rounded bg-line/70" />
              <div className="h-3 w-2/3 rounded bg-line/60" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-2">
          <Group label="Active conditions" items={data.diseases} />
          <Group label="Allergies" items={data.allergies} danger />
          <Group label="Surgeries" items={data.surgeries} />
          <Group label="Current medications" items={data.currentMedications} />
          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center gap-1.5">
              <Alert size={13} className="text-signal-low" />
              <span className="eyebrow">Risk factors</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.riskFactors.map((r) => (
                <span key={r} className="rounded-full border border-signal-low/30 bg-signal-low/8 px-3 py-1.5 text-[0.82rem] text-ink">
                  {r}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <p className="mt-6 border-t hairline pt-3 text-[0.72rem] text-ink-soft">
        Informational only — not a diagnosis. Generated locally from your record.
      </p>
    </section>
  );
}
