# DigiHealth — Security & Compliance

Health data is among the most sensitive categories of personal data. This document maps
DigiHealth to **India's ABDM** framework and the **DPDP Act 2023 + DPDP Rules 2025**, defines
the consent and access-control model, lists the security controls, and gives a threat model.

Related: [ARCHITECTURE](ARCHITECTURE.md) · [DATA-MODEL](DATA-MODEL.md)

> **Note:** This is an architecture-stage compliance design, not legal advice. A qualified
> privacy counsel and a security audit are required before handling real patient data.

---

## 1. ABDM alignment

DigiHealth registers on the ABDM network and plays three roles (see
[ARCHITECTURE §2](ARCHITECTURE.md#2-the-central-decision-federated-source-of-truth--consented-longitudinal-cache)):

| Role | Meaning | ABDM milestone |
|------|---------|----------------|
| **PHR app** | Patient-facing app where the person owns/views their record | — |
| **HIU** | Pulls records from other providers under consent | **M3** |
| **HIP** | Publishes records originating in DigiHealth (vitals, wearables) | **M3** |

Supporting registries: **ABHA** identity + **HPR** practitioner verification (**M1**), **HFR**
facility verification (**M2**). All gateway requests are **JWT-signed**; clinical payloads
travel as **FHIR R4 bundles** with India profiles and are encrypted in transit.

---

## 2. HIE-CM consent artefact lifecycle

Every non-emergency access to another provider's data is governed by a consent artefact issued
by the **HIE-CM (Health Information Exchange & Consent Manager)**. DigiHealth treats the
artefact as a first-class object: each cached resource is tagged with the artefact that
authorized it.

```mermaid
stateDiagram-v2
    [*] --> Requested: DigiHealth (HIU) requests consent
    Requested --> Granted: Patient approves notice
    Requested --> Denied: Patient declines
    Granted --> Active: Artefact issued (scope, purpose, expiry)
    Active --> Fetching: Pull FHIR bundles from HIP(s)
    Fetching --> Active: Cached (tagged w/ artefact + expiry)
    Active --> Expired: expiresAt reached
    Active --> Revoked: Patient revokes
    Expired --> Renewed: Patient renews
    Renewed --> Active
    Expired --> Purged: cache locked then purged
    Revoked --> Purged: cache purged + tombstoned in audit
    Denied --> [*]
    Purged --> [*]
```

**Key behaviours**
- **Scope & purpose limitation:** the artefact carries the data types, date range, purpose, and
  expiry. DigiHealth must not exceed them.
- **Expiry → lock → purge:** on expiry the derived copy is hidden; if not renewed it is purged.
- **Revocation → purge + tombstone:** revocation purges affected cached resources and records an
  immutable tombstone (who/what/when) — this is also how the DPDP **right to erasure** is
  satisfied for derived copies.

---

## 3. DPDP Act 2023 + DPDP Rules 2025 mapping

The **Digital Personal Data Protection Act, 2023** and the **DPDP Rules, 2025** (notified
**13–14 November 2025**, with an **18-month phased-compliance** window and a fully digital
**Data Protection Board of India**) define DigiHealth's obligations.

| Concept | In DigiHealth |
|---------|---------------|
| **Data Principal** | The patient — owns the record and the consent decisions. |
| **Data Fiduciary** | DigiHealth — determines purpose/means of processing; bears the duties below. |
| **Consent notice** | Clear, itemized notice before each grant: what data, why, how long, withdrawal mechanism. Mirrors the HIE-CM artefact. |
| **Purpose limitation** | Data used only for the consented purpose; the artefact scope is enforced technically. |
| **Data-principal rights** | **Access** (view full record + audit), **Correction**, **Erasure** (revocation→purge), **Grievance redressal** (in-app channel + named contact). |
| **Breach notification** | Defined runbook to notify the Data Protection Board and affected principals within the prescribed timeline. |
| **Significant Data Fiduciary (SDF)** | Given volume + sensitivity of health data, DigiHealth should plan for likely **SDF** designation: appoint a **DPO** (resident in India), conduct **DPIAs**, and undergo periodic **independent audits**. |
| **Children's data** | Verifiable parental consent for minors' accounts; no behavioural tracking/targeted ads on children. |
| **Data residency** | Health data and binaries stored in **India-region** infrastructure. |
| **Retention** | "Lifelong record" is the patient's choice; derived caches follow consent expiry. Clear retention + deletion policy per data category. |

---

## 4. Consent & access-control model

Access is **patient-owned, granular, time-bound, and purpose-scoped**. On top of consent
artefacts, DigiHealth enforces **role-based access control (RBAC)**:

| Role | Default access |
|------|----------------|
| **Patient** | Full record, full audit trail, consent management. |
| **Doctor** | Only what the patient consented (scope + date range + purpose), for the consent's lifetime. |
| **Facility (Hospital/Lab)** | Publish-as-HIP; read only under consent. |
| **Pharmacy** | Medication scope only, under consent. |
| **Insurer** | Narrow, claim-specific scope, time-boxed, explicit purpose. |
| **Researcher** | **Anonymized / de-identified** datasets only — never identifiable records. |
| **Govt health agency** | Aggregate / anonymized reporting only. |
| **Emergency responder** | **Break-glass** minimal critical dataset only (§5). |

**Principle:** consent defines *whether and what*; RBAC defines *the ceiling* for a role. The
effective permission is the **intersection** of the two, and every access is audited.

---

## 5. Emergency "break-glass" — bounded exception

Emergency Mode bypasses normal consent but is tightly constrained:

- **Minimal dataset only:** blood group, allergies, active conditions, current medications,
  emergency contacts — nothing else.
- **Read-only**, time-boxed, and **always audited** (who, when, where, what).
- **Patient pre-consents** to Emergency Mode existing and curates the critical card.
- **Post-hoc disclosure:** the patient is notified after any break-glass access.

See the flow in [ARCHITECTURE §4.3](ARCHITECTURE.md#43-emergency-break-glass-access).

---

## 6. Security controls

| Control | Approach |
|---------|----------|
| **Encryption in transit** | TLS 1.2+ everywhere; encrypted FHIR payloads over the ABDM gateway. |
| **Encryption at rest** | DB + blob store encrypted; envelope encryption with a managed KMS. |
| **Key management** | Centralized KMS, rotation, least-privilege key access, separation from data. |
| **AuthN / AuthZ** | Patient: ABHA-linked auth + MFA. Providers: HPR-verified identity. Token model in the spirit of **SMART-on-FHIR** scopes. |
| **Audit trail** | **Immutable, append-only** log of every PHI read/write, consent change, and break-glass event; tamper-evident. |
| **De-identification** | A one-way anonymization pipeline (remove direct identifiers, generalize quasi-identifiers, k-anonymity checks) for the researcher/government pathway. |
| **Network** | Private subnets for data stores; the BFF is the only audited ingress for client traffic. |
| **Data residency** | India-region storage and processing. |
| **Secure SDLC** | Dependency scanning, secrets management, code review, periodic pen-tests and DPIAs. |

---

## 7. Threat model (STRIDE)

| # | Threat (STRIDE) | Scenario | Mitigation |
|---|-----------------|----------|------------|
| 1 | **Tampering** | Record altered in transit or at rest | TLS + payload encryption; signed bundles; integrity hashes; immutable audit |
| 2 | **Spoofing / consent forgery** | Forged consent artefact to pull records | Artefacts issued/verified by HIE-CM; JWT-signed gateway requests; HFR/HPR trust check |
| 3 | **Elevation / break-glass abuse** | Responder over-uses emergency access | Minimal dataset, read-only, rate-limited, patient post-notification, full audit + anomaly alerts |
| 4 | **Information disclosure (insider)** | Staff/admin reads PHI without cause | RBAC least-privilege; no standing PHI access for ops; every read audited + reviewed |
| 5 | **Information disclosure (re-identification)** | "Anonymized" research data re-identified | De-identification pipeline + k-anonymity; aggregate-only release; researcher agreements |
| 6 | **Information disclosure (blob leak)** | Misconfigured object store exposes DICOM/PDFs | Private buckets, encryption, short-lived signed URLs via the Document service, access logging |
| 7 | **Repudiation** | Actor denies an access/change | Immutable, tamper-evident audit tied to verified identity |
| 8 | **Denial of service** | Gateway/API flooded | Rate-limiting at BFF, quotas, autoscaling, circuit breakers on ABDM calls |
| 9 | **Tampering / malware (uploads)** | Weaponized or decompression-bomb file uploaded by a patient | AV scan + strict type/size/page caps before any processing; sandboxed, network-isolated extraction workers; original stored encrypted |
| 10 | **Elevation via prompt injection** | Adversarial text inside an uploaded document tries to steer the AI extractor | OCR text treated as data, not instructions; constrained, schema-validated extraction; extractor only proposes candidates a **human must verify** before commit |
| 11 | **Over-trust of unverified data** | Patient-asserted value acted on as if clinically confirmed | Hard verification gate; "asserted vs verified" surfaced everywhere; Emergency Mode prioritizes verified data |

> Threats 9–11 concern **patient-contributed uploads** — untrusted, attacker-controllable
> input. Full handling (validation, sandboxing, traceability, audit) is in
> [PATIENT-CONTRIBUTED-RECORDS.md §7–§9](PATIENT-CONTRIBUTED-RECORDS.md#7-security-considerations).

---

### Next

- The system these controls protect → [ARCHITECTURE.md](ARCHITECTURE.md)
- What data is governed → [DATA-MODEL.md](DATA-MODEL.md)
- How the patient experiences consent + emergency in the UI → [FRONTEND.md](FRONTEND.md)
