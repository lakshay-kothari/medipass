# DigiHealth — Web Prototype (v1)

The Phase 1 frontend prototype for [DigiHealth](../README.md): a patient-and-provider health
passport running entirely on a **typed mock-data layer** shaped like the future BFF view-models
(see [../docs/FRONTEND.md](../docs/FRONTEND.md)).

**Stack:** React + Vite + TypeScript + Tailwind. No backend, no real PHI — one seeded synthetic
patient. Bespoke hand-rolled SVG charts; minimal dependencies.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
```

Other scripts: `npm run build` (typecheck + production build), `npm run preview`, `npm run typecheck`.

## What's here

| Route | Feature |
|-------|---------|
| `/` | **Passport** — passport identity header, AI Health Summary (simulated), Unified Timeline |
| `/doctor` | **Doctor Dashboard** — snapshot, lab-value trend charts, medications, diagnoses, recent docs |
| `/emergency` | **Emergency Mode** — glanceable critical card (full-screen theme break) |

## The swap seam

Every screen reads through `src/data/dataClient.ts`. v1 ships the `mock/` implementation; a later
phase ships an `http/` implementation against the BFF behind the **same interface** — no screen
changes. Likewise the AI summary binds to `activeSummaryProvider`
(`src/features/summary/summaryProvider.ts`): swap the rule-based provider for a Claude-backed one
without touching the UI.

## Structure

```
src/
├── types/          # TimelineEvent, CriticalCard, LabSeries, … (mirror docs/DATA-MODEL.md §5)
├── data/           # dataClient interface + mock/ (seeded synthetic patient)
├── components/     # icons, charts (SVG), Guilloche, ProvenanceBadge, TopBar
├── features/
│   ├── patient/    # PassportHeader + PatientHome
│   ├── timeline/   # Unified Timeline (filters, cards, detail drawer)
│   ├── emergency/  # Emergency Mode
│   ├── doctor/     # Doctor Dashboard
│   └── summary/    # AI Health Summary (simulated provider + seam)
├── lib/            # formatting + useAsync
└── routes.tsx
```
