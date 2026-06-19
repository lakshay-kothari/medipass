// Seeded synthetic patient — NO real PHI. Shapes mirror docs/DATA-MODEL.md.
// One person, multi-year history, designed so trends/sparklines/summary all render.

import type {
  ActiveMedication,
  CriticalCard,
  Diagnosis,
  LabSeries,
  Patient,
  TimelineEvent,
} from '../../types';

export const patient: Patient = {
  name: 'Aarav Mehta',
  abhaNumber: '14-2233-4455-6677',
  abhaAddress: 'aarav.mehta@abdm',
  birthDate: '1979-08-14',
  gender: 'Male',
  bloodGroup: 'O+',
  initials: 'AM',
};

// Provenance shorthand for the mock HIPs.
const FORTIS = { system: 'Fortis Hospital, Bengaluru', hfrId: 'IN-HFR-441002', consentArtefactId: 'CM-9f2a-7741' };
const APOLLO_DX = { system: 'Apollo Diagnostics', hfrId: 'IN-HFR-220841', consentArtefactId: 'CM-9f2a-7741' };
const SRL = { system: 'SRL Diagnostics', hfrId: 'IN-HFR-330127', consentArtefactId: 'CM-9f2a-7741' };
const MEDANTA = { system: 'Medanta — The Medicity', hfrId: 'IN-HFR-118890', consentArtefactId: 'CM-3b8c-1120' };
const MAX = { system: 'Max Healthcare', hfrId: 'IN-HFR-770233', consentArtefactId: 'CM-9f2a-7741' };
const APOLLO_H = { system: 'Apollo Hospital, Chennai', hfrId: 'IN-HFR-100455' };
const SELF = { system: 'DigiHealth (self-recorded)', consentArtefactId: 'self' };

const drRao = { name: 'Dr. Neha Rao · Endocrinology', hprId: 'HPR-IN-55120' };
const drSingh = { name: 'Dr. Vikram Singh · Orthopaedics', hprId: 'HPR-IN-33418' };
const drIyer = { name: 'Dr. R. Iyer · General Surgery', hprId: 'HPR-IN-10092' };

