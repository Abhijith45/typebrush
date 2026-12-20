# TypeBrush - Product Requirements Document

**Version:** 2.0
**Status:** Active — V2 Exam-Prep & Growth Build
**Product:** TypeBrush
**Domain:** `typebrush.softics.in` (migrating from `typebrush.netlify.app` via 301 redirect)
**Tagline:** Free Typing Tests & Indian Govt Exam Prep (SSC, RRB, High Court)
**Development Stack:** Next.js App Router (Frontend-Only Static Export) on Netlify CDN
**Dev & QA Workflow:** Google Antigravity

---

## 1. Product Vision

TypeBrush is a fast, browser-based typing and exam-preparation platform built on a **two-layer growth and monetization model**:

1. **Acquisition Layer (Free & Frictionless):** Fast, zero-signup typing speed tests, numeric drills, and targeted weak-key training that capture high-intent organic Google Search traffic.
2. **Value & Monetization Layer (Indian Govt Exam Prep — B2C):** Authentic, exam-accurate typing simulators for SSC CGL, SSC CHSL, RRB NTPC, High Court, and state-level skill tests—including official Full/Half mistake evaluation and browser-based Hindi typing layouts (Mangal & Kruti Dev).

Users must always be able to start practicing immediately without registration, while serious exam aspirants get a modern, desktop-grade simulator directly in the browser.

---

## 2. Target Users

### Primary (Commercial Wedge)
1. **Indian Government Exam Aspirants:** Candidates preparing for SSC CGL (Tier-2 DEST), SSC CHSL (LDC/JSA & DEO), RRB NTPC, High Court Clerk/Stenographer, UPSSSC, DSSSB, and CPCT typing tests.
2. **Data Entry & Office Job Seekers:** Candidates preparing for numeric keypad, billing, and corporate typing assessments.

### Secondary (Top-of-Funnel Organic Traffic)
* Students and working professionals checking WPM or improving everyday accuracy.
* Users searching for timed typing tests (1-, 2-, 5-, and 10-minute) or English paragraph practice.

### Future (V4 Expansion)
* Local typing centers and government-exam coaching institutes (B2B multi-seat lab dashboards).
* Recruiters/BPOs needing verified anti-cheat typing assessments.
* Programmers practicing code typing.

---

## 3. Search Traction Baseline & SEO Strategy

### V1 Baseline (Google Search Console)
Early organic indexing on `typebrush.netlify.app` validated exam-length and practice intent:
* **Impressions:** ~2.29k | **Clicks:** 30 (~1.3% CTR)
* **Top Performing Routes:**
  1. `/typing-practice` (12 clicks)
  2. `/typing-test/10-minute` — SSC & Certification Exam Prep (5 clicks)
  3. `/typing-test/5-minute` (5 clicks)
  4. `/typing-test` (3 clicks)
  5. `/typing-test/number` (3 clicks)

### V2 SEO Priorities
Focus on **high-intent interactive exam pages** where legacy competitors suffer from outdated UI and intrusive ads:

* **Priority V2 Exam Clusters (High Conversion):**
  * `ssc cgl typing test online` / `ssc cgl dest practice`
  * `ssc chsl typing test 10 minute` / `ssc typing test with mistake calculation`
  * `rrb ntpc typing test online` / `typing test without backspace`
  * `hindi typing test mangal remington gail` / `mangal inscript typing test`
  * `kruti dev 010 typing test online`
* **Retained V1 Long-Tail Clusters (Top-of-Funnel):**
  * `1/2/5/10 minute typing test`, `number typing test`, `english paragraph typing practice`, `wpm calculator`

---

## 4. V1 Baseline (Already Built & Live)

The following V1 capabilities are complete and must be preserved during V2 expansion:
* **Core Routes:** `/`, `/typing-test`, `/typing-test/1-minute`, `/2-minute`, `/5-minute`, `/10-minute`, `/number`, `/typing-practice`, `/typing-practice/english-paragraph`, `/typing-practice/english-passage`, `/typing-gym`.
* **Typing Engine:** Real-time character validation, live WPM/accuracy, error tracking, start/pause/restart controls.
* **Typing Gym:** Guided curriculum drills, finger positioning, and weak-key practice recommendations.
* **Client Storage:** `TypeBrushDB` (IndexedDB v1) with automatic LocalStorage fallback (`typebrush:backup:*`) and legacy migration.
* **Utilities:** Printable PDF scorecard generation, dark mode, responsive layout.

