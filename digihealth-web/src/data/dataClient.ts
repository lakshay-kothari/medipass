import type {
  ActiveMedication,
  CriticalCard,
  Diagnosis,
  ExtractedItem,
  LabSeries,
  Patient,
  TimelineEvent,
  UploadedDocument,
} from '../types';
import { mockClient } from './mock/mockClient';

/**
 * The contract every screen reads through. v1 ships the mock implementation;
 * a later phase ships an `http/` implementation against the BFF — with the SAME
 * interface, so no screen code changes. (See docs/FRONTEND.md §1.)
 */
export interface DataClient {
  getPatient(): Promise<Patient>;
  getTimeline(): Promise<TimelineEvent[]>;
  getCriticalCard(): Promise<CriticalCard>;
  getLabSeries(): Promise<LabSeries[]>;
  getDiagnoses(): Promise<Diagnosis[]>;
  getActiveMedications(): Promise<ActiveMedication[]>;
  // Patient-contributed records (docs/PATIENT-CONTRIBUTED-RECORDS.md)
  getUploads(): Promise<UploadedDocument[]>;
  saveReview(documentId: string, items: ExtractedItem[], commit: boolean): Promise<void>;
  ingestUpload(file: { name: string; type: string; size: number }): Promise<UploadedDocument>;
}

// The active implementation. Swap this line to point at a real backend later.
export const dataClient: DataClient = mockClient;
