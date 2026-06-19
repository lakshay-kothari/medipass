# MediPass — Lifelong Digital Health Passport

> A patient-owned platform that consolidates a person's lifelong medical history into a
> single, secure, consented longitudinal record — accessible to the patient and, with
> consent, to their healthcare providers.

---

## Status

> **🧪 Brainstorming & early prototype — work in progress.**
> This project is in active exploration. The architecture is documented, and a React
> prototype of the core features exists. Nothing here is production-ready.

| Layer | State |
|-------|-------|
| Architecture & design docs | ✅ Complete |
| React/Vite/TS prototype (mock data) | ✅ Working — `digihealth-web/` |
| Patient-contributed records pipeline | ✅ In prototype |
| Real backend / ABDM integration | 🔲 Not started |
| Production deployment | 🔲 Not started |

---

## The problem

An individual's medical history is fragmented across hospitals, clinics, diagnostic labs,
pharmacies, insurers, wearables, and paper documents. No single party holds a complete
**longitudinal** record. The result: duplicated tests, delayed diagnoses, broken continuity
of care, and avoidable cost.

## The outcome we want

One **consented longitudinal health record** per person — a "health passport" — that the
patient owns and controls, that providers can read (with consent) at the point of care, and
that an emergency responder can glance at when seconds matter.

---

## Users

| Tier | Users |
|------|-------|
| **Primary** | Patients · Doctors · Hospitals · Diagnostic centres · Pharmacies |
| **Secondary** | Insurance companies · Researchers (anonymized data) · Government health agencies · Emergency responders |

## v1 scope

Three patient-and-provider-facing features are in the current prototype:

1. **Unified Timeline** — chronological health history across all sources.
2. **Emergency Mode** — instant, glanceable critical data (blood group, allergies, conditions, current meds, contacts).
3. **Doctor Dashboard** — previous diagnoses, lab-value trends, current medications.
4. **Patient-Contributed Records** — upload PDFs/scans, AI-assisted extraction, human-verified before committing to the record.

> **AI Health Summary is deferred** to a later phase. When first introduced it will be a
> **simulated / rule-based** summary, with a clean seam to swap in a real model (Claude API)
> later. See [ROADMAP](docs/ROADMAP.md).

## Stack

`React + Vite + TypeScript + Tailwind` (client-side SPA) on a typed, FHIR-shaped mock-data
layer. A real backend is a drop-in for a later phase.

```bash
cd digihealth-web
npm install
npm run dev        # http://localhost:5173
```

## Compliance target

🇮🇳 **India** — built around **ABDM / ABHA** identity, the **HIE-CM** consent framework,
**FHIR R4** (NRCeS / ABDM India profiles), and the **DPDP Act 2023 + DPDP Rules 2025**.

---

## Documentation index

| Document | What's in it |
|----------|--------------|
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System context, the federated-vs-consolidated reconciliation, container architecture, data flows, integration standards, tech rationale |
| [docs/DATA-MODEL.md](docs/DATA-MODEL.md) | Entity model, full data-source → FHIR R4 mapping, identity model, terminologies, the timeline-event shape |
| [docs/SECURITY-COMPLIANCE.md](docs/SECURITY-COMPLIANCE.md) | ABDM roles, HIE-CM consent lifecycle, DPDP Act/Rules mapping, access-control model, security controls, threat model |
| [docs/PATIENT-CONTRIBUTED-RECORDS.md](docs/PATIENT-CONTRIBUTED-RECORDS.md) | Document upload + OCR/AI extraction pipeline, confidence-scored human review, traceability, security, audit, future enhancements |
| [docs/FRONTEND.md](docs/FRONTEND.md) | React/Vite/TS structure, mock-data strategy, designs for the three v1 features, deferred AI summary seam |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Phase 1–4 roadmap and explicit non-goals |

---

## Guiding principles

- **The patient owns the record.** Access by anyone else is consent-gated and audited.
- **Federated source of truth, consented local copy.** ABDM keeps records with their
  originating providers; MediPass assembles a *consented* longitudinal cache on top — it is
  not a covert central data lake. See [ARCHITECTURE](docs/ARCHITECTURE.md).
- **Patients can contribute their own history.** Much historical data arrives as PDFs, scans,
  and photos — uploaded, extracted (OCR + AI), and added to the record only after human
  verification. A first-class secondary source. See [docs/PATIENT-CONTRIBUTED-RECORDS.md](docs/PATIENT-CONTRIBUTED-RECORDS.md).
- **Standards over silos.** FHIR R4 and DICOM everywhere; no proprietary lock-in.
- **Privacy by design.** Encryption, least-privilege access, immutable audit, India data
  residency — baked in, not bolted on.