---

## 5. V2 Scope: Phased Exam Prep Upgrade (`V2.0` Local-First → `V2.1` Optional Sync)

All **V2.0** features run **100% client-side** inside the existing Next.js static export (`output: 'export'`) with zero mandatory authentication and zero backend dependencies. **V2.1** adds optional Google Sign-In + Supabase PostgreSQL cloud sync (with RLS) layered on top of local `TypeBrushDB` v2.

### 5.1 Custom Subdomain Migration (`typebrush.softics.in`) — *Ship Before V2 Exam Pages*
* Complete domain migration and **GA4 baseline instrumentation** *before* launching V2 exam pages so GSC and analytics history are not split across domains.
* Connect `typebrush.softics.in` to Netlify via DNS `CNAME` pointing to `typebrush.netlify.app`.
* Set `typebrush.softics.in` as the Primary Domain with provisioned HTTPS.
* Enforce a `301` redirect in `netlify.toml` from `https://typebrush.netlify.app/*` to `https://typebrush.softics.in/:splat` (`force = true`).
* Update all hardcoded `https://typebrush.netlify.app` references across `src/` (23 files, including `layout.js`, `sitemap.js`, `robots.js`, `Footer.js`, `generateScorecard.js`, and `buildShareContent.js`) to `https://typebrush.softics.in`.
* Register `typebrush.softics.in` (or Domain property `softics.in`) in Google Search Console and submit the updated sitemap.

---

### 5.2 Government Exam Simulator Mode

Create a dedicated, authentic Exam Mode supporting official exam presets:

| Preset ID | Exam Track | Duration | Target Speed / Key Depressions | Category Error Cutoffs | Special Rules |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ssc-chsl-ldc` | SSC CHSL (LDC / JSA) | 10 min | 35 WPM Eng (1,750 KD) / 30 WPM Hindi (1,500 KD) | UR: 7% \| OBC/EWS/SC/ST: 10% | Full/Half Mistake rules |
| `ssc-chsl-deo` | SSC CHSL (DEO) | 15 min | 8,000 KDPH (~2,000 KD) or 15,000 KDPH (~3,750 KD) | UR: 5% \| Reserved: 7% | Full/Half Mistake rules |
| `ssc-cgl-dest` | SSC CGL Tier-2 (DEST) | 15 min | ~2,000 Key Depressions (English) | UR: 20% \| OBC/EWS: 25% \| SC/ST: 30% | Full/Half Mistake rules |
| `rrb-ntpc` | RRB NTPC / State Court | 10 min | 30 WPM Eng / 25 WPM Hindi | 5% max error (configurable) | Shared Full/Half engine + official 5% / 10× penalty disclaimer tooltip; Backspace Lock toggle |

**Exam UI Specifications:**
* **Split-Screen Layout:** Scrollable reference passage in the top pane; plain typing box in the bottom pane.
* **Strict Exam Mode Toggles:**
  * **Highlight Off (Default in Exam Mode):** No live green/red word highlighting during the test—matches real TCS iON / SSC exam terminals.
  * **Backspace Lock Mode:** Optional toggle (default ON for RRB/Court presets) that blocks `Backspace`/`Delete` keys; when unlocked, still records total **Backspace Count**.
  * **Input Hygiene:** Disable browser `spellCheck`, `autoCorrect`, `autoCapitalize`, `autoComplete`, and block `paste` / `drop` events.
* **Live Telemetry Bar:** Remaining timer, Key Depressions (KD) typed, current Gross WPM (optional hide toggle for strict simulation), and Backspace count.

---

### 5.3 SSC Full vs. Half Mistake Evaluation Engine

Build a pure TypeScript evaluation module (`src/lib/exam-evaluator/`) using word-sequence alignment (Myers / LCS / dynamic programming diff) so a single skipped or extra word does not cascade errors across the rest of the passage.

**Mistake Classification Rules:**
* **Full Mistakes (`1.0` each):**
  * Omission of a word or figure *(including unreached tail words left untyped when the timer expires at `00:00`)*.
  * Substitution of a wrong word or figure.
  * Addition of an extra word not in the passage.
  * Spelling error (wrong/omitted/added/transposed letters within a word).
  * Repetition of a word.
  * **Incomplete final word at `00:00`:** Ignore the single partially-typed word in progress right at timer expiry (do **not** count it as a mistake). Unreached words after that point count as omitted Full Mistakes under the master-passage denominator.
* **Half Mistakes (`0.5` each):**
  * Spacing errors (missing space between two words or extra space inside a word).
  * Wrong capitalization (case mismatch only, spelling otherwise identical).
  * Punctuation errors (missing, extra, or wrong punctuation mark attached to a correctly spelled word).
  * Transposition of two adjacent words (e.g., `"is it"` typed as `"it is"`).
  * Paragraph indentation error (using multiple spaces instead of `Tab` where required).

**Calculated Output Metrics:**
* `totalKeyDepressions` (actual characters typed including spaces)
* `grossWPM` = `(totalKeyDepressions / 5) / durationMinutes`
* `totalMistakes` = `fullMistakes + (halfMistakes * 0.5)`
* `errorPercentage` = `(totalMistakes / totalWordsInPassage) * 100` *(master passage word count is the locked default denominator; optional typed-words / key-depressions display available via transparent formula tooltip)*
* **RRB NTPC Disclaimer:** `rrb-ntpc` uses the same SSC Full/Half engine for V2; `/rrb-ntpc-typing-test` must display a small transparent disclaimer tooltip noting that official RRB notices apply a *5% ignorable mistakes rule + 10× excess penalty* for Net WPM.
* `netWPM` (standard penalty display)
* `verdict` = `PASS` or `FAIL` evaluated against the user's selected category (UR / OBC-EWS / SC-ST) and minimum speed/KD threshold.

**Post-Test Mistake Review UI:**
* Interactive inline diff showing the reference text vs. typed text with color-coded badges (`Full Mistake`, `Half Mistake`, `Omitted`, `Extra`).
* One-click **Download Exam Scorecard (PDF)** containing exam preset, category, KD, Gross/Net WPM, Full/Half mistake counts, Error %, Backspace count, and Pass/Fail badge.

---

### 5.4 Browser-Based Hindi Typing Engine (Client-Side)

Enable zero-install Hindi typing directly in the browser without requiring users to configure OS keyboard layouts:

* **Supported Layouts:**
  1. **Mangal Unicode — Remington Gail** *(Priority 1: SSC, CPCT, CAPF, High Courts)*
  2. **Mangal Unicode — Inscript** *(Priority 2: Official Govt Standard)*
  3. **Kruti Dev 010 (Keymap → Unicode Architecture)** *(Priority 3: State-level exams such as UPSSSC, Rajasthan, Bihar, MP — physical-key Kruti Dev 010 muscle-memory mapper outputting Unicode Devanagari rendered in `Noto Sans Devanagari` (SIL OFL); no unlicensed Kruti Dev webfont bundled)*
* **Core Engine Behavior (`src/lib/hindi-mapper/`):**
  * Intercepts physical QWERTY `KeyboardEvent` (`event.code` / `event.key` + `Shift` state) inside the typing input and maps directly to Unicode Devanagari (single source of truth for grading — no lossy runtime Unicode ↔ Kruti Dev string converters).
  * Properly handles **Remington Gail pre-base short-i matra (`ि`) reordering** (typing `f` before a consonant places `ि` after the consonant in Unicode), **halant (`्`) conjuncts**, and **reph (`र्`)**.
  * Provides a **quick-insert special-character bar** for common conjuncts and `Alt`-code glyphs (`द्य`, `द्ध`, `क्र`, `ट्र`, `ः`, `ँ`, `ॅ`, etc.) that browsers/OS shortcuts intercept.
  * Detects active OS IME composition (`event.isComposing` / `keyCode === 229`) and empty `event.code` on mobile touch keyboards; in Exam Mode, **explicitly warns/guides users to switch OS input back to English (US) QWERTY**.
* **Interactive Visual Keyboard Guide:**
  * Toggleable on-screen layout map showing base keys and `Shift` keys dynamically as the user presses `Shift`, highlighting the next required key in Practice mode (hidden in Strict Exam mode).

---

### 5.5 Exam Passage Library & Data-Entry Expansion

* **Curated Static Passage Bank (`src/data/passages/`):**
  * **Sourcing Rule (Copyright-Safe):** Original, public-domain, or rewritten PIB-style passages **only** — no scraped coaching PDFs.
  * Minimum **50 English exam passages** (350–450 words each) at launch, scaling to 100+: covering Indian polity, economy, government schemes, judiciary, environment, and technology—with authentic numbers, hyphenated terms, quotes, and punctuation.
  * Minimum **30 Hindi exam passages** (300–400 words each) in clean Unicode Devanagari (single source of truth shared across Remington Gail, Inscript, and the Kruti Dev physical-key → Unicode mapper).
  * Lazy-load passage packs via dynamic JSON imports so initial route bundles stay small.
* **Numeric / Data-Entry Upgrade (`/typing-test/number`):**
  * Add **Data-Entry Mode** tabs: Pure Numpad, Dates & Currency (`12/04/2026`, `₹45,890.50`), and Alphanumeric Codes (invoice/GST/roll-number patterns).

---

### 5.6 Typing Gym v2 & IndexedDB Upgrade (`TypeBrushDB` v2)

* Upgrade `TypeBrushDB` from `version 1` to `version 2` cleanly inside `onupgradeneeded` without deleting existing V1 user data.
* Add new object stores:
  * `exam_attempts`: Stores `id`, `timestamp`, `examPreset`, `language`, `layout`, `category`, `durationSec`, `keyDepressions`, `grossWPM`, `netWPM`, `fullMistakes`, `halfMistakes`, `errorPercent`, `backspaceCount`, `backspaceLocked`, `passed`.
  * `bigram_stats`: Tracks per-key-pair latency and error counts to power a **Keyboard Speed & Error Heatmap** in the Typing Gym.
* Add an **Exam Readiness Widget** summarizing the last 5 mock attempts for the user's selected exam (e.g., *"3 of last 5 SSC CHSL mocks passed — Avg Error: 5.4%"*).

---

## 6. Product Roadmap

### V1 (Completed)
* Next.js App Router static export on Netlify CDN.
* Standard typing tests (1/2/5/10 min, Number), English Practice, Typing Gym, PDF Scorecards, `TypeBrushDB` v1.

### V2.0 (Launch First — Frontend Only)
* Domain migration to `typebrush.softics.in` with forced `301` redirects + **GA4 baseline instrumentation** *(shipped before exam pages)*.
* Government Exam Simulator (SSC CGL, SSC CHSL LDC/DEO, RRB NTPC) + Full/Half Mistake diff engine.
* Browser-based Hindi typing engine (Mangal Remington Gail, Mangal Inscript, Kruti Dev 010 keymap → Unicode) + quick-insert bar + visual keyboard guide.
* Dedicated high-intent exam & Hindi SEO landing pages (retaining all 17 existing V1 routes → 24 total).
* `TypeBrushDB` v2 (`exam_attempts`, `bigram_stats`), Exam Readiness tracker, and upgraded Data-Entry drills.

### V2.1 (Post-Launch Optional Account & Sync)
* **Auth & Cloud Sync:** Optional Google Sign-In via Supabase Auth + PostgreSQL sync (with RLS) layered on top of local `TypeBrushDB` v2. Typing tests remain 100% playable as anonymous guest users and resilient offline.

### V3 (Monetization — Triggered by Validation Gate)
* **Trigger Gate:** `5,000+` monthly organic visits (weighted toward exam/Hindi routes) **AND** `>= 15%–20%` 7-day returning users **AND** `>= 3%–5%` CTR on post-test *"Exam Pass / 100+ Mocks"* soft-gate prompts *or* `>= 100–200` waitlist/early-access signups *(plus `>= 10%–15%` optional sign-in rate once V2.1 Auth ships)*.
* **Payments (India-First):** Razorpay integration (UPI / Cards / NetBanking) via lightweight Netlify Functions for payment verification and webhooks.
* **TypeBrush Exam Pass:** Paid tier unlocking unlimited official-pattern mocks, full passage packs, detailed mistake PDF archives, and cross-device sync.
* **Non-Intrusive AdSense:** Placed strictly on results screens and below-the-fold informational guides for free-tier users.

### V4 (B2B & Credentials Expansion)
* **Verified Typing Certificates:** Unique verification URL + QR code + lightweight keystroke cadence anti-cheat checks (one-time fee per certificate).
* **Coaching Institute / Typing Lab SaaS:** Multi-seat dashboards for local typing academies to assign daily mocks and export student attendance/progress sheets (₹1,500–₹4,000/month per institute).

---

## 7. SEO & Route Architecture

All routes remain statically pre-rendered and indexable under `https://typebrush.softics.in`:

