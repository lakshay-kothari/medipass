# DigiHealth — Frontend Design (v1 prototype)

The recommended frontend for the first build: a **React + Vite + TypeScript + Tailwind** SPA
that runs entirely on a **typed mock-data layer** shaped like the future BFF view-models, so a
real backend drops in later without touching the UI.

v1 features: **Unified Timeline**, **Emergency Mode**, **Doctor Dashboard**. The
**AI Health Summary** is designed-for but **deferred** (simulated/rule-based — see §5).

Related: [ARCHITECTURE](ARCHITECTURE.md) · [DATA-MODEL](DATA-MODEL.md)

---

## 1. Stack & project structure

| Concern | Choice |
|---------|--------|
| Build / dev | **Vite** (fast HMR, lean output) |
| Language | **TypeScript** (shares types with the FHIR-derived `TimelineEvent` model) |
| UI | **React** + **Tailwind CSS** |
| Routing | React Router (patient app, doctor dashboard, emergency view as routes) |
| Data fetching | A thin `dataClient` abstraction (returns mock data in v1; swaps to `fetch` against the BFF later) |
| State | Local state + React Query–style caching layer around `dataClient` |
| Charts | A lightweight charting lib (e.g. Recharts) for lab-trend lines + sparklines |

```
digihealth-web/
├── src/
│   ├── types/            # TimelineEvent, CriticalCard, Patient, LabSeries (mirrors DATA-MODEL §5)
│   ├── data/
│   │   ├── dataClient.ts # interface: getTimeline(), getCriticalCard(), getLabSeries(), ...
│   │   ├── mock/         # seeded synthetic patient fixtures (typed)
│   │   └── http/         # (later) real BFF implementation of the same interface
│   ├── features/
│   │   ├── timeline/     # Unified Timeline
│   │   ├── emergency/    # Emergency Mode
│   │   ├── doctor/       # Doctor Dashboard
│   │   └── summary/      # (deferred) AI Health Summary — simulated
│   ├── components/       # shared UI (EventCard, TrendChart, Sparkline, ConsentBadge, ...)
│   ├── routes.tsx
│   └── main.tsx
└── index.html
```

**The seam that makes this future-proof:** every screen reads through `dataClient`, whose
interface returns the exact view-models the BFF will emit. v1 ships the `mock/` implementation;
Phase 2 ships the `http/` implementation. **No screen code changes.**

---

## 2. Mock-data strategy

- One **seeded synthetic patient** with a realistic multi-year history: a few hospital
  encounters, a chronic condition (e.g. hypertension), recurring labs (CBC, lipid panel,
  HbA1c) so trends render, an imaging study, several prescriptions, allergies, and vitals.
