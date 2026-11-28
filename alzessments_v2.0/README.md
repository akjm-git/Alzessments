# Alzessments v2 — scaffold

A minimal Svelte 5 + TypeScript + Vite vertical slice of the Alzessments rewrite.
This is deliberately unfinished: it exists to prove the architecture with one
instrument (FAQ) before MMSE and MoCA are ported.

The signed-in account is the **assessor**. Each assessor can manage many
**patients**, and every assessment belongs to a patient.

## Stack

- **Svelte 5** (runes) + TypeScript, built with **Vite**
- **Dexie 4** over IndexedDB for local storage
- **PBKDF2** (Web Crypto) password hashing
- **Vitest** for the scoring engine

No server, no network calls. Plain Vite SPA rather than SvelteKit so the
scaffold stays small; migrate later if file-based routing is wanted.

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # svelte-check
npm test           # scoring tests
npm run build      # static build in dist/
```

`crypto.subtle` requires a secure context: `localhost` works, a plain `http://`
LAN address does not.

## What works

- Create assessor account / sign in (username + password, stored locally)
- Assessor home: list of that assessor's patients, plus an add-patient form
- Open a patient to see their assessment cards
- Complete the 10-item FAQ for the selected patient
- Score it with a pure function (`src/lib/scoring/faq.ts`)
- Save the total and the item-level answers to IndexedDB
- View the previous FAQ scores for that patient only, as a list and a line chart
  (x = time, y = FAQ dependency score, dots coloured by band)

MMSE and MoCA are present as **shells**: they appear on the patient screen but
are disabled, their item arrays are empty, and their scoring functions throw.
This is intentional — porting them means fixing the v1 scoring defects first.

## Data model

```
Assessor 1 ── * Patient 1 ── * Assessment
```

- `assessors` — the signed-in clinician account
- `patients` — `assessorId` + name/DOB; an assessor only sees their own
- `assessments` — `assessorId`, `patientId`, instrument, total, max, band,
  `takenAt`, and item-level answers

The database is bumped to Dexie version 2. The first scaffold's accounts were
stored in `users` and its FAQ scores had no patient, so those are reset on
upgrade. Create an assessor account again after pulling this change.

## What is not implemented yet

- MMSE and MoCA content/scoring — see `instruments/mmse.ts`, `instruments/moca.ts`,
  `scoring/mmse.ts`, `scoring/moca.ts` for the TODOs and known v1 defects
- Patient editing/deletion, search, and assessor account settings
- Profile fields (email, DOB, gender) and account editing
- Password reset, session persistence across refresh, multi-device sync
- PWA/service worker, export/import (browser storage can be cleared)
- Routing, accessibility audit, localisation
- Clinical review of the FAQ thresholds

## Clinical notes / TODO

- `scoreFaq` treats **9 or more** as impaired, matching v1's profile colours.
  v1's toast said "over 9"; that off-by-one needs a decision and a citation.
- The two "never did the activity" options carry scores 0 and 1, as in v1.
- The FAQ max is 30. The MMSE/MoCA reductions in v1 (23 and 27) have not been
  ported yet; do not assume 30-point scales for them.
- Item-level answers are stored so a later scoring change can be re-applied.
  v1 only stored totals, so old scores are not re-scorable.

## Layout

```
src/
  App.svelte                     assessor auth → patients → patient → FAQ → result → history
  lib/
    auth.ts                      PBKDF2 assessor create/sign-in
    db.ts                        Dexie schema (assessors, patients, assessments)
    types.ts                     shared types
    instruments/faq.ts           FAQ items and options
    instruments/mmse.ts          MMSE shell (empty items, max 23)
    instruments/moca.ts          MoCA shell (empty items, max 27)
    instruments/index.ts         instrument registry for the patient screen
    scoring/faq.ts               pure scoring + bands
    scoring/faq.test.ts          Vitest tests
    scoring/mmse.ts              MMSE stub (throws)
    scoring/moca.ts              MoCA stub (throws)
    scoring/not-implemented.test.ts
    stores/session.ts            signed-in assessor
    components/FaqRunner.svelte  generic-ish FAQ runner
    components/ScoreChart.svelte SVG line chart for patient history
```

## Security caveat

This is a client-only prototype. IndexedDB is readable by anyone with devtools
on the device, and the "login" is a local convenience, not an authentication
boundary. The patient/assessment data is especially sensitive. Do not put real
patient data in it. A real deployment needs a server and proper auth.
