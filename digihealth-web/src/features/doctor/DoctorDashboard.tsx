import { useState } from 'react';
import type { ActiveMedication, CriticalCard, Diagnosis, LabSeries, Patient, TimelineEvent } from '../../types';
import { dataClient } from '../../data/dataClient';
import { useAsync } from '../../lib/useAsync';
import { TrendChart } from '../../components/charts';
import { Drop, ShieldPlus, Lock, Pill, TypeIcon, External } from '../../components/icons';
import { ageFromBirth, formatAbha, formatDate, relativeFromNow } from '../../lib/format';

interface Bundle {
  patient: Patient;
  critical: CriticalCard;
  diagnoses: Diagnosis[];
  meds: ActiveMedication[];
  labs: LabSeries[];
  timeline: TimelineEvent[];
}

const FLAG_COLOR: Record<string, string> = {
  low: 'var(--signal-low)',
  high: 'var(--signal-high)',
  normal: 'var(--signal-normal)',
};

function ConsentBanner() {
  return (
    <div className="reveal flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[12px] border border-evergreen/25 bg-evergreen-soft px-4 py-3 text-[0.82rem]">
      <Lock size={15} className="text-evergreen" />
      <span className="text-evergreen-deep">
        Viewing under consent <span className="font-mono font-semibold">CM-9f2a-7741</span> · purpose <strong>Diabetes care</strong>
      </span>
      <span className="ml-auto font-mono text-[0.74rem] text-ink-soft">expires 12 Aug 2026</span>
    </div>
  );
}

