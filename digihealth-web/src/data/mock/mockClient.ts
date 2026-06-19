import type { DataClient } from '../dataClient';
import {
  activeMedications,
  criticalCard,
  diagnoses,
  labSeries,
  patient,
  timeline,
} from './record';
import { addUpload, contributedTimelineEvents, getUploadedDocuments, saveReview } from './uploads';
import type { DocumentKind, ExtractedItem, TimelineEvent, TimelineEventType, UploadedDocument } from '../../types';

// Simulate a network round-trip so loading states are exercised like the real thing.
function settle<T>(value: T, ms = 260): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function buildTimeline(): TimelineEvent[] {
  // Base (provider-sourced) events + committed patient-contributed events, newest first.
  return [...timeline, ...contributedTimelineEvents()].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  );
}

// ---- Simulated ingestion: classify by filename/type + produce plausible candidates ----
function guessKind(name: string, type: string): DocumentKind {
  const n = name.toLowerCase();
  if (/(lab|blood|cbc|panel|report)/.test(n)) return 'lab_report';
  if (/(rx|presc)/.test(n)) return 'prescription';
  if (/(vacc|immun)/.test(n)) return 'vaccination_record';
  if (/(discharge|admit)/.test(n)) return 'discharge_summary';
  if (/(mri|ct|x-?ray|imaging|radio|scan)/.test(n)) return 'imaging_report';
  if (/(insur|policy|claim)/.test(n)) return 'insurance_document';
  if (/(consult|opd|note)/.test(n)) return 'consultation_note';
  if (type.startsWith('image/')) return 'historical_record';
  return 'other';
}

const KIND_TEMPLATE: Record<
  DocumentKind,
  { type: TimelineEventType; title: string; items: Omit<ExtractedItem, 'id' | 'documentId' | 'status'>[] }
> = {
  lab_report: {
    type: 'lab',
    title: 'Laboratory report',
    items: [
      { targetType: 'lab', label: 'Haemoglobin', value: '13.6 g/dL', code: { system: 'LOINC', code: '718-7' }, confidence: 0.9, page: 1, sourceSnippet: 'HAEMOGLOBIN 13.6 g/dL', flag: 'normal' },
      { targetType: 'lab', label: 'Date of test', value: 'see report', confidence: 0.58, page: 1, sourceSnippet: 'date region', },
    ],
  },
  prescription: {
    type: 'medication',
    title: 'Prescription',
    items: [
      { targetType: 'medication', label: 'Medication', value: 'detected — confirm name', confidence: 0.74, page: 1, sourceSnippet: 'Rx region' },
      { targetType: 'medication', label: 'Frequency', value: 'confirm', confidence: 0.6, page: 1, sourceSnippet: 'dosing region' },
    ],
  },
  vaccination_record: {
    type: 'immunization',
    title: 'Vaccination record',
    items: [{ targetType: 'immunization', label: 'Vaccine', value: 'confirm vaccine', confidence: 0.82, page: 1, sourceSnippet: 'vaccine region' }],
  },
  imaging_report: {
    type: 'imaging',
    title: 'Imaging report',
    items: [{ targetType: 'imaging', label: 'Impression', value: 'see report text', confidence: 0.7, page: 1, sourceSnippet: 'IMPRESSION:' }],
  },
  discharge_summary: {
    type: 'encounter',
    title: 'Discharge summary',
    items: [{ targetType: 'diagnosis', label: 'Diagnosis', value: 'confirm diagnosis', confidence: 0.66, page: 1, sourceSnippet: 'Final diagnosis region' }],
  },
  consultation_note: {
    type: 'encounter',
    title: 'Consultation note',
    items: [{ targetType: 'diagnosis', label: 'Assessment', value: 'confirm', confidence: 0.64, page: 1, sourceSnippet: 'Assessment region' }],
  },
  insurance_document: {
    type: 'document',
    title: 'Insurance document',
    items: [{ targetType: 'risk_factor', label: 'Policy detail', value: 'stored as document', confidence: 0.8, page: 1 }],
  },
  historical_record: {
    type: 'document',
    title: 'Historical record',
    items: [{ targetType: 'diagnosis', label: 'Detected text', value: 'review extracted text', confidence: 0.62, page: 1 }],
  },
  other: {
    type: 'document',
    title: 'Uploaded document',
    items: [{ targetType: 'diagnosis', label: 'Detected text', value: 'review extracted text', confidence: 0.6, page: 1 }],
  },
};

function createSyntheticUpload(file: { name: string; type: string; size: number }): UploadedDocument {
  const id = `doc-up-${Date.now()}`;
  const kind = guessKind(file.name, file.type);
  const tmpl = KIND_TEMPLATE[kind];
  const today = new Date().toISOString().slice(0, 10);
  const items: ExtractedItem[] = tmpl.items.map((it, i) => ({
    ...it,
    id: `${id}-it${i}`,
    documentId: id,
    status: 'pending',
  }));
  const avg = items.reduce((s, it) => s + it.confidence, 0) / (items.length || 1);
  return {
    id,
    fileName: file.name,
    mimeType: file.type || 'application/octet-stream',
    sizeBytes: file.size,
    kind,
    uploadedAt: today,
    pages: 1,
    status: 'ready_for_review',
    ocrConfidence: Math.round(avg * 100) / 100,
    derivedEvent: {
      id: `upload:${id}`,
      type: tmpl.type,
      date: today,
      title: `${tmpl.title} (uploaded)`,
      summary: `Extracted from your uploaded file "${file.name}".`,
      source: { system: 'Patient upload', consentArtefactId: 'self' },
      documentRef: { mimeType: file.type || 'application/octet-stream', url: '#', label: file.name },
      fhirRef: `DocumentReference/${id}`,
      contributed: { documentId: id, documentName: file.name, confidence: Math.round(avg * 100) / 100, status: 'verified' },
    },
    items,
  };
}

export const mockClient: DataClient = {
  getPatient: () => settle(patient),
  getTimeline: () => settle(buildTimeline()),
  getCriticalCard: () => settle(criticalCard, 120), // emergency: fast path
  getLabSeries: () => settle(labSeries),
  getDiagnoses: () => settle(diagnoses),
  getActiveMedications: () => settle(activeMedications),
  getUploads: () => settle(getUploadedDocuments(), 200),
  saveReview: (documentId, items, commit) => {
    saveReview(documentId, items, commit);
    return settle(undefined, 160);
  },
  ingestUpload: (file) => {
    const doc = createSyntheticUpload(file);
    addUpload(doc);
    return settle(doc, 200);
  },
};