```text
# Retained V1 Routes (all 17 currently in src/app/sitemap.js)
/
/typing-test
/typing-test/1-minute
/typing-test/2-minute
/typing-test/5-minute
/typing-test/10-minute
/typing-test/number
/typing-speed-test
/typing-practice
/typing-practice/english-paragraph
/typing-practice/english-passage
/typing-gym
/touch-typing
/wpm-calculator
/about
/privacy
/terms

# New V2 Exam & Hindi Routes (7)
/exam
/ssc-cgl-typing-test
/ssc-chsl-typing-test
/rrb-ntpc-typing-test
/hindi-typing-test
/hindi-typing-test/mangal
/hindi-typing-test/kruti-dev
```

**Page Quality Standard:**
Every route must ship with a live, pre-configured interactive test above the fold, plus concise exam rules, official error-formula tables, FAQs (with `FAQPage` JSON-LD), unique `<title>` / meta description, canonical URL pointing to `https://typebrush.softics.in/...`, and contextual internal links.

---

## 8. Technical Architecture

### Framework & Rendering
* Next.js App Router with `output: 'export'` (strict static site generation) deployed on Netlify CDN.
* **Server Components (Build-Time Static):** Page shells, SEO metadata, structured data (JSON-LD), exam rule guides, FAQ accordions.
* **Client Components:** Exam Simulator workspace, SSC Mistake Diff viewer, Hindi Keyboard Mapper, Interactive Visual Keyboard, Typing Gym, PDF Scorecard exporter.

