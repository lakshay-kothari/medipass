import type {
  ActiveMedication,
  CriticalCard,
  Diagnosis,
  HealthSummary,
  LabSeries,
  TimelineEvent,
} from '../../types';

export interface SummaryInput {
  diagnoses: Diagnosis[];
  medications: ActiveMedication[];
  critical: CriticalCard;
  timeline: TimelineEvent[];
  labs: LabSeries[];
}

export interface SummaryProvider {
  readonly kind: 'rule-based' | 'claude';
  summarize(input: SummaryInput): HealthSummary;
}

function trendDirection(series?: LabSeries): 'rising' | 'falling' | 'flat' | null {
  if (!series || series.points.length < 2) return null;
  const first = series.points[0].value;
  const last = series.points[series.points.length - 1].value;
  const delta = last - first;
  const rel = Math.abs(delta) / Math.max(Math.abs(first), 1);
  if (rel < 0.04) return 'flat';
  return delta > 0 ? 'rising' : 'falling';
}

/**
 * Deterministic, rule-based summary over the record. No external API, no cost,
 * fully testable. The seam below swaps in a real model later WITHOUT UI changes.
 */
export const ruleBasedSummaryProvider: SummaryProvider = {
  kind: 'rule-based',
  summarize({ diagnoses, medications, critical, timeline, labs }): HealthSummary {
    const diseases = diagnoses
      .filter((d) => d.status === 'active')
      .map((d) => d.condition);

    const allergies = critical.allergies.map(
      (a) => `${a.substance} (${a.severity}${a.reaction ? ` — ${a.reaction}` : ''})`,
    );

    const surgeries = timeline
      .filter((e) => e.type === 'procedure')
      .map((e) => `${e.title} · ${new Date(e.date).getFullYear()}`);

    const currentMedications = medications.map((m) =>
      [m.name, m.frequency].filter(Boolean).join(' · '),
    );

    // Risk factors — derived from trends + active conditions.
    const riskFactors: string[] = [];
    const a1c = labs.find((l) => l.code === '4548-4');
    if (a1c && a1c.points.at(-1)!.value >= 6.5) {
      const dir = trendDirection(a1c);
      riskFactors.push(
        `Elevated HbA1c (${a1c.points.at(-1)!.value}%)${dir === 'falling' ? ' — improving' : ''}`,
      );
    }
    const sbp = labs.find((l) => l.code === '8480-6');
    if (sbp && Math.max(...sbp.points.map((p) => p.value)) >= 140) {
      riskFactors.push('History of stage-2 blood pressure');
    }
    if (diseases.some((d) => /diabet/i.test(d)) && diseases.some((d) => /hypertens/i.test(d))) {
      riskFactors.push('Cardiometabolic risk (diabetes + hypertension)');
    }
    const lowAdherence = medications.filter((m) => (m.adherence ?? 1) < 0.85);
    if (lowAdherence.length) {
      riskFactors.push(`Medication adherence to watch: ${lowAdherence.map((m) => m.name.split(' ')[0]).join(', ')}`);
    }

    return {
      diseases,
      allergies,
      surgeries,
      currentMedications,
      riskFactors,
      generatedBy: 'rule-based',
    };
  },
};

/**
 * SWAP SEAM (deferred): a future phase ships a `claudeSummaryProvider` that takes
 * the SAME SummaryInput and returns the SAME HealthSummary shape via the Claude API
 * (e.g. claude-opus-4-8 for depth, or claude-haiku-4-5 for speed/cost). The UI binds
 * to `activeSummaryProvider` only — switching providers changes nothing in the views.
 */
export const activeSummaryProvider: SummaryProvider = ruleBasedSummaryProvider;
