# DigiHealth — Data Model

How DigiHealth represents a person's health record: the core entities, how every data source
in the brief maps to **FHIR R4** (and ABDM record types), the identity anchor, the
terminologies used, and the normalized **timeline-event** shape that the Unified Timeline
renders.

Related: [ARCHITECTURE](ARCHITECTURE.md) · [SECURITY-COMPLIANCE](SECURITY-COMPLIANCE.md)

---

## 1. Core entities

DigiHealth's model is FHIR-native: entities are FHIR R4 resources, related through references.

```mermaid
erDiagram
    PATIENT ||--o{ ENCOUNTER : has
    PATIENT ||--o{ CONDITION : has
    PATIENT ||--o{ OBSERVATION : has
    PATIENT ||--o{ ALLERGYINTOLERANCE : has
    PATIENT ||--o{ MEDICATIONREQUEST : has
    PATIENT ||--o{ MEDICATIONSTATEMENT : has
    PATIENT ||--o{ PROCEDURE : has
    PATIENT ||--o{ DIAGNOSTICREPORT : has
    PATIENT ||--o{ IMAGINGSTUDY : has
    PATIENT ||--o{ IMMUNIZATION : has
    PATIENT ||--o{ DOCUMENTREFERENCE : has
    PATIENT ||--o{ CONSENT : grants
    PATIENT ||--o{ AUDITEVENT : subject_of

    PRACTITIONER ||--o{ ENCOUNTER : performs
    ORGANIZATION ||--o{ ENCOUNTER : hosts
    ENCOUNTER ||--o{ CONDITION : documents
    ENCOUNTER ||--o{ PROCEDURE : includes
    ENCOUNTER ||--o{ DIAGNOSTICREPORT : orders
    DIAGNOSTICREPORT ||--o{ OBSERVATION : contains
    DIAGNOSTICREPORT ||--o| IMAGINGSTUDY : references
    MEDICATIONREQUEST ||--o{ MEDICATIONDISPENSE : fulfilled_by
    DOCUMENTREFERENCE ||--o| IMAGINGSTUDY : points_to

    PATIENT {
        string abhaNumber "14-digit anchor"
        string abhaAddress "name@abdm"
        string internalId
        date birthDate
        string gender
        string bloodGroup
    }
    CONSENT {
        string artefactId
        string purpose
        datetime grantedAt
        datetime expiresAt
        string status "active|expired|revoked"
    }
    AUDITEVENT {
        string actor
        string action
        datetime occurredAt
        string outcome
    }
```

> The diagram shows the spine; FHIR resources carry many more elements. We persist the full
> resource and project the subset the UI needs.

---

## 2. Data-source → FHIR R4 mapping

Every source named in the brief, mapped to the FHIR resource(s) we store and the ABDM record
type it travels as on the network.

| Brief data source | FHIR R4 resource(s) | ABDM record type |
|---|---|---|
| **Clinical** | | |
| Hospital records / OP consultation | `Encounter`, `Composition` (OPConsultation), `Condition` | OPConsultation |
| Discharge summaries | `Composition` (DischargeSummary), `Encounter`, `Condition` | DischargeSummary |
| Surgery records | `Procedure`, `Encounter` | OPConsultation / DischargeSummary |
| **Diagnostic** | | |
| Blood tests | `Observation` (laboratory), `DiagnosticReport` | DiagnosticReport |
| Imaging reports (MRI / CT) | `ImagingStudy`, `DiagnosticReport`, `DocumentReference` → DICOM | DiagnosticReport |
| ECG | `Observation` / `DiagnosticReport` (+ `Media`) | DiagnosticReport |
| **Medication** | | |
| Prescriptions | `MedicationRequest`, `Composition` (Prescription) | Prescription |
| Pharmacy purchases | `MedicationDispense` | — |
| Drug adherence | `MedicationStatement` | — |
| **Personal health** | | |
| Height / Weight / BP | `Observation` (vital-signs profile) | WellnessRecord |
| Allergies | `AllergyIntolerance` | — |
| **Genomics (future)** | | |
| Genetic tests | `MolecularSequence`, `DiagnosticReport` (genetics) | (future) |
| Family medical history | `FamilyMemberHistory` | (future) |
| **Supporting** | | |
| Immunizations | `Immunization` | ImmunizationRecord |
| **Patient-uploaded documents** | `DocumentReference` (original) + `Provenance` + extracted resources (`Observation`/`Condition`/`MedicationStatement`/`AllergyIntolerance`/…) | HealthDocumentRecord |
| Invoices / billing | `Invoice` | Invoice |

> **Patient-contributed records** (uploaded PDFs/scans/photos) are a first-class **secondary
> source**. The original is stored as a `DocumentReference`; OCR + AI extraction produces
> candidate resources that are committed only after **human verification**. The full pipeline,
> entities (`UploadedDocument`, `ExtractionJob`, `ExtractedItem`, `Verification`), and FHIR
> mapping live in [PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md).