### Recommended V2 Module Structure

```text
src/
├── app/
│   ├── exam/                    # Unified Exam Hub
│   ├── ssc-cgl-typing-test/     # Pre-configured SSC CGL DEST page
│   ├── ssc-chsl-typing-test/    # Pre-configured SSC CHSL LDC/DEO page
│   ├── rrb-ntpc-typing-test/    # Pre-configured RRB NTPC page
│   └── hindi-typing-test/       # Hindi hub + /mangal + /kruti-dev
├── lib/
│   ├── exam-evaluator/
│   │   ├── presets.ts           # Official exam configs & category cutoffs
│   │   ├── aligner.ts           # Word-sequence alignment (DP/Myers)
│   │   ├── ssc-scorer.ts        # Full & Half mistake classifier + Pass/Fail
│   │   └── __tests__/           # Deterministic unit test suite
│   ├── hindi-mapper/
│   │   ├── remington-gail.ts    # Mangal Remington Gail keymap + matra engine
│   │   ├── inscript.ts          # Mangal Inscript keymap
│   │   ├── kruti-dev.ts         # Kruti Dev 010 keymap -> Unicode
│   │   └── __tests__/           # Key-mapping & matra reordering tests
│   └── storage/                 # Existing TypeBrushDB v1 -> v2 upgrade + fallback
│       ├── storageConstants.js
│       ├── indexedDbService.js
│       └── storageService.js
└── data/
    └── passages/
        ├── english-exam/        # Lazy-loaded JSON exam passages
        └── hindi-exam/          # Lazy-loaded Hindi exam passages
```

