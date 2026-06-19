# DigiHealth — System Architecture

This is the hub document. It covers the system context, the central design decision
(federated source of truth vs. consolidated record), the container/component architecture,
the key data flows, integration standards, and technology rationale.

Related docs: [DATA-MODEL](DATA-MODEL.md) · [SECURITY-COMPLIANCE](SECURITY-COMPLIANCE.md) ·
[FRONTEND](FRONTEND.md) · [ROADMAP](ROADMAP.md)

---

## 1. System context

DigiHealth sits between the **patient**, the **providers** who create and consume records,
and the **ABDM network** (India's federated digital-health infrastructure) that brokers
identity and consent.

```mermaid
flowchart TB
    subgraph Primary["Primary users"]
        PT["👤 Patient<br/>(owns the record)"]
        DR["🩺 Doctor"]
        HOSP["🏥 Hospital"]
        LAB["🔬 Diagnostic centre"]
        PHARM["💊 Pharmacy"]
    end

    subgraph Secondary["Secondary users"]
        INS["🏦 Insurer"]
        RES["🔭 Researcher<br/>(anonymized)"]
        GOV["🏛️ Govt health agency"]
        ER["🚑 Emergency responder"]
    end

    DH["💚 DigiHealth Platform<br/>PHR + HIP/HIU"]

    subgraph ABDM["ABDM network (federated)"]
        CM["HIE-CM<br/>Consent Manager"]
        HFR["HFR<br/>Facility Registry"]
        HPR["HPR<br/>Professionals Registry"]
        ABHA["ABHA<br/>Health ID"]
    end

    PT -->|owns, views, grants consent| DH
    DR -->|consented access| DH
    HOSP -->|publishes records as HIP| DH
    LAB -->|publishes reports as HIP| DH
    PHARM -->|dispense data| DH
    INS -->|consented claims data| DH
    RES -->|anonymized datasets| DH
    GOV -->|aggregate reporting| DH
    ER -->|break-glass emergency view| DH

    DH <-->|consent requests / grants| CM
    DH <-->|verify facilities| HFR
    DH <-->|verify practitioners| HPR
    DH <-->|link identity| ABHA
```

**Reading it:** the patient is the centre of gravity — everyone else reaches the record
*through DigiHealth*, and almost every arrow into the platform is gated by a consent artefact
issued by the ABDM Consent Manager (the emergency responder being the bounded exception; see
§4).

---

## 2. The central decision: federated source of truth + consented longitudinal cache

The brief asks to "consolidate **all** medical information into a single secure platform."
Taken literally that implies a central data lake. But India's ABDM is **deliberately
federated**: records stay with the originating Health Information Providers (HIPs) and are
exchanged **on demand, under patient consent**, via the HIE-CM. ABDM does not host a central
clinical record.

DigiHealth reconciles the two by playing **three roles at once**:

- **PHR application** — the patient's front door, where they own and view their record.
- **HIU (Health Information User)** — requests and pulls records from other providers (with consent).
- **HIP (Health Information Provider)** — publishes records that *originate* in DigiHealth
  (e.g. patient-entered vitals, wearable data) back into the network.

On this footing, DigiHealth builds a **consented longitudinal cache**: when the patient grants
consent, DigiHealth fetches the relevant FHIR bundles, normalizes them, and stores a copy that
powers the Unified Timeline instantly — without a round-trip to every HIP on every page load.

### Trade-offs this creates (and how we handle them)

| Concern | Decision |
|---------|----------|
| **Freshness** | Cache is a snapshot. We re-pull on a consent's defined frequency, and show "as of" timestamps. Real-time needs (e.g. an active admission) trigger an on-demand fetch. |
| **Storage / duplication** | We store normalized FHIR + pointers to large binaries (DICOM, PDFs) in a blob store, not the binaries inline. |
| **Consent expiry** | Each cached resource is tagged with its consent artefact and expiry. On expiry the data is locked/hidden pending renewal. |
| **Consent revocation** | Revocation triggers a **purge** of the affected cached resources (and a tombstone in the audit log). This is also the mechanism behind the patient's DPDP "right to erasure" for derived copies. |
| **Source of truth** | The originating HIP always remains authoritative. Our cache is explicitly a *derived* copy, never presented as the legal master record. |

See [SECURITY-COMPLIANCE.md](SECURITY-COMPLIANCE.md) for the consent artefact lifecycle that
makes this safe.

---

## 3. Container / component architecture

```mermaid
flowchart TB
    subgraph Client["Client tier"]
        SPA["React + Vite + TS SPA<br/>(Patient app · Doctor Dashboard · Emergency Mode)"]
    end

    subgraph Edge["Edge"]
        BFF["BFF / API Gateway<br/>(auth, rate-limit, aggregation)"]
    end

    subgraph Services["Core services"]
        ID["Identity & ABHA Linking"]
        CONSENT["Consent Orchestration<br/>(HIE-CM client)"]
        INGEST["Record Ingestion &<br/>FHIR Normalization"]
        TIMELINE["Timeline Aggregation"]
        EMERG["Emergency-Access Service<br/>(break-glass)"]
        DOCS["Document & Imaging Service<br/>(DICOMweb)"]
        EXTRACT["Doc Ingestion & Extraction<br/>(OCR + AI · human review)"]
        AUDIT["Audit Service<br/>(immutable log)"]
    end

    subgraph Data["Data stores"]
        FHIRDB[("FHIR-shaped<br/>operational DB")]
        BLOB[("Blob / object store<br/>PDFs, DICOM")]
        AUDITDB[("Append-only<br/>audit store")]
        SEARCH[("Search / index")]
    end

    EXT["ABDM Gateway · HIPs · HPR · HFR"]

    SPA --> BFF
    BFF --> ID & CONSENT & TIMELINE & EMERG & DOCS & EXTRACT
    CONSENT <--> EXT
    INGEST <--> EXT
    EXTRACT --> FHIRDB & BLOB & SEARCH
    EXTRACT --> AUDIT
    INGEST --> FHIRDB & BLOB & SEARCH
    TIMELINE --> FHIRDB & SEARCH
    EMERG --> FHIRDB
    DOCS --> BLOB
    ID <--> EXT
    ID --> AUDIT
    CONSENT --> AUDIT
    EMERG --> AUDIT
    INGEST --> AUDIT
    AUDIT --> AUDITDB
```

**Notes**
- The **BFF** is a backend-for-frontend: it composes service responses into view-models the
  SPA can render directly, and is the single audited choke-point for client access.
- **Consent Orchestration** and **Record Ingestion** are the two services that talk to the
  ABDM Gateway; everything else works off the local normalized store.
- **Every** service that touches PHI writes to the **Audit Service** — there is no read or
  write of health data that isn't logged.
- **Doc Ingestion & Extraction** handles **patient-contributed records** — uploaded PDFs/scans
  run through OCR + AI extraction and a human review/verification gate before anything is
  committed. It is a first-class *secondary* data source alongside the ABDM HIPs. Full design in
  [PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md).
- For v1 (the React prototype), only the SPA is built; it runs on a typed mock-data layer
  shaped exactly like the BFF view-models, so the services slot in later. See
  [FRONTEND.md](FRONTEND.md).

---

## 4. Key data flows

### 4.1 Record ingestion via ABDM consent

```mermaid
sequenceDiagram
    actor PT as Patient
    participant DH as DigiHealth (HIU)
    participant CM as HIE-CM (Consent Manager)
    participant HIP as HIP (Hospital/Lab)
    participant N as Ingestion/Normalizer
    participant DB as FHIR cache

    PT->>DH: "Link my records"
    DH->>CM: Consent request (scope, purpose, date range, expiry)
    CM->>PT: Consent notice (approve / deny)
    PT-->>CM: Approve (signed grant)
    CM-->>DH: Consent artefact (id + scope)
    DH->>HIP: Health-information request (JWT-signed, artefact id)
    HIP-->>DH: FHIR R4 Bundle (encrypted)
    DH->>N: Decrypt + validate against India FHIR profiles
    N->>DB: Upsert normalized resources (tagged w/ artefact + expiry)
    N-->>DH: Done
    DH-->>PT: New records now visible on Timeline
```

### 4.2 Unified Timeline assembly

Heterogeneous resources are projected into a single normalized **timeline-event** shape (see
[DATA-MODEL.md](DATA-MODEL.md)), deduplicated, and sorted.

```mermaid
flowchart LR
    A["Encounters"] --> P["Project to<br/>timeline-event"]
    B["DiagnosticReports<br/>+ Observations"] --> P
    C["MedicationRequests<br/>/ Dispenses"] --> P
    D["Procedures"] --> P
    E["DocumentReferences<br/>(PDF/DICOM)"] --> P
    F["Vitals / wearables"] --> P
    P --> DEDUP["Dedupe<br/>(source + id + hash)"]
    DEDUP --> SORT["Sort by clinical date<br/>desc"]
    SORT --> GROUP["Group by day / episode"]
    GROUP --> FEED["Unified Timeline feed"]
```

**Dedup matters:** the same lab result can arrive via the lab (HIP) *and* the hospital that
ordered it. Events are keyed on `(source system, source id)` with a content hash fallback so
the patient sees one entry, with both provenance links attached.

### 4.3 Emergency "break-glass" access

Emergency Mode is the one path that is *not* a normal consent grant. It exposes only a **minimal
critical dataset** and is heavily bounded and audited.

```mermaid
sequenceDiagram
    actor ER as Emergency Responder
    participant DH as DigiHealth
    participant POL as Emergency-Access Policy
    participant DB as FHIR cache
    participant AUD as Audit

    ER->>DH: Scan patient QR / enter ABHA + break-glass
    DH->>POL: Authorize (verified responder? minimal scope?)
    POL-->>DH: Grant: blood group, allergies, conditions, current meds, contacts
    DH->>DB: Read ONLY the critical-dataset fields
    DB-->>DH: Critical card
    DH->>AUD: Log break-glass (who, when, what, where) — immutable
    DH-->>ER: Emergency critical card (read-only)
    Note over DH,AUD: Patient is notified after the fact; full record stays sealed.
```

The patient pre-consents to the *existence* of Emergency Mode and chooses what goes on the
critical card. The break-glass event is always disclosed to the patient afterward.

---

## 5. Integration standards

| Concern | Standard / mechanism |
|---------|----------------------|
| Clinical data exchange | **FHIR R4** REST + Bundles, using **NRCeS / ABDM India profiles** |
| Identity | **ABHA** number (14-digit) + ABHA address (`name@abdm`) |
| Consent | **ABDM HIE-CM** consent artefacts (ABDM integration milestone **M3**) |
| Facility / practitioner trust | **HFR** (facilities) and **HPR** (professionals) registries (milestones **M2 / M1**) |
| Imaging | **DICOM / DICOMweb**; referenced from FHIR `ImagingStudy` + `DocumentReference` |
| Documents | FHIR `DocumentReference` pointing at the blob store (PDFs, scans) |
| Vitals & wearables | FHIR `Observation` (vital-signs profile), ingested as DigiHealth-as-HIP |
| Patient-contributed docs | Original as FHIR `DocumentReference` + `Provenance`; extracted resources tagged `patient-asserted` → `verified`. See [PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md) |
| Request security | JWT-signed requests to the ABDM Gateway; encrypted payloads |

Large binaries (DICOM series, scanned PDFs) are **never** inlined into FHIR resources — the
resource holds metadata + a pointer; bytes live in the blob store and are served via the
Document & Imaging service.

---

## 6. Technology choices & rationale

| Layer | Choice | Why |
|-------|--------|-----|
| **Frontend** | React + Vite + TypeScript + Tailwind | Fast DX, type-safety across the FHIR-derived view-models, large hiring pool; Vite keeps the prototype lightweight. Detail in [FRONTEND.md](FRONTEND.md). |
| **Client↔server** | BFF / API gateway | One audited choke-point; lets the SPA stay thin and lets us shape view-models without leaking FHIR complexity to the UI. |
| **Services** | Domain services (later phase) | Separable consent / ingestion / timeline / emergency concerns; the two ABDM-facing services are isolated so the network contract is contained. Language kept open (Node or Java/Python with a mature FHIR library) — decided in Phase 2. |
| **Operational store** | FHIR-shaped DB | Store what we exchange; minimizes normalization drift. Can be a FHIR server (e.g. HAPI-style) or a relational store with FHIR-mapped tables. |
| **Binaries** | Blob / object store (India region) | Cheap, scalable, keeps PHI binaries out of the relational store; data-residency-friendly. |
| **Audit** | Append-only / immutable store | Required for DPDP accountability and break-glass disclosure; must be tamper-evident. |
| **Search** | Index over normalized resources | Powers timeline filtering and the Doctor Dashboard trend queries. |

Every choice is checked against the compliance posture in
[SECURITY-COMPLIANCE.md](SECURITY-COMPLIANCE.md) — notably India data residency, encryption,
and immutable audit.

---

### Next

- Entities and the FHIR mapping → [DATA-MODEL.md](DATA-MODEL.md)
- Consent lifecycle, DPDP duties, threat model → [SECURITY-COMPLIANCE.md](SECURITY-COMPLIANCE.md)
- The v1 React prototype → [FRONTEND.md](FRONTEND.md)
- Phasing → [ROADMAP.md](ROADMAP.md)