function Snapshot({ patient, critical }: { patient: Patient; critical: CriticalCard }) {
  return (
    <section className="reveal surface p-5 sm:p-6" style={{ animationDelay: '60ms' }}>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
        <div className="flex items-center gap-3.5">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-evergreen font-display text-xl font-semibold text-paper-2">
            {patient.initials}
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight text-ink">{patient.name}</h1>
            <div className="text-[0.82rem] text-ink-soft">
              {ageFromBirth(patient.birthDate)} yrs · {patient.gender} ·{' '}
              <span className="font-mono">{formatAbha(patient.abhaNumber)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-gold/40 bg-gold/8 px-3 py-1.5 text-gold">
          <Drop size={15} />
          <span className="font-mono text-sm font-semibold">{patient.bloodGroup}</span>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          {critical.allergies.map((a) => (
            <span
              key={a.substance}
              className="rounded-full border px-3 py-1.5 text-[0.78rem]"
              style={{
                borderColor: a.severity === 'severe' ? 'color-mix(in srgb, var(--signal-high) 45%, transparent)' : 'var(--line)',
                background: a.severity === 'severe' ? 'color-mix(in srgb, var(--signal-high) 10%, transparent)' : 'var(--paper)',
                color: a.severity === 'severe' ? 'var(--signal-high)' : 'var(--ink-soft)',
              }}
              title={`${a.reaction} · ${a.severity}`}
            >
              ⚠ {a.substance}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 border-t hairline pt-4">
        {critical.conditions.map((c) => (
          <span key={c} className="rounded-full bg-evergreen/8 px-3 py-1.5 text-[0.8rem] text-evergreen-deep">
            {c}
          </span>
        ))}
      </div>
    </section>
  );
}

function delta(series: LabSeries) {
  if (series.points.length < 2) return null;
  const first = series.points[0].value;
  const last = series.points[series.points.length - 1].value;
  const d = last - first;
  if (Math.abs(d) < 0.0001) return { dir: '→', text: 'no change' };
  return { dir: d > 0 ? '↑' : '↓', text: `${d > 0 ? '+' : ''}${(Math.round(d * 10) / 10)} since ${new Date(series.points[0].date).getFullYear()}` };
}

function TrendPanel({ labs }: { labs: LabSeries[] }) {
  const [code, setCode] = useState(labs[0]?.code);
  const selected = labs.find((l) => l.code === code) ?? labs[0];
  const last = selected.points[selected.points.length - 1];
  const dl = delta(selected);

  return (
    <section className="reveal surface p-5 sm:p-6" style={{ animationDelay: '120ms' }}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold text-ink">Lab-value trends</h2>
        <span className="eyebrow">LOINC {selected.code}</span>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {labs.map((l) => (
          <button
            key={l.code}
            onClick={() => setCode(l.code)}
            className={[
              'chip rounded-full border px-3 py-1.5 transition-colors',
              l.code === code ? 'border-evergreen bg-evergreen text-paper-2' : 'border-line bg-paper-2 text-ink-soft hover:text-ink',
            ].join(' ')}
          >
            {l.label}
          </button>
        ))}
      </div>

      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <div className="rounded-[12px] border hairline bg-paper p-3">
          <TrendChart series={selected} />
        </div>
        <div className="flex flex-row gap-6 sm:flex-col sm:gap-4 sm:pr-2">
          <div>
            <div className="eyebrow">Latest</div>
            <div className="font-mono text-3xl font-semibold" style={{ color: last.flag ? FLAG_COLOR[last.flag] : 'var(--ink)' }}>
              {last.value}
              <span className="ml-1 text-base text-ink-soft">{selected.unit}</span>
            </div>
            <div className="text-[0.72rem] text-ink-soft">{formatDate(last.date)}</div>
          </div>
          {dl && (
            <div>
              <div className="eyebrow">Trend</div>
              <div className="text-lg font-semibold text-ink">{dl.dir}</div>
              <div className="text-[0.72rem] text-ink-soft">{dl.text}</div>
            </div>
          )}
          {(selected.refLow !== undefined || selected.refHigh !== undefined) && (
            <div>
              <div className="eyebrow">Reference</div>
              <div className="font-mono text-[0.82rem] text-ink">
                {selected.refLow !== undefined ? selected.refLow : '–'}
                {' – '}
                {selected.refHigh !== undefined ? selected.refHigh : '–'}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function MedsTable({ meds }: { meds: ActiveMedication[] }) {
  return (
    <section className="reveal surface p-5" style={{ animationDelay: '160ms' }}>
      <div className="mb-3 flex items-center gap-2">
        <Pill size={17} className="text-evergreen" />
        <h2 className="font-display text-lg font-semibold text-ink">Current medications</h2>
      </div>
      <ul className="space-y-3">
        {meds.map((m) => (
          <li key={m.name} className="border-b hairline pb-3 last:border-0 last:pb-0">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[0.86rem] text-ink">{m.name}</span>
              <span className="text-[0.72rem] text-ink-soft">{m.frequency}</span>
            </div>
            {m.adherence !== undefined && (
              <div className="mt-1.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${Math.round(m.adherence * 100)}%`, background: m.adherence < 0.85 ? 'var(--signal-low)' : 'var(--signal-normal)' }}
                  />
                </div>
                <span className="font-mono text-[0.68rem] text-ink-soft">{Math.round(m.adherence * 100)}%</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function DiagnosisList({ diagnoses }: { diagnoses: Diagnosis[] }) {
  return (
    <section className="reveal surface p-5" style={{ animationDelay: '200ms' }}>
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">Previous diagnoses</h2>
      <ul className="space-y-3">
        {diagnoses.map((d) => (
          <li key={d.condition} className="flex items-start gap-3">
            <span
              className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
              style={{ background: d.status === 'active' ? 'var(--signal-high)' : 'var(--line)' }}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[0.88rem] font-medium text-ink">{d.condition}</span>
                <span className="chip text-[0.55rem] text-ink-soft">{d.status}</span>
              </div>
              <div className="text-[0.74rem] text-ink-soft">
                {formatDate(d.onset)}
                {d.note ? ` · ${d.note}` : ''}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function RecentDocs({ timeline }: { timeline: TimelineEvent[] }) {
  const docs = timeline.filter((e) => e.documentRef).slice(0, 4);
  return (
    <section className="reveal surface p-5" style={{ animationDelay: '240ms' }}>
      <h2 className="mb-3 font-display text-lg font-semibold text-ink">Recent documents</h2>
      <ul className="space-y-2">
        {docs.map((e) => (
          <li key={e.id}>
            <a
              href={e.documentRef!.url}
              onClick={(ev) => ev.preventDefault()}
              className="group flex items-center gap-3 rounded-[10px] border hairline px-3 py-2.5 transition-colors hover:border-evergreen/40 hover:bg-evergreen-soft"
            >
              <span className={`dot-${e.type} grid h-8 w-8 place-items-center rounded-full bg-paper`} style={{ color: 'var(--accent)' }}>
                <TypeIcon type={e.type} size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[0.82rem] text-ink">{e.title}</div>
                <div className="text-[0.7rem] text-ink-soft">{relativeFromNow(e.date)} · {e.source.system}</div>
              </div>
              <External size={15} className="text-ink-soft transition-colors group-hover:text-evergreen" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function DoctorDashboard() {
  const { data, loading } = useAsync<Bundle>(async () => {
    const [patient, critical, diagnoses, meds, labs, timeline] = await Promise.all([
      dataClient.getPatient(),
      dataClient.getCriticalCard(),
      dataClient.getDiagnoses(),
      dataClient.getActiveMedications(),
      dataClient.getLabSeries(),
      dataClient.getTimeline(),
    ]);
    return { patient, critical, diagnoses, meds, labs, timeline };
  });

  if (loading || !data) {
    return (
      <div className="space-y-5">
        <div className="h-12 animate-pulse rounded-[12px] bg-line/40" />
        <div className="h-28 animate-pulse rounded-[14px] bg-line/40" />
        <div className="h-72 animate-pulse rounded-[14px] bg-line/40" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <ShieldPlus size={18} className="text-evergreen" />
        <span className="eyebrow">Doctor Dashboard · point-of-care view</span>
      </div>

      <ConsentBanner />
      <Snapshot patient={data.patient} critical={data.critical} />

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <TrendPanel labs={data.labs} />
          <RecentDocs timeline={data.timeline} />
        </div>
        <div className="space-y-5">
          <MedsTable meds={data.meds} />
          <DiagnosisList diagnoses={data.diagnoses} />
        </div>
      </div>
    </div>
  );
}