### Storage Layer (`TypeBrushDB` v2)
* Primary local store: IndexedDB (`TypeBrushDB`, `version: 2`).
* Preserves all V1 stores (`typing_results`, `gym_sessions`, `progress_tracking`, `weak_key_analysis`, `user_achievements`, `scorecards`, `future_ai_cache`) and adds `exam_attempts` and `bigram_stats`.
* Retains graceful fallback to `localStorage` (`typebrush:backup:*`) if IndexedDB is blocked in private browsing.

---

## 9. Deployment & Domain Configuration

* **Hosting:** Netlify (static CDN deploy from Git).
* **Primary Domain:** `https://typebrush.softics.in`
* **Mandatory Redirect (`netlify.toml`):**

```toml
[[redirects]]
  from = "https://typebrush.netlify.app/*"
  to = "https://typebrush.softics.in/:splat"
  status = 301
  force = true
```

* **Assets & Crawlability:**
  * Updated `public/robots.txt` referencing `Sitemap: https://typebrush.softics.in/sitemap.xml`.
  * Automated or verified `sitemap.xml` listing all V1 and V2 indexable routes.
  * Self-hosted Devanagari font (`Noto Sans Devanagari`, SIL OFL) loaded with `font-display: swap` only on Hindi routes to avoid bloating English pages. No unlicensed `Kruti Dev 010` font file is bundled.

---

## 10. Performance & UX Requirements

* **Zero Typing Lag:** Keystroke handling (including Hindi remapping) must execute synchronously in `< 5ms` per keypress without re-rendering full passage lists on every keystroke (memoize unchanged paragraphs/tokens).
* **Bundle Discipline:** Keep exam passage JSONs and Hindi font/keymap bundles lazy-loaded per route.
* **Offline Resilience:** Once a route loads, a full 15-minute exam test must complete and score reliably even if internet drops mid-test.
* **Exam-First UI:** Clean, distraction-free, keyboard-focused design. No popups, login walls, or ads interrupting an active test session.

---

## 11. Analytics & Conversion Signals

Track via Google Search Console + Google Analytics 4:

* **Acquisition:** Impressions, CTR, and clicks per exam route on `typebrush.softics.in`.
* **Engagement:** `exam_test_start`, `exam_test_complete` (with params: `preset`, `language`, `layout`, `passed`, `backspace_locked`), `hindi_layout_selected`, `scorecard_pdf_downloaded`.
* **Monetization Validation (Pre-V3 Signal):** Track clicks on soft-gated or "Coming Soon — Exam Pass" interest prompts (e.g., *"Save progress across devices / Unlock 100+ SSC mocks"*) to measure willingness-to-pay before building V3 payments.

---

## 12. Monetization Plan

### V2 (Free Growth & Demand Validation)
* 100% free access to Exam Mode and Hindi Typing to maximize organic SEO growth, word-of-mouth in Telegram/YouTube SSC communities, and repeat usage.
* Optional non-intrusive AdSense placement strictly on results pages (never inside the typing area).

### V3 (B2C Subscription — Indian Exam Pass)
* **Free Tier:** Standard tests, Typing Gym, 3 Exam Mode mocks/week, basic Hindi practice.
* **TypeBrush Exam Pass (UPI / Razorpay):**
  * **Monthly:** ₹99 / month
  * **Exam-Season Pass (3 Months):** ₹199
  * **Annual:** ₹299 / year
* **Included Value:** Unlimited SSC/RRB/High Court mocks, full 100+ passage bank, Backspace-Lock exams, full Mistake Breakdown PDF reports, complete Mangal & Kruti Dev drills, cloud sync, ad-free experience.

### V4 (High-ARPU Add-Ons)
* Verified Typing Certificates (₹99–₹199 per certificate).
* Coaching Institute / Lab Licenses (₹1,500–₹4,000/month).

---

## 13. Antigravity Development & Testing Guidelines

Use these guardrails when implementing and verifying V2 in Google Antigravity:

### Engineering Guardrails
* **Preserve Static Export Compatibility:** Never introduce runtime server APIs (`cookies()`, `headers()`, unexported dynamic server routes, or Node-only packages in client bundles). Every PR/milestone must pass `npm run build` cleanly with `output: 'export'`.
* **Pure Logic Isolation:** Keep `exam-evaluator` and `hindi-mapper` completely decoupled from React state so they can be verified with fast, deterministic unit tests.
* **Zero Regressions on V1 Data:** Never wipe existing `TypeBrushDB` v1 records during the v2 IndexedDB schema migration.

