// Domain types — mirror docs/DATA-MODEL.md §5 (the timeline-event model).
// These are the contracts the UI codes against; a real BFF later emits the same shapes.

export type TimelineEventType =
  | 'encounter'
  | 'diagnosis'
  | 'lab'
  | 'imaging'
  | 'medication'
  | 'procedure'
  | 'vital'
  | 'immunization'
  | 'document';

export type Flag = 'low' | 'normal' | 'high';

export interface LabValue {
  code: string; // LOINC
  label: string;
  value: number | string;
  unit?: string;
  refRange?: string;
  flag?: Flag;
}

export interface EventSource {
  system: string; // originating HIP / facility
  hfrId?: string;
  consentArtefactId?: string;
}

export interface TimelineEvent {
  id: string; // stable: `${source}:${sourceId}`
  type: TimelineEventType;
  date: string; // ISO clinical date (sort key)
  title: string;
  summary: string;
  source: EventSource;
  practitioner?: { name: string; hprId?: string };
  values?: LabValue[];
  medication?: {
    name: string;
    dose?: string;
    frequency?: string;
    status?: 'active' | 'stopped';
  };
  documentRef?: { mimeType: string; url: string; label?: string };
  fhirRef: string; // back-pointer to the full FHIR resource
  contributed?: ContributedMeta; // present iff patient-uploaded (traceability + trust)
}

// ---- Patient-contributed records (see docs/PATIENT-CONTRIBUTED-RECORDS.md) ----

export type DocumentKind =
  | 'lab_report'
  | 'imaging_report'
  | 'discharge_summary'
  | 'prescription'
  | 'consultation_note'
  | 'vaccination_record'
  | 'insurance_document'
  | 'historical_record'
  | 'other';

export type ExtractionStatus =
  | 'uploaded'
  | 'scanning'
  | 'extracting'
  | 'ready_for_review'
  | 'partially_verified'
  | 'completed'
  | 'failed';

export type VerificationStatus = 'pending' | 'verified' | 'edited' | 'rejected';

export interface ContributedMeta {
  documentId: string;
  documentName: string;
  confidence: number; // 0..1 overall
  status: 'verified' | 'edited' | 'provider-verified';
}

export interface ExtractedItem {
  id: string;
  documentId: string;
  targetType: TimelineEventType | 'allergy' | 'risk_factor';
  label: string;
  value: string;
  code?: { system: string; code: string };
  clinicalDate?: string;
  confidence: number; // 0..1
  page?: number;
  sourceSnippet?: string; // OCR text region — traceability
  status: VerificationStatus;
  flag?: Flag;
}

export interface UploadedDocument {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: DocumentKind;
  uploadedAt: string;
  pages: number;
  status: ExtractionStatus;
  ocrConfidence?: number; // 0..1 overall OCR quality
  // The structured event this document resolves to once its items are committed.
  derivedEvent: TimelineEvent;
  items: ExtractedItem[];
}

export interface EmergencyContact {
  name: string;
  relation: string;
  phone: string;
}

export interface Patient {
  name: string;
  abhaNumber: string; // 14-digit
  abhaAddress: string; // name@abdm
  birthDate: string;
  gender: string;
  bloodGroup: string;
  initials: string;
}

export interface Allergy {
  substance: string;
  reaction: string;
  severity: 'mild' | 'moderate' | 'severe';
}

export interface CriticalCard {
  patient: Patient;
  allergies: Allergy[];
  conditions: string[];
  medications: { name: string; dose?: string; frequency?: string }[];
  contacts: EmergencyContact[];
  asOf: string;
  organDonor?: boolean;
}

export interface LabSeriesPoint {
  date: string;
  value: number;
  flag?: Flag;
}

export interface LabSeries {
  code: string; // LOINC
  label: string;
  unit: string;
  refLow?: number;
  refHigh?: number;
  points: LabSeriesPoint[];
}

export interface Diagnosis {
  condition: string;
  status: 'active' | 'resolved';
  onset: string;
  note?: string;
}

export interface ActiveMedication {
  name: string;
  dose?: string;
  frequency?: string;
  since: string;
  adherence?: number; // 0..1
}

export interface HealthSummary {
  diseases: string[];
  allergies: string[];
  surgeries: string[];
  currentMedications: string[];
  riskFactors: string[];
  generatedBy: 'rule-based' | 'claude';
}
