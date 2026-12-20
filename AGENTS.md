<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes - APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` - verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# TypeBrush - AI Agent Guidelines & Architecture Rules

This document outlines core principles, project standards, and codebase rules for any AI agent or automated developer working on **TypeBrush**.

---

## 1. Project Overview & Build Constraints
- **Target Domain**: [https://typebrush.softics.in](https://typebrush.softics.in) *(migrating from `https://typebrush.netlify.app` via `301` redirect in `netlify.toml` — see `typebrush-seo-domain-ops` skill)*
- **Deployment Mode**: **Static HTML Export** (`output: 'export'` in [`next.config.mjs`](file:///c:/Users/Abhijeet%20Rawat/Desktop/Dev/typebrush/next.config.mjs)).
- **V2 Scope Constraint (Phased)**:
  - **V2.0 (Launch First):** Domain migration to `typebrush.softics.in` + GA4 baseline *first*, followed by 100% client-side Government Exam Simulator, Hindi Typing Engine, Passage Bank, and `TypeBrushDB` v2 (`src/lib/storage/`). Zero mandatory authentication and zero runtime server dependencies.
  - **V2.1 (Post-Launch Sync):** Optional Google Sign-In + Supabase PostgreSQL cloud sync (with RLS) layered on top of local `TypeBrushDB` v2 — typing tests remain 100% playable as anonymous guest users and resilient offline.
  - **V3 (Out of Scope for V2):** Razorpay payments, paid Exam Pass tiers, and verified certificates (triggered by V3 validation gate in `typebrush-seo-domain-ops`).
- **CRITICAL**: Because the project is exported statically to `out/`, dynamic server-side runtime APIs (such as `next/headers`, `cookies()`, SSR API routes with dynamic request parameters, or unconfigured dynamic route metadata) **cannot be used**.
- Any metadata route handlers (e.g., [`src/app/manifest.js`](file:///c:/Users/Abhijeet%20Rawat/Desktop/Dev/typebrush/src/app/manifest.js), [`src/app/robots.js`](file:///c:/Users/Abhijeet%20Rawat/Desktop/Dev/typebrush/src/app/robots.js), or [`src/app/sitemap.js`](file:///c:/Users/Abhijeet%20Rawat/Desktop/Dev/typebrush/src/app/sitemap.js)) **MUST** specify `export const dynamic = "force-static";`.

---

## 2. Tech Stack Conventions
- **Framework**: Next.js 15.3 (App Router) *(note: `eslint-config-next` is currently `16.3.0` — watch for version mismatch during lint/build)*
- **UI Library**: React 19 + Material UI (MUI v6) + Emotion
- **Language & Tests**: Existing V1 code is pure JavaScript (`jsconfig.json`). **V2 uses incremental TypeScript** (`tsconfig.json` with `allowJs: true`) for new pure modules (`src/lib/exam-evaluator/`, `src/lib/hindi-mapper/`) and **Vitest** for deterministic unit tests (`__tests__/`). Do not force-convert working V1 `.js` files to `.ts`.
- **Pure Logic Isolation**: Keep `src/lib/exam-evaluator/` and `src/lib/hindi-mapper/` completely decoupled from React hooks, UI state, and browser DOM APIs so they remain deterministically unit-testable.
- **Styling Architecture**:
  - Global CSS variables and utility classes are declared in [`src/app/globals.css`](file:///c:/Users/Abhijeet%20Rawat/Desktop/Dev/typebrush/src/app/globals.css).
  - Component styling should use MUI's styled API or sx props via the unified theme in `src/theme/`.
  - Avoid adding arbitrary modular CSS files unless isolated to a single component.
- **Client Components**: Any component utilizing hooks (`useState`, `useEffect`, `useCallback`), DOM event listeners, or browser APIs (IndexedDB, LocalStorage, `window`, `navigator`) must have the `"use client";` directive at the top.

---

## 3. Storage & State Management
TypeBrush operates client-side with **zero mandatory authentication**:
1. **IndexedDB (`src/lib/storage/indexedDbService.js` & `storageConstants.js`)**:
   - Database: `TypeBrushDB` (current `version: 1`; V2 upgrades cleanly to `version: 2` inside `onupgradeneeded` **without wiping or dropping existing V1 records**).
   - Existing V1 stores: `typing_results`, `gym_sessions`, `progress_tracking`, `weak_key_analysis`, `user_achievements`, `scorecards`, `future_ai_cache`.
   - Planned V2 stores: `exam_attempts`, `bigram_stats`.
   - Extend the existing `src/lib/storage/` wrapper in place (do not introduce a competing DB abstraction). Keep local `TypeBrushDB` v2 as the primary offline/guest store even when optional V2.1 Supabase cloud sync is added.
2. **LocalStorage & Storage Wrapper (`src/lib/storage/storageService.js`)**:
   - Used for quick preferences (`theme`, `typebrush:typing-goals:v1`, `typebrush:last-timer:v1`, `typebrush:last-mode:v1`) and IndexedDB fallback keys (`typebrush:backup:*`).
   - Always access storage via `storageService.js` so graceful fallback works when private browsing or storage quota restrictions occur.

---

## 4. Keystroke & Typing Math Rules
1. **Standard Typing Tests (`src/lib/typing/` & `src/hooks/`) — Preserve Unchanged**:
   - **Standard Word Definition**: 1 Word = 5 physical key presses (including spaces).
   - **Gross WPM**: `(Total Keystrokes / 5) / (Elapsed Time in Minutes)`.
   - **Net WPM**: `((Total Keystrokes - Uncorrected Errors) / 5) / (Elapsed Time in Minutes)`.
   - **Net Accuracy**: `(Correct Characters Typed / Total Characters Typed) * 100`.
   - Do not alter existing calculation formulas in `src/lib/typing/` without explicit confirmation, as this impacts historical consistency and user scorecards.
2. **Government Exam Evaluation (`src/lib/exam-evaluator/`) — Isolated Module**:
   - Keep SSC/RRB Full (`1.0`) vs. Half (`0.5`) mistake evaluation, word-sequence alignment, and category pass/fail cutoffs completely separate from `src/lib/typing/`.
   - Load the `indian-exam-evaluator` skill before implementing or modifying exam scoring, presets, or exam-mode UI.

---

## 5. File Organization Standards
Follow the established directory structure:
- `src/app/`: App router page endpoints, route error boundaries (`error.js`), layouts, and SEO files (`robots.js`, `sitemap.js`).
- `src/components/common/`: Generic UI elements (buttons, modals, tooltips).
- `src/components/typing/`: Core typing engines, caret handlers, and character stream displays.
- `src/components/gym/`: Typing gym curriculum, drill levels, and progression trees.
- `src/components/scorecard/`: Results display, analytics charts, PDF and social sharing cards.
- `src/lib/`: Pure calculation logic, storage managers, and data transformers (keep free of React hooks).
  - `src/lib/storage/`: Unified `TypeBrushDB` + `localStorage` coordinator.
  - `src/lib/typing/`: Standard WPM/accuracy/error formulas.
  - `src/lib/exam-evaluator/`: *(V2)* Official exam presets, DP/Myers word aligner, SSC Full/Half scorer, unit tests.
  - `src/lib/hindi-mapper/`: *(V2)* Browser-side Remington Gail, Inscript, and Kruti Dev 010 mappers + tests.
- `src/data/`: Static datasets (`paragraphs.js`, `passages.js`, and *(V2)* lazy-loaded `src/data/passages/{english-exam,hindi-exam}/`).

---

## 6. Relevant Scoped Skills
Load these workspace skills on demand when working in their domain:
- `indian-exam-evaluator`: Exam presets, Full/Half mistake evaluation, alignment rules, exam UI hygiene, and unit test matrix.
- `hindi-typing-engine`: Mangal Remington Gail, Mangal Inscript, Kruti Dev 010 mapping, matra reordering, fonts, and visual keyboard rules.
- `typebrush-seo-domain-ops`: `typebrush.softics.in` migration, retained route inventory (17 existing + 7 V2), SEO/JSON-LD, `netlify.toml`, and GA4 event taxonomy.

---

## 7. Pre-Commit / Pre-PR Verification
Before marking any task as complete or opening a pull request:
1. Run `npm run lint` and ensure there are 0 ESLint errors.
2. Run `npm run build` to verify that Next.js static page generation and export (`out/`) compiles without errors.
3. Run Vitest unit tests (`exam-evaluator` and `hindi-mapper`) once configured.
4. When touching routes, canonicals, `sitemap.js`, or `robots.js`, consult `typebrush-seo-domain-ops` to ensure none of the 17 existing indexed routes are dropped.