### Mandatory Unit Test Matrix
* **SSC Scorer (`src/lib/exam-evaluator/__tests__/`):**
  * Exact match -> 0 Full, 0 Half, 0% error, `PASS`.
  * Single omitted word mid-passage -> exactly 1 Full mistake (must NOT mark all subsequent words wrong).
  * Extra inserted word -> exactly 1 Full mistake.
  * Case-only mismatch (`"India"` vs `"india"`) -> 0.5 Half mistake.
  * Missing/wrong punctuation (`"exam."` vs `"exam"`) -> 0.5 Half mistake.
  * Merged/split word spacing error (`"in the"` vs `"inthe"`) -> 0.5 Half mistake.
  * Adjacent word transposition (`"is it"` vs `"it is"`) -> 0.5 Half mistake.
  * Category cutoff verification across UR / OBC-EWS / SC-ST thresholds.
* **Hindi Mapper (`src/lib/hindi-mapper/__tests__/`):**
  * Remington Gail short-i matra (`f` + consonant -> consonant + `ि`).
  * Remington Gail shift-key conjuncts, halant, and numbers.
  * Inscript vowel/consonant/matra composition.
  * Kruti Dev 010 keystrokes render exact expected characters.

### Browser E2E Verification Checklist (Antigravity Browser Agent)
* **SEO & Metadata:** Verify unique `<title>`, meta description, canonical URL (`https://typebrush.softics.in/...`), and single `<h1>` on every V1 and V2 route.
* **Exam Mode Integrity:** Verify paste is blocked, spellcheck is disabled, Backspace Lock prevents deletion when toggled ON, and timer auto-submits at `00:00` with accurate diff highlights.
* **Hindi Typing Flow:** Verify typing on `/hindi-typing-test/mangal` and `/hindi-typing-test/kruti-dev` produces Devanagari output on a standard English keyboard without OS input switching, and visual keyboard updates on `Shift`.
* **Storage & Resilience:** Verify completing an exam saves a record to `TypeBrushDB` v2 (`exam_attempts`), survives page reload, and falls back gracefully when IndexedDB is mocked as unavailable.
* **Performance & Responsive Check:** Verify mobile and desktop layouts render without horizontal overflow and typing remains responsive across 400-word passages.

---

## 14. V2 Release Criteria & Explicit Non-Goals

### V2 Is Complete When:
* `typebrush.softics.in` is live with HTTPS and `typebrush.netlify.app/*` returns `301` redirects.
* All 4 official Exam Presets (`ssc-chsl-ldc`, `ssc-chsl-deo`, `ssc-cgl-dest`, `rrb-ntpc`) run end-to-end with verified Full/Half mistake scoring and PDF scorecards.
* Hindi typing works smoothly for Mangal (Remington Gail + Inscript) and Kruti Dev 010.
* All new exam and Hindi SEO routes pass static export build, unit tests, and E2E browser checks.
* Google Search Console indexes `typebrush.softics.in/sitemap.xml` with zero canonical errors.

### Explicit Non-Goals for V2.0 (Deferred to V2.1 / V3 / V4)
* User authentication, login walls, or Supabase cloud sync *(optional sync deferred to V2.1; tests remain 100% guest-accessible)*.
* Payment gateway / Razorpay integration *(V3)*.
* Multiplayer leaderboards or real-time competitions.
* AI/WebLLM coaching features.
* Coaching institute admin dashboards *(V4)*.

---

## 15. Product Principle

**Every SEO page must also be a genuinely useful, exam-accurate tool.**

TypeBrush wins not by publishing thin keyword articles, but by giving Indian exam aspirants a faster, cleaner, more trustworthy simulator than legacy sites—turning a single Google search into a daily practice habit:

> Google Search → Exam-Specific Page → Authentic Mock Test → Exact Full/Half Mistake Report → Daily Practice → Paid Exam Pass (V3).