export const timeline: TimelineEvent[] = [
  {
    id: 'apollodx:lab-20260520',
    type: 'lab',
    date: '2026-05-20',
    title: 'HbA1c & Metabolic Panel',
    summary: 'Glycaemic control improving; lipids now in range on statin.',
    source: APOLLO_DX,
    practitioner: drRao,
    values: [
      { code: '4548-4', label: 'HbA1c', value: 6.2, unit: '%', refRange: '4.0–5.7', flag: 'high' },
      { code: '18262-6', label: 'LDL cholesterol', value: 88, unit: 'mg/dL', refRange: '< 100', flag: 'normal' },
      { code: '1558-6', label: 'Fasting glucose', value: 104, unit: 'mg/dL', refRange: '70–100', flag: 'high' },
      { code: '2085-9', label: 'HDL cholesterol', value: 46, unit: 'mg/dL', refRange: '> 40', flag: 'normal' },
    ],
    documentRef: { mimeType: 'application/pdf', url: '#', label: 'Lab report (PDF)' },
    fhirRef: 'DiagnosticReport/8841',
  },
  {
    id: 'fortis:enc-20260518',
    type: 'encounter',
    date: '2026-05-18',
    title: 'Diabetes review — OP consultation',
    summary: 'Routine 6-month review. Continue current regimen; reinforce diet & activity.',
    source: FORTIS,
    practitioner: drRao,
    documentRef: { mimeType: 'application/pdf', url: '#', label: 'OP consultation note' },
    fhirRef: 'Encounter/7720',
  },
  {
    id: 'self:vital-20260210',
    type: 'vital',
    date: '2026-02-10',
    title: 'Home vitals',
    summary: 'Self-recorded morning readings.',
    source: SELF,
    values: [
      { code: '8480-6', label: 'Systolic BP', value: 128, unit: 'mmHg', refRange: '< 130', flag: 'normal' },
      { code: '8462-4', label: 'Diastolic BP', value: 82, unit: 'mmHg', refRange: '< 85', flag: 'normal' },
      { code: '29463-7', label: 'Weight', value: 81, unit: 'kg', refRange: '—' },
      { code: '8302-2', label: 'Height', value: 175, unit: 'cm', refRange: '—' },
    ],
    fhirRef: 'Observation/vital-5521',
  },
  {
    id: 'fortis:med-20251103',
    type: 'medication',
    date: '2025-11-03',
    title: 'Atorvastatin 10 mg',
    summary: 'Started for elevated LDL. Once daily at night.',
    source: FORTIS,
    practitioner: drRao,
    medication: { name: 'Atorvastatin', dose: '10 mg', frequency: 'Once daily (night)', status: 'active' },
    fhirRef: 'MedicationRequest/4410',
  },
  {
    id: 'max:imm-20250815',
    type: 'immunization',
    date: '2025-08-15',
    title: 'Influenza vaccine (2025–26)',
    summary: 'Seasonal quadrivalent influenza vaccine.',
    source: MAX,
    fhirRef: 'Immunization/3301',
  },
  {
    id: 'srl:lab-20250622',
    type: 'lab',
    date: '2025-06-22',
    title: 'Lipid Panel',
    summary: 'LDL trending down toward target.',
    source: SRL,
    values: [
      { code: '18262-6', label: 'LDL cholesterol', value: 96, unit: 'mg/dL', refRange: '< 100', flag: 'normal' },
      { code: '2085-9', label: 'HDL cholesterol', value: 44, unit: 'mg/dL', refRange: '> 40', flag: 'normal' },
      { code: '2571-8', label: 'Triglycerides', value: 150, unit: 'mg/dL', refRange: '< 150', flag: 'normal' },
    ],
    documentRef: { mimeType: 'application/pdf', url: '#', label: 'Lab report (PDF)' },
    fhirRef: 'DiagnosticReport/8120',
  },
  {
    id: 'apollodx:lab-20240912',
    type: 'lab',
    date: '2024-09-12',
    title: 'HbA1c',
    summary: 'Above target — medication adherence reviewed.',
    source: APOLLO_DX,
    practitioner: drRao,
    values: [{ code: '4548-4', label: 'HbA1c', value: 6.8, unit: '%', refRange: '4.0–5.7', flag: 'high' }],
    fhirRef: 'DiagnosticReport/7740',
  },
  {
    id: 'fortis:img-20231201',
    type: 'imaging',
    date: '2023-12-01',
    title: 'Chest X-ray (PA view)',
    summary: 'Clear lung fields. No acute cardiopulmonary findings.',
    source: { system: 'Fortis Radiology', hfrId: 'IN-HFR-441002', consentArtefactId: 'CM-9f2a-7741' },
    documentRef: { mimeType: 'application/dicom', url: '#', label: 'DICOM study · report (PDF)' },
    fhirRef: 'ImagingStudy/2204',
  },
  {
    id: 'apollodx:lab-20230719',
    type: 'lab',
    date: '2023-07-19',
    title: 'HbA1c & Fasting glucose',
    summary: 'Peak glycaemia — therapy intensified.',
    source: APOLLO_DX,
    practitioner: drRao,
    values: [
      { code: '4548-4', label: 'HbA1c', value: 7.1, unit: '%', refRange: '4.0–5.7', flag: 'high' },
      { code: '1558-6', label: 'Fasting glucose', value: 134, unit: 'mg/dL', refRange: '70–100', flag: 'high' },
    ],
    fhirRef: 'DiagnosticReport/6651',
  },
  {
    id: 'fortis:dx-20221005',
    type: 'diagnosis',
    date: '2022-10-05',
    title: 'Type 2 Diabetes Mellitus',
    summary: 'New diagnosis (ICD-10 E11). Lifestyle + metformin initiated.',
    source: FORTIS,
    practitioner: drRao,
    fhirRef: 'Condition/1180',
  },
  {
    id: 'fortis:med-20221005',
    type: 'medication',
    date: '2022-10-05',
    title: 'Metformin 500 mg',
    summary: 'First-line therapy for type 2 diabetes. Twice daily with meals.',
    source: FORTIS,
    practitioner: drRao,
    medication: { name: 'Metformin', dose: '500 mg', frequency: 'Twice daily', status: 'active' },
    fhirRef: 'MedicationRequest/1182',
  },
  {
    id: 'medanta:doc-20210913',
    type: 'document',
    date: '2021-09-13',
    title: 'Discharge summary — knee arthroscopy',
    summary: 'Uneventful post-op recovery. Physiotherapy advised for 6 weeks.',
    source: MEDANTA,
    practitioner: drSingh,
    documentRef: { mimeType: 'application/pdf', url: '#', label: 'Discharge summary (PDF)' },
    fhirRef: 'DocumentReference/990',
  },
  {
    id: 'medanta:proc-20210910',
    type: 'procedure',
    date: '2021-09-10',
    title: 'Knee arthroscopy (left)',
    summary: 'Arthroscopic partial meniscectomy for grade II meniscal tear.',
    source: MEDANTA,
    practitioner: drSingh,
    fhirRef: 'Procedure/988',
  },
  {
    id: 'medanta:img-20210830',
    type: 'imaging',
    date: '2021-08-30',
    title: 'MRI — left knee',
    summary: 'Grade II tear of the posterior horn of the medial meniscus.',
    source: MEDANTA,
    documentRef: { mimeType: 'application/dicom', url: '#', label: 'DICOM study · report (PDF)' },
    fhirRef: 'ImagingStudy/975',
  },
  {
    id: 'fortis:dx-20200314',
    type: 'diagnosis',
    date: '2020-03-14',
    title: 'Essential Hypertension',
    summary: 'New diagnosis (ICD-10 I10). Antihypertensive started.',
    source: FORTIS,
    fhirRef: 'Condition/640',
  },
  {
    id: 'fortis:med-20200314',
    type: 'medication',
    date: '2020-03-14',
    title: 'Telmisartan 40 mg',
    summary: 'ARB for blood-pressure control. Once daily.',
    source: FORTIS,
    medication: { name: 'Telmisartan', dose: '40 mg', frequency: 'Once daily', status: 'active' },
    fhirRef: 'MedicationRequest/642',
  },
  {
    id: 'apolloh:proc-20140602',
    type: 'procedure',
    date: '2014-06-02',
    title: 'Appendectomy',
    summary: 'Laparoscopic appendectomy for acute appendicitis. Recovered fully.',
    source: APOLLO_H,
    practitioner: drIyer,
    fhirRef: 'Procedure/120',
  },
];

