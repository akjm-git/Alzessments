# Alzessments v2 — scaffold

A minimal Svelte 5 + TypeScript + Vite vertical slice of the Alzessments rewrite.
This is deliberately unfinished: it exists to prove the architecture with one
instrument (FAQ) before MMSE and MoCA are ported.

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

- Create account / sign in (username + password, stored locally)
- Complete the 10-item FAQ
- Score it with a pure function (`src/lib/scoring/faq.ts`)
- Save the total and the item-level answers to IndexedDB
- View the previous FAQ scores for the signed-in user

## What is not implemented yet

- MMSE and MoCA (the scoring package is where they should go next)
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
  App.svelte                     auth → FAQ → result → history
  lib/
    auth.ts                      PBKDF2 create/sign-in
    db.ts                        Dexie schema (users, assessments)
    types.ts                     shared types
    instruments/faq.ts           FAQ items and options
    scoring/faq.ts               pure scoring + bands
    scoring/faq.test.ts          Vitest tests
    stores/session.ts            signed-in user
    components/FaqRunner.svelte  generic-ish FAQ runner
```

## Security caveat

This is a client-only prototype. IndexedDB is readable by anyone with devtools
on the device, and the "login" is a local convenience, not an authentication
boundary. Do not put real patient data in it. A real deployment needs a server
and proper auth.
