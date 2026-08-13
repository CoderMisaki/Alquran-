---
kind: error_handling
name: Client-Side Error Handling in Al-Quran Static Web App
category: error_handling
scope:
    - '**'
source_files:
    - assets/js/app.js
    - tests/test-setup.js
    - tests/app.test.js
    - 404.html
---

## Overview

The Al-Quran static web app implements a pragmatic, defensive error-handling strategy centered around three layers: input sanitization/validation, guarded storage access, and resilient network fetching with fallbacks. There is no server-side middleware or centralized error framework — errors are handled inline at the point of failure using `try/catch`, explicit validation functions, and user-facing toast notifications.

## Core Mechanisms

### 1. Input Validation & Sanitization (Preventive)
Validation functions return safe defaults rather than throwing, acting as the first line of defense:
- `parseBoundedInt(raw, min, max)` returns `null` when values are out of range, used to clamp surah numbers (1–114), ayah numbers (1–286), juz numbers (1–30), and zoom levels (0–100).
- `sanitizeLastReadPosition()` and `sanitizeReadingPreferences()` normalize stored values and remove invalid entries from `localStorage`.
- `validateApiAyahArray(input, {maxArabicLength, maxTranslationLength})` filters malformed API responses into safe objects, capping text lengths and discarding non-array/non-object items.
- `normalizeAyah()`, `asPositiveInt()`, `isIntRange()`, `validSurahNumber()`, `validJuz()` provide consistent guards across rendering logic.

These functions ensure that downstream code never receives unexpected types or out-of-range values, preventing runtime crashes during DOM manipulation.

### 2. Guarded Storage Access
`safeGetStorage`, `safeSetStorage`, and `safeRemoveStorage` wrap `localStorage` calls in `try/catch` blocks, returning `null` or silently swallowing quota/security exceptions. This makes the app resilient to `QuotaExceededError`, `SecurityError`, and other storage-related failures — both in browsers and in the Node.js test environment where `localStorage` is mocked.

### 3. Network Fetching with Centralized Error Transformation
`safefetchJson(url, options)` is the single entry point for all HTTP requests and normalizes diverse failure modes into typed errors:
- **Origin allowlist**: Rejects URLs not in `ALLOWED_ORIGINS` (`https://api.alquran.cloud`, `https://raw.githubusercontent.com`) by throwing `new Error('URL tidak diizinkan')`.
- **HTTP errors**: Non-`response.ok` responses throw `new Error('HTTP <status>')`.
- **JSON parse errors**: `SyntaxError` is wrapped as `new Error('JSON invalid')`.
- **Timeout/abort**: Uses an internal `AbortController` with a configurable `timeoutMs` (default 10s) and supports external abort signals; aborted requests throw an `Error` with `name: 'AbortError'` and messages `'Dibatalkan'` (user-aborted) or `'Waktu habis'` (timed out).
- **Cleanup**: The `finally` block clears timeouts and removes abort listeners regardless of success/failure.

### 4. Caller-Level Resilience & Fallbacks
Every caller of `safefetchJson` wraps its usage in `try/catch` and provides graceful degradation:
- `fetchAllSurahs()`: Falls back to a raw GitHub JSON list if the primary API fails, then shows a toast.
- `fetchSurahDetail()`: If the main API fails, attempts a secondary fallback endpoint (`FALLBACK_SURAH_DETAIL_BASE/<surah>.json`); on total failure, logs via `console.warn` and shows a toast.
- `fetchJuzAndShowCards()`: Catches and logs failures, showing a toast.
- Abort handling: Callers check `err.name === 'AbortError'` before triggering fallbacks, avoiding redundant retries when a request was intentionally cancelled (e.g., navigating away).

### 5. User-Facing Error Presentation
Errors are surfaced to users through `showToast(msg)`, which displays Indonesian-language messages like `'Gagal memuat daftar surah.'`, `'Gagal memuat detail surah.'`, `'Gagal memuat data juz.'`, and `'Nomor surah tidak valid'`. Toasts auto-dismiss after 2 seconds. No stack traces or technical details leak to users.

## Test Coverage of Error Paths

The Node.js test suite (`tests/app.test.js`) explicitly verifies error resilience by mocking `localStorage` to throw:
- `QuotaExceededError` on `getItem` (line 254)
- `QuotaExceededError` on `setItem` (line 280)
- `SecurityError` on `removeItem` (line 304)

This confirms that the `try/catch` wrappers in `safeGetStorage`/`safeSetStorage`/`safeRemoveStorage` are intentional and tested.

## Conventions Observed

- **No custom error classes**: All errors are plain `Error` instances, differentiated by message and occasionally by a `name` property (e.g., `AbortError`).
- **Defensive over strict**: Functions prefer returning safe defaults/null over throwing, except for security-sensitive checks (origin allowlist) and network layer boundaries.
- **Localized error messages**: User-facing strings are in Indonesian; internal/debug messages may be English (`Fallback fetch failed`).
- **Centralized I/O boundary**: All network calls go through `safefetchJson`; all storage calls go through `safe*Storage` helpers — no direct `fetch()` or `localStorage` calls elsewhere in the codebase.
- **No global error handlers**: There is no `window.onerror`, `unhandledrejection`, or top-level `try/catch` wrapping the entire app; errors are handled at the operation level.
- **Silent failures are acceptable** for non-critical operations (storage writes, DOM mutations guarded by `HAS_DOM` checks).

## Key Files

- `assets/js/app.js` — Entire application logic; contains all error-handling patterns described above.
- `tests/test-setup.js` — Mocks `document`, `window`, `localStorage`, and timers for Node.js tests.
- `tests/app.test.js` — Tests that exercise error paths including storage quota/security exceptions.
- `404.html` — Static fallback page served by Vercel for unmatched routes (a form of client-side error presentation).