- Fixtures are **typed** to the `TimelineEvent` / `CriticalCard` / `LabSeries` shapes from
  [DATA-MODEL §5](DATA-MODEL.md#5-the-timeline-event-model) — so the compiler guarantees the
  mock matches the contract the backend must later honour.
- No real PHI. Clearly labelled synthetic data.

---

## 3. v1 feature designs

### 3.1 Unified Timeline

A single chronological feed of the patient's whole history.

- **Layout:** reverse-chronological list, grouped by day/episode, infinite scroll.
- **Each event card:** type icon, title, one-line summary, date, source/provenance badge
  (which HIP + consent), and a chevron to a detail drawer.
- **Filters:** by type (encounter/lab/imaging/medication/…), date range, and provider.
- **Lab sparklines:** for a recurring lab code, a small inline sparkline shows the trend right
  on the card; tapping opens the full trend.
- **Detail drawer:** full values with reference ranges + high/low flags, document preview
  (PDF/DICOM thumbnail) where present, and a "view source" provenance link.
- **Components:** `TimelineFeed`, `EventCard`, `TimelineFilters`, `Sparkline`, `EventDetailDrawer`.

### 3.2 Emergency Mode

The glanceable, life-saving view — optimized for speed and legibility.

- **Access:** a prominent always-reachable entry (lock-screen-style); in production this is the
  audited break-glass path ([ARCHITECTURE §4.3](ARCHITECTURE.md#43-emergency-break-glass-access)).
- **The critical card** (large, high-contrast):
  - 🩸 **Blood group**
  - ⚠️ **Allergies** (severity-ranked)
  - 🫀 **Active conditions**
  - 💊 **Current medications**
  - 📞 **Emergency contacts**
- **Design intent:** readable at arm's length, minimal taps, no scrolling for the essentials,
  works one-handed. Shows an "as of" date and a clear "emergency access is logged" notice.
- **Components:** `EmergencyCard`, `CriticalField`, `AllergyChip`, `EmergencyAccessNotice`.

### 3.3 Doctor Dashboard

The provider's point-of-care view of a consented patient.

- **Patient snapshot header:** name, age/sex, ABHA, blood group, key allergies, active problems.
- **Previous diagnoses:** condition list with onset/status.
- **Lab-value trend charts:** the headline feature — pick a lab code (e.g. HbA1c, LDL) and see a
  line chart over time with reference-range bands and flagged out-of-range points. Driven by the
  `values[]` series from the timeline-event model.
- **Current medications:** active meds with dose/frequency and adherence signal where available.
- **Recent documents:** quick access to latest discharge summary / imaging report.
- **Consent context:** a banner showing the scope/expiry of the consent under which the doctor
  is viewing — reinforcing purpose limitation.
- **Components:** `PatientSnapshot`, `DiagnosisList`, `TrendChart`, `MedicationTable`,
  `RecentDocuments`, `ConsentBanner`.

---

### 3.4 Patient-Contributed Records (upload + review)

Lets the patient add historical documents and review what the pipeline extracted before it
enters the record. Full system design: [PATIENT-CONTRIBUTED-RECORDS.md](PATIENT-CONTRIBUTED-RECORDS.md).

- **Upload:** a dropzone accepting PDF/image/scan; on drop, a staged **extraction pipeline**
  visual runs (uploaded → scanning/OCR → AI extraction → ready for review).
- **Document list:** uploaded documents with kind, status, and a pending-review count.
- **Review:** extracted items grouped by target type, each with a **confidence meter** and
  **Verify / Edit / Reject** actions; low-confidence and safety-critical items are flagged.
  A "commit verified to record" action promotes the document's items.
- **Integration:** verified items appear on the **Unified Timeline** with a distinct
  "patient-contributed" provenance badge + verification state, and a link back to the original
  document (traceability). The same items fan out to profile / Doctor Dashboard / Emergency /
  Summary.
- **Components:** `UploadsPage`, `Dropzone`, `ExtractionPipeline`, `DocumentCard`,
  `ConfidenceMeter`, `ReviewItem`.

## 4. Cross-cutting UI concerns

- **Provenance everywhere:** every clinical value shows where it came from (source HIP) — trust
  is a feature.
- **Consent visibility:** consent badges/banners make it obvious *who can see what, and until
  when*.
- **Accessibility:** high contrast, large tap targets (critical for Emergency Mode), keyboard
  navigation, screen-reader labels.
- **Responsive:** Emergency Mode is mobile-first; Doctor Dashboard is desktop-first.

---

## 5. Deferred: AI Health Summary (simulated)

Designed for now, built later — and when first built it is **simulated / rule-based**, not a
live model call.

- **What it produces:** a concise summary of **diseases, allergies, surgeries, current
  medications, and risk factors**, derived from the same mock/`dataClient` data.
- **v-later (simulated) implementation:** deterministic rules over the record — e.g. collect
  active `Condition`s, `AllergyIntolerance`s, `Procedure`s, active meds, and flag risk factors
  (e.g. BP trend rising + family history). No external API, no cost, fully testable.
- **The swap seam:** the summary feature reads from a `summaryProvider` interface. v-later ships
  a `RuleBasedSummaryProvider`; a future phase swaps in a `ClaudeSummaryProvider` (Claude API —
  e.g. `claude-opus-4-8` for depth or `claude-haiku-4-5` for speed/cost) that takes the same
  record input and returns the same summary shape. **No UI change** to switch.
- **Guardrail:** the summary is explicitly *informational*, never diagnostic — consistent with
  the [ROADMAP](ROADMAP.md) non-goals.

---

### Next

- The data contract the UI codes against → [DATA-MODEL.md](DATA-MODEL.md)
- How consent/emergency behave under the hood → [SECURITY-COMPLIANCE.md](SECURITY-COMPLIANCE.md)
- When each piece gets built → [ROADMAP.md](ROADMAP.md)
