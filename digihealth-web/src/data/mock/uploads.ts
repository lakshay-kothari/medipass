// Mock patient-contributed documents + extracted items, with a mutable in-memory store so
// the review → verify → commit flow persists across navigation (the Timeline re-reads it).
// See docs/PATIENT-CONTRIBUTED-RECORDS.md.

import type { ExtractedItem, TimelineEvent, UploadedDocument } from '../../types';

const UPLOAD_SOURCE = { system: 'Patient upload', consentArtefactId: 'self' };

// ---- Document 1 — already verified & committed (shows on the Timeline from the start) ----
const doc1: UploadedDocument = {
  id: 'doc-bloodwork-2019',
  fileName: 'BloodWork_2019.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 412_000,
  kind: 'lab_report',
  uploadedAt: '2026-06-10',
  pages: 1,
  status: 'completed',
  ocrConfidence: 0.96,
  derivedEvent: {
    id: 'upload:doc-bloodwork-2019',
    type: 'lab',
    date: '2019-04-12',
    title: 'Lipid & Glucose Panel',
    summary: 'Extracted from an uploaded 2019 lab report. Baseline before treatment.',
    source: UPLOAD_SOURCE,
    values: [
      { code: '2093-3', label: 'Total cholesterol', value: 224, unit: 'mg/dL', refRange: '< 200', flag: 'high' },
      { code: '18262-6', label: 'LDL cholesterol', value: 151, unit: 'mg/dL', refRange: '< 100', flag: 'high' },
      { code: '1558-6', label: 'Fasting glucose', value: 112, unit: 'mg/dL', refRange: '70–100', flag: 'high' },
    ],
    documentRef: { mimeType: 'application/pdf', url: '#', label: 'BloodWork_2019.pdf' },
    fhirRef: 'DiagnosticReport/upload-1',
    contributed: { documentId: 'doc-bloodwork-2019', documentName: 'BloodWork_2019.pdf', confidence: 0.94, status: 'verified' },
  },
  items: [
    { id: 'it-1a', documentId: 'doc-bloodwork-2019', targetType: 'lab', label: 'Total cholesterol', value: '224 mg/dL', code: { system: 'LOINC', code: '2093-3' }, clinicalDate: '2019-04-12', confidence: 0.95, page: 1, sourceSnippet: 'TOTAL CHOLESTEROL 224 mg/dL (H)', status: 'verified', flag: 'high' },
    { id: 'it-1b', documentId: 'doc-bloodwork-2019', targetType: 'lab', label: 'LDL cholesterol', value: '151 mg/dL', code: { system: 'LOINC', code: '18262-6' }, clinicalDate: '2019-04-12', confidence: 0.93, page: 1, sourceSnippet: 'LDL CHOL 151 mg/dL', status: 'verified', flag: 'high' },
    { id: 'it-1c', documentId: 'doc-bloodwork-2019', targetType: 'lab', label: 'Fasting glucose', value: '112 mg/dL', code: { system: 'LOINC', code: '1558-6' }, clinicalDate: '2019-04-12', confidence: 0.94, page: 1, sourceSnippet: 'GLUCOSE, FASTING 112', status: 'verified', flag: 'high' },
  ],
};

// ---- Document 2 — handwritten prescription, ready for review (the main demo) ----
const doc2: UploadedDocument = {
  id: 'doc-rx-2021',
  fileName: 'Prescription_2021.jpg',
  mimeType: 'image/jpeg',
  sizeBytes: 1_840_000,
  kind: 'prescription',
  uploadedAt: '2026-06-17',
  pages: 1,
  status: 'ready_for_review',
  ocrConfidence: 0.71,
  derivedEvent: {
    id: 'upload:doc-rx-2021',
    type: 'medication',
    date: '2021-02-15',
    title: 'Amlodipine 5 mg',
    summary: 'Extracted from an uploaded handwritten prescription.',
    source: UPLOAD_SOURCE,
    medication: { name: 'Amlodipine', dose: '5 mg', frequency: 'Once daily', status: 'active' },
    documentRef: { mimeType: 'image/jpeg', url: '#', label: 'Prescription_2021.jpg' },
    fhirRef: 'MedicationStatement/upload-2',
    contributed: { documentId: 'doc-rx-2021', documentName: 'Prescription_2021.jpg', confidence: 0.69, status: 'verified' },
  },
  items: [
    { id: 'it-2a', documentId: 'doc-rx-2021', targetType: 'medication', label: 'Medication', value: 'Amlodipine 5 mg', code: { system: 'drug', code: 'AMLO-5' }, clinicalDate: '2021-02-15', confidence: 0.86, page: 1, sourceSnippet: 'Tab. Amlodipine 5mg', status: 'pending' },
    { id: 'it-2b', documentId: 'doc-rx-2021', targetType: 'medication', label: 'Frequency', value: 'Once daily', confidence: 0.72, page: 1, sourceSnippet: '1-0-0 (OD)', status: 'pending' },
    { id: 'it-2c', documentId: 'doc-rx-2021', targetType: 'medication', label: 'Date', value: '15 Feb 2021', confidence: 0.61, page: 1, sourceSnippet: '15/2/21', status: 'pending' },
    { id: 'it-2d', documentId: 'doc-rx-2021', targetType: 'medication', label: 'Prescriber', value: 'Dr. S. Kulkarni', confidence: 0.54, page: 1, sourceSnippet: 'Dr S K___kar__', status: 'pending' },
  ],
};

