import type { DocumentKind, ExtractionStatus } from '../../types';

export const KIND_LABEL: Record<DocumentKind, string> = {
  lab_report: 'Lab report',
  imaging_report: 'Imaging report',
  discharge_summary: 'Discharge summary',
  prescription: 'Prescription',
  consultation_note: 'Consultation note',
  vaccination_record: 'Vaccination record',
  insurance_document: 'Insurance document',
  historical_record: 'Historical record',
  other: 'Document',
};

export const STATUS_LABEL: Record<ExtractionStatus, string> = {
  uploaded: 'Uploaded',
  scanning: 'Scanning',
  extracting: 'Extracting',
  ready_for_review: 'Ready for review',
  partially_verified: 'Partially reviewed',
  completed: 'Added to record',
  failed: 'Extraction failed',
};

export type ConfLevel = 'high' | 'medium' | 'low';

export function confidenceLevel(c: number): ConfLevel {
  if (c >= 0.85) return 'high';
  if (c >= 0.6) return 'medium';
  return 'low';
}

export const CONF_COLOR: Record<ConfLevel, string> = {
  high: 'var(--signal-normal)',
  medium: 'var(--signal-low)',
  low: 'var(--signal-high)',
};

export const CONF_LABEL: Record<ConfLevel, string> = {
  high: 'High confidence',
  medium: 'Needs a look',
  low: 'Low — please check',
};

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}