export const criticalCard: CriticalCard = {
  patient,
  asOf: '2026-06-18',
  organDonor: true,
  allergies: [
    { substance: 'Penicillin', reaction: 'Anaphylaxis', severity: 'severe' },
    { substance: 'Dust mites', reaction: 'Allergic rhinitis', severity: 'moderate' },
  ],
  conditions: ['Type 2 Diabetes Mellitus', 'Essential Hypertension'],
  medications: [
    { name: 'Metformin', dose: '500 mg', frequency: 'Twice daily' },
    { name: 'Telmisartan', dose: '40 mg', frequency: 'Once daily' },
    { name: 'Atorvastatin', dose: '10 mg', frequency: 'Once daily (night)' },
  ],
  contacts: [
    { name: 'Priya Mehta', relation: 'Spouse', phone: '+91 98xxxxxx21' },
    { name: 'Dr. Neha Rao', relation: 'Treating physician', phone: '+91 80xxxxxx40' },
  ],
};

export const diagnoses: Diagnosis[] = [
  { condition: 'Type 2 Diabetes Mellitus', status: 'active', onset: '2022-10-05', note: 'ICD-10 E11 · on metformin' },
  { condition: 'Essential Hypertension', status: 'active', onset: '2020-03-14', note: 'ICD-10 I10 · on telmisartan' },
  { condition: 'Medial meniscal tear (left)', status: 'resolved', onset: '2021-08-30', note: 'Post arthroscopy' },
  { condition: 'Acute appendicitis', status: 'resolved', onset: '2014-06-02', note: 'Post appendectomy' },
];

export const activeMedications: ActiveMedication[] = [
  { name: 'Metformin 500 mg', frequency: 'Twice daily', since: '2022-10-05', adherence: 0.94 },
  { name: 'Telmisartan 40 mg', frequency: 'Once daily', since: '2020-03-14', adherence: 0.88 },
  { name: 'Atorvastatin 10 mg', frequency: 'Once daily (night)', since: '2025-11-03', adherence: 0.79 },
];

export const labSeries: LabSeries[] = [
  {
    code: '4548-4',
    label: 'HbA1c',
    unit: '%',
    refLow: 4.0,
    refHigh: 5.7,
    points: [
      { date: '2021-07-10', value: 5.6, flag: 'normal' },
      { date: '2022-10-05', value: 6.4, flag: 'high' },
      { date: '2023-07-19', value: 7.1, flag: 'high' },
      { date: '2024-09-12', value: 6.8, flag: 'high' },
      { date: '2025-06-22', value: 6.5, flag: 'high' },
      { date: '2026-05-20', value: 6.2, flag: 'high' },
    ],
  },
  {
    code: '18262-6',
    label: 'LDL cholesterol',
    unit: 'mg/dL',
    refHigh: 100,
    points: [
      { date: '2021-07-10', value: 142, flag: 'high' },
      { date: '2022-10-05', value: 138, flag: 'high' },
      { date: '2023-07-19', value: 121, flag: 'high' },
      { date: '2024-09-12', value: 108, flag: 'high' },
      { date: '2025-06-22', value: 96, flag: 'normal' },
      { date: '2026-05-20', value: 88, flag: 'normal' },
    ],
  },
  {
    code: '1558-6',
    label: 'Fasting glucose',
    unit: 'mg/dL',
    refLow: 70,
    refHigh: 100,
    points: [
      { date: '2022-10-05', value: 128, flag: 'high' },
      { date: '2023-07-19', value: 134, flag: 'high' },
      { date: '2024-09-12', value: 118, flag: 'high' },
      { date: '2025-06-22', value: 110, flag: 'high' },
      { date: '2026-05-20', value: 104, flag: 'high' },
    ],
  },
  {
    code: '8480-6',
    label: 'Systolic BP',
    unit: 'mmHg',
    refHigh: 130,
    points: [
      { date: '2020-03-14', value: 148, flag: 'high' },
      { date: '2021-08-30', value: 142, flag: 'high' },
      { date: '2023-07-19', value: 138, flag: 'high' },
      { date: '2025-06-22', value: 132, flag: 'high' },
      { date: '2026-02-10', value: 128, flag: 'normal' },
    ],
  },
  {
    code: '29463-7',
    label: 'Weight',
    unit: 'kg',
    points: [
      { date: '2020-03-14', value: 88 },
      { date: '2022-10-05', value: 86 },
      { date: '2024-09-12', value: 83 },
      { date: '2026-02-10', value: 81 },
    ],
  },
];
