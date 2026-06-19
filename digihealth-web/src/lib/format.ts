import type { TimelineEventType } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "12 Mar 2026" */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Mar 2026" */
export function formatMonthYear(iso: string): string {
  const d = new Date(iso);
  return `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** Human-friendly relative age, e.g. "3 months ago" */
export function relativeFromNow(iso: string, now = new Date()): string {
  const then = new Date(iso).getTime();
  const days = Math.round((now.getTime() - then) / 86_400_000);
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 12) return `${months} mo ago`;
  const years = Math.floor(months / 12);
  const rem = months % 12;
  return rem ? `${years}y ${rem}mo ago` : `${years}y ago`;
}

export function ageFromBirth(birthIso: string, now = new Date()): number {
  const b = new Date(birthIso);
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age--;
  return age;
}

export const TYPE_LABEL: Record<TimelineEventType, string> = {
  encounter: 'Consultation',
  diagnosis: 'Diagnosis',
  lab: 'Lab result',
  imaging: 'Imaging',
  medication: 'Medication',
  procedure: 'Procedure',
  vital: 'Vitals',
  immunization: 'Immunization',
  document: 'Document',
};

/** Group ABHA number as 14 digits → "12-3456-7890-1234" */
export function formatAbha(n: string): string {
  const d = n.replace(/\D/g, '');
  return [d.slice(0, 2), d.slice(2, 6), d.slice(6, 10), d.slice(10, 14)].filter(Boolean).join('-');
}