**Coverage check:** every Clinical, Diagnostic, Medication, Personal-health, and Genomics
item from the brief appears above. Adherence and pharmacy purchases (`MedicationStatement` /
`MedicationDispense`) have no ABDM record type today — they enter via DigiHealth-as-HIP and
wearable/pharmacy integrations.

---

## 3. Identity model

- **Patient anchor:** the **ABHA Number** (14-digit) plus the human-readable **ABHA Address**
  (`name@abdm`). All cached resources reference an internal patient id that maps 1:1 to the
  ABHA number.
- **Provider identity:**
  - **Practitioners** verified against the **HPR** (Healthcare Professionals Registry) →
    DigiHealth integration milestone **M1**.
  - **Facilities** verified against the **HFR** (Health Facility Registry) → milestone **M2**.
  - HFR/HPR ids travel in record metadata and are the "unit of trust" for facility- and
    practitioner-level operations.
- **Provenance:** every cached resource keeps `meta.source` (which HIP it came from) and the
  consent artefact id under which it was fetched, so we can always answer *"where did this come
  from and under what consent?"* — and purge precisely on revocation.

---

## 4. Terminologies & coding

| Domain | Code system |
|--------|-------------|
| Clinical findings / problems | **SNOMED CT** |
| Lab observations | **LOINC** |
| Diagnoses / billing | **ICD-10**, migrating toward **ICD-11** |
| Medications | India drug coding (per ABDM guidance); RxNorm where applicable for interoperability |
| Imaging | **DICOM** SOP / modality codes |
| Vital signs | LOINC vital-signs codes (FHIR vital-signs profile) |

Coded values are stored as FHIR `CodeableConcept` (system + code + display) so the UI can show
a friendly label while preserving the machine code for trends, dedup, and analytics.

---

## 5. The timeline-event model

The Unified Timeline does not render raw FHIR. Each relevant resource is **projected** into a
small, denormalized, UI-friendly `TimelineEvent` shape. This is also the contract the v1 React
prototype codes against (see [FRONTEND.md](FRONTEND.md)) and what the BFF later emits.

```ts
type TimelineEventType =
  | 'encounter' | 'diagnosis' | 'lab' | 'imaging'
  | 'medication' | 'procedure' | 'vital' | 'immunization' | 'document';

interface TimelineEvent {
  id: string;                 // stable: `${source}:${sourceId}`
  type: TimelineEventType;
  date: string;               // ISO clinical date (sort key)
  title: string;              // e.g. "Complete Blood Count"
  summary: string;            // one-line human summary
  source: {                   // provenance
    system: string;           // HIP / facility name
    hfrId?: string;
    consentArtefactId?: string;
  };
  practitioner?: { name: string; hprId?: string };
  // type-specific payloads, all optional:
  values?: Array<{ code: string; label: string; value: number | string; unit?: string; refRange?: string; flag?: 'low' | 'normal' | 'high' }>;
  medication?: { name: string; dose?: string; frequency?: string; status?: 'active' | 'stopped' };
  documentRef?: { mimeType: string; url: string };   // pointer to blob (PDF/DICOM)
  fhirRef: string;            // back-pointer to the full FHIR resource
  contributed?: {             // present iff patient-uploaded (traceability + trust)
    documentId: string;       // original uploaded document
    documentName: string;
    confidence: number;       // 0..1 overall extraction confidence
    status: 'verified' | 'edited' | 'provider-verified';
  };
}
```

**How each resource projects** (representative):

| FHIR resource | → `type` | Notable fields populated |
|---|---|---|
| `Encounter` | `encounter` | title=reason, practitioner, source |
| `Condition` | `diagnosis` | title=condition, summary=status/onset |
| `Observation` (lab) / `DiagnosticReport` | `lab` | `values[]` with refRange + flag (drives trend charts) |
| `ImagingStudy` / imaging `DiagnosticReport` | `imaging` | `documentRef` → DICOM/PDF |
| `MedicationRequest` / `MedicationStatement` | `medication` | `medication{ name, dose, frequency, status }` |
| `Procedure` | `procedure` | title=procedure, date |
| `Observation` (vital) | `vital` | `values[]` (height/weight/BP) |
| `Immunization` | `immunization` | title=vaccine, date |
| `DocumentReference` | `document` | `documentRef` |

The `values[]` array is the key to the **Doctor Dashboard lab-trend charts** and the timeline
**sparklines**: a series of `(date, value, refRange, flag)` for a given LOINC code renders
directly as a trend.

The **Emergency critical card** is *not* a timeline event — it's a derived snapshot (blood
group from `Patient`, allergies from `AllergyIntolerance`, active conditions from `Condition`,
active meds from `MedicationStatement`, contacts from `Patient.contact`). See
[ARCHITECTURE §4.3](ARCHITECTURE.md#43-emergency-break-glass-access).

---

### Next

- How consent, access control, and DPDP duties protect all of the above → [SECURITY-COMPLIANCE.md](SECURITY-COMPLIANCE.md)
- How the timeline-event shape is consumed by the UI → [FRONTEND.md](FRONTEND.md)
