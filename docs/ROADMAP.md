# DigiHealth — Roadmap

A phased path from blueprint to a scaled, compliant platform. Each phase is shippable and
de-risks the next.

Related: [ARCHITECTURE](ARCHITECTURE.md) · [FRONTEND](FRONTEND.md) · [SECURITY-COMPLIANCE](SECURITY-COMPLIANCE.md)

---

## Phase 1 — Foundation & prototype  *(current)*

**Goal:** prove the experience and lock the contracts.

- ✅ This architecture & design document set.
- ⬜ React + Vite + TS prototype of the three v1 features (Unified Timeline, Emergency Mode,
  Doctor Dashboard) on the **typed mock-data layer**.
- ⬜ Finalize the `TimelineEvent` / `CriticalCard` / `LabSeries` contracts
  ([DATA-MODEL §5](DATA-MODEL.md#5-the-timeline-event-model)).
- ⬜ Seeded synthetic patient + provenance/consent UI affordances.
- ⬜ **Patient-Contributed Records:** upload + confidence-scored review/verify UI on simulated
  extraction, with verified items flowing to the Timeline ([PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md)).

**Exit criteria:** clickable prototype demoing all three features + document upload/review; data contracts frozen.

---

## Phase 2 — Real backend & ABDM sandbox

**Goal:** replace mock data with consented, real exchange in the ABDM **Sandbox**.

- ⬜ BFF + core services (Identity/ABHA, Consent Orchestration, Ingestion/Normalization,
  Timeline Aggregation, Emergency-Access, Document/Imaging, Audit).
- ⬜ **ABDM milestones M1 (ABHA + HPR), M2 (HFR), M3 (HIP/HIU + HIE-CM consent + FHIR exchange)**
  in the sandbox.
- ⬜ FHIR R4 ingestion + normalization against India profiles; blob/DICOM store.
- ⬜ Immutable audit log; consent artefact lifecycle (request→grant→fetch→expire→revoke→purge).
- ⬜ Swap the frontend `dataClient` from `mock/` to `http/` — **no screen changes**.
- ⬜ Real **document ingestion pipeline**: AV scan, OCR (incl. handwriting/Indic scripts), AI
  extraction, terminology mapping, review queue, traceability + audit ([PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md)).

**Exit criteria:** real consented pull from a sandbox HIP renders on the live Timeline; every
access audited.

---

## Phase 3 — Provider network & AI

**Goal:** production ABDM, real providers, and the (now real) AI summary.

- ⬜ Production ABDM credentials + onboarding real HIPs/HIUs.
- ⬜ Doctor Dashboard on live consented data; insurer claim pathway (narrow scope).
- ⬜ **AI Health Summary:** ship the simulated/rule-based provider, then swap in the
  `ClaudeSummaryProvider` (Claude API) behind the same interface
  ([FRONTEND §5](FRONTEND.md#5-deferred-ai-health-summary-simulated)).
- ⬜ Security audit + DPIA; DPO appointed; **SDF** obligations operationalized.

**Exit criteria:** real providers exchanging data in production under consent; AI summary live;
independent security review passed.

---

## Phase 4 — Scale & advanced

**Goal:** breadth, research, and population-scale value.

- ⬜ Genomics & family history (`MolecularSequence`, `FamilyMemberHistory`).
- ⬜ Anonymized research-data pipeline (de-identification + k-anonymity) for researchers.
- ⬜ Aggregate reporting for government health agencies.
- ⬜ Wearables ingestion at scale (continuous `Observation` streams).
- ⬜ Scale, reliability, and cost optimization.

---

## Non-goals (explicit)

- ❌ **Not a replacement for hospital EMRs** — DigiHealth complements systems of record, it
  doesn't replace them.
- ❌ **Not a covert central data lake** — no health data is held outside the patient's consent;
  the originating HIP remains the source of truth ([ARCHITECTURE §2](ARCHITECTURE.md#2-the-central-decision-federated-source-of-truth--consented-longitudinal-cache)).
- ❌ **No clinical decision-making / diagnosis in v1** — summaries and trends are informational,
  not diagnostic.
- ❌ **No selling of identifiable data** — researcher/government access is anonymized and
  aggregate only.

---

## Phase-at-a-glance

```mermaid
flowchart LR
    P1["Phase 1<br/>Prototype<br/>(mock data)"] --> P2["Phase 2<br/>Backend +<br/>ABDM sandbox"]
    P2 --> P3["Phase 3<br/>Providers + AI<br/>(production)"]
    P3 --> P4["Phase 4<br/>Genomics ·<br/>research · scale"]
```