// ---- Document 3 — vaccination card, ready for review ----
const doc3: UploadedDocument = {
  id: 'doc-vacc-2018',
  fileName: 'Vaccination_card.png',
  mimeType: 'image/png',
  sizeBytes: 980_000,
  kind: 'vaccination_record',
  uploadedAt: '2026-06-16',
  pages: 1,
  status: 'ready_for_review',
  ocrConfidence: 0.88,
  derivedEvent: {
    id: 'upload:doc-vacc-2018',
    type: 'immunization',
    date: '2018-09-20',
    title: 'Hepatitis B & Typhoid vaccination',
    summary: 'Extracted from an uploaded vaccination card.',
    source: UPLOAD_SOURCE,
    fhirRef: 'Immunization/upload-3',
    documentRef: { mimeType: 'image/png', url: '#', label: 'Vaccination_card.png' },
    contributed: { documentId: 'doc-vacc-2018', documentName: 'Vaccination_card.png', confidence: 0.88, status: 'verified' },
  },
  items: [
    { id: 'it-3a', documentId: 'doc-vacc-2018', targetType: 'immunization', label: 'Vaccine', value: 'Hepatitis B (dose 3 of 3)', code: { system: 'SNOMED', code: '16584000' }, clinicalDate: '2018-09-20', confidence: 0.95, page: 1, sourceSnippet: 'Hep B - 3rd dose 20-09-2018', status: 'pending' },
    { id: 'it-3b', documentId: 'doc-vacc-2018', targetType: 'immunization', label: 'Vaccine', value: 'Typhoid (Vi polysaccharide)', confidence: 0.79, page: 1, sourceSnippet: 'Typhoid Vi', status: 'pending' },
    { id: 'it-3c', documentId: 'doc-vacc-2018', targetType: 'immunization', label: 'Date', value: '20 Sep 2018', confidence: 0.9, page: 1, sourceSnippet: '20-09-2018', status: 'pending' },
  ],
};

// ---- Document 4 — failed extraction (edge case: poor scan) ----
const doc4: UploadedDocument = {
  id: 'doc-discharge-blurry',
  fileName: 'OldDischarge_scan.pdf',
  mimeType: 'application/pdf',
  sizeBytes: 2_640_000,
  kind: 'discharge_summary',
  uploadedAt: '2026-06-15',
  pages: 4,
  status: 'failed',
  ocrConfidence: 0.31,
  derivedEvent: {
    id: 'upload:doc-discharge-blurry',
    type: 'document',
    date: '2015-11-02',
    title: 'Discharge summary (unreadable scan)',
    summary: 'OCR confidence too low to extract reliably.',
    source: UPLOAD_SOURCE,
    fhirRef: 'DocumentReference/upload-4',
    contributed: { documentId: 'doc-discharge-blurry', documentName: 'OldDischarge_scan.pdf', confidence: 0.31, status: 'verified' },
  },
  items: [],
};

// Mutable store (mutated in place; persists across re-fetches).
const documents: UploadedDocument[] = [doc2, doc3, doc1, doc4];

export function getUploadedDocuments(): UploadedDocument[] {
  return documents;
}

/** Add a freshly-ingested document to the front of the store. */
export function addUpload(doc: UploadedDocument): void {
  documents.unshift(doc);
}

/** Persist a review: update item statuses/values, and optionally commit the document. */
export function saveReview(documentId: string, items: ExtractedItem[], commit: boolean): void {
  const doc = documents.find((d) => d.id === documentId);
  if (!doc) return;
  doc.items = items;
  const anyKept = items.some((it) => it.status === 'verified' || it.status === 'edited');
  const anyPending = items.some((it) => it.status === 'pending');
  if (commit && anyKept) {
    doc.status = 'completed';
  } else if (anyPending) {
    doc.status = 'ready_for_review';
  } else {
    doc.status = 'partially_verified';
  }
}

/** Derived Timeline events for committed patient-contributed documents. */
export function contributedTimelineEvents(): TimelineEvent[] {
  return documents.filter((d) => d.status === 'completed').map((d) => d.derivedEvent);
}
