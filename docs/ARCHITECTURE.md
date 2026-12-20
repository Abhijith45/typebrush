# TypeBrush - Application Architecture Specification

This specification documents the frontend, storage, analytics, and styling architecture of TypeBrush.

---

## 1. Storage Architecture

TypeBrush utilizes a unified storage layer combining LocalStorage (for lightweight, synchronous global preferences) and IndexedDB (for high-volume historical and progression data).

### IndexedDB Schema
Managed via `src/lib/storage/indexedDbService.js` and `src/lib/storage/storageConstants.js`:
- **Database Name**: `TypeBrushDB`
- **Version**: `1` *(V2.0 upgrades cleanly to `version: 2` inside `onupgradeneeded` without dropping V1 records)*
- **Existing V1 Stores**:
  - `typing_results` (Key Path: `id`) — completed typing test runs
  - `gym_sessions` (Key Path: `id`) — Typing Gym session history
  - `progress_tracking` (Key Path: `programId`) — program progress and unlocks
  - `weak_key_analysis` (Key Path: `id`, auto-increment) — weak-key diagnostics
  - `user_achievements` (Key Path: `id`) — unlocked achievements
  - `scorecards` (Key Path: `id`) — saved scorecard snapshots
  - `future_ai_cache` (Key Path: `id`) — reserved cache store
- **Planned V2.0 Stores**: `exam_attempts`, `bigram_stats`
- **LocalStorage Keys & Fallback (`src/lib/storage/storageService.js`)**:
  - Preferences: `theme`, `typebrush:typing-goals:v1`, `typebrush:last-timer:v1`, `typebrush:last-mode:v1`
  - Fallback backups when IndexedDB is unavailable: `typebrush:backup:*`

---

## 2. Gym Progression & Accuracy Model

- **Curriculum Engine**: Handles typing exercise lock states. Completing Level N with Net Accuracy $\ge 95\%$ automatically dispatches a complete action to IndexedDB to unlock Level N+1.
- **Diagnostics Calculations**:
  - **Raw Accuracy**: Total Correct Keystrokes / Total Physical Input Keystrokes.
  - **Net Accuracy**: Final Correct Output Characters / Final Output Length.
  - **Correction Overhead**: Measures Backspaces hit relative to output volume.

---

## 3. Analytics & Performance Status

- **GA4 & Clarity Status**: **Not yet installed** in `src/`. GA4 instrumentation (`exam_test_start`, `exam_test_complete`, `hindi_layout_selected`, `scorecard_pdf_downloaded`, soft-gate intent clicks) is scheduled to ship *before* V2 exam routes alongside the `typebrush.softics.in` domain migration.
- **Performance Thresholds**: Target Largest Contentful Paint (LCP) $\le 1.5$s; `< 5ms` synchronous keypress handling in exam/Hindi modes.
