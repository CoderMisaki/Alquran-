---
kind: configuration_system
name: Static Client-Side Configuration via Hardcoded Constants, localStorage, and Vercel Headers
category: configuration_system
scope:
    - '**'
source_files:
    - vercel.json
    - package.json
    - assets/js/app.js
    - index.html
    - 404.html
---

## Overview

This repository is a static Al-Qur'an web application deployed on Vercel. It does not use a server-side configuration framework, environment variable loader, or centralized config file. Instead, runtime configuration is split across three layers:

1. **Build/deployment configuration** in `vercel.json` (security headers, URL rewrites to hide secrets).
2. **Hardcoded client constants** in `assets/js/app.js` (API base URLs, fallback data sources, allowed origins, surah limits, storage keys).
3. **User preferences persisted in browser `localStorage`** (theme, zoom level, last-read position, juz filter).

There are no `.env`, `config/`, YAML/TOML/JSON config files for the app itself, and no Node.js process that reads environment variables at runtime.

## Key Files

- `vercel.json` — deployment-time configuration: security headers and rewrite rules that block access to sensitive paths (`/.env`, `/.env.local`, `/.vercel/*`, `/node_modules/*`, `/coverage/*`, `/playwright-report/*`, `/test-results/*`).
- `package.json` — defines scripts (`test`, `security:audit`, `security:deps`, `vercel-build`) but contains no env var references; the build script runs tests and audits before deploy.
- `assets/js/app.js` — holds all runtime configuration as module-level constants and functions:
  - `API_BASE = 'https://api.alquran.cloud/v1'`
  - `FALLBACK_SURAH_LIST_URL`, `FALLBACK_SURAH_DETAIL_BASE` (GitHub raw JSON)
  - `ALLOWED_ORIGINS = new Set(['https://api.alquran.cloud', 'https://raw.githubusercontent.com'])`
  - `SURAH_AYAH_LIMITS` (per-surah max ayah count)
  - `SAFE_STORAGE_DEFAULTS = Object.freeze({ zoom: 30, surah: null, ayah: null, juz: null })`
  - Storage key names: `quranTheme`, `quranZoomLevel`, `lastReadSurah`, `lastReadAyah`, `lastReadJuz`
- `index.html` — declares `<html lang="id">`, loads `assets/css/style.css` and `assets/js/app.js`; no inline config.
- `404.html` — target of rewrite rules that redirect attempts to access secret/config paths.

## Architecture and Conventions

### External service endpoints are whitelisted, not configured
The only external services are `api.alquran.cloud` and `raw.githubusercontent.com`. The `safeFetchJson` function parses the URL origin and throws `'URL tidak diizinkan'` if it is not in `ALLOWED_ORIGINS`. This acts as an allowlist-based configuration mechanism — adding a new endpoint requires editing the source code, not a config file.

### Fallback chain is hardcoded
If the primary API fails to load the surah list, the code falls back to a GitHub raw JSON file. If fetching surah detail from the API fails, it falls back to `{FALLBACK_SURAH_DETAIL_BASE}/{surah}.json`. There is no toggle or environment switch; both sources are always present.

### User preferences live in `localStorage` with sanitization
All user-facing configuration (theme, font zoom, last-read surah/ayah/juz) is stored under fixed `localStorage` keys. Before reading, values are passed through `sanitizeReadingPreferences()` / `sanitizeLastReadPosition()` which clamp integers into bounded ranges using `parseBoundedInt` and `isIntRange`, then write back normalized values. Invalid or missing values fall back to `SAFE_STORAGE_DEFAULTS`. This means the "configuration schema" is enforced at read time rather than via a schema validator.

### No server-side env vars
`package.json` scripts run `node --test`, `npm audit`, and `npm run security:deps` — none read `process.env`. The `vercel.json` rewrites explicitly return `404.html` for any request to `/.env*` or `/.vercel/*`, confirming that secrets are expected to be absent from the public bundle.

### Security-related configuration is declarative in `vercel.json`
Security posture is expressed as response headers applied to every route:
- `Content-Security-Policy` restricting `default-src`, `script-src`, `style-src`, `font-src`, `connect-src`, `img-src`, `object-src`, `base-uri`, `frame-ancestors`, `form-action`, plus `upgrade-insecure-requests`.
- `X-Content-TypeOptions: nosniff`
- `Referrer-Policy: no-referrer`
- `Permissions-Policy` disabling geolocation, microphone, camera, payment, usb, bluetooth.
- `X-Frame-Options: DENY`

These are the only place where deployment-wide behavioral toggles exist.

## Conventions and Constraints

- **Configuration changes require source edits.** Adding a new API endpoint, changing the surah limit, or adjusting a storage key means modifying `assets/js/app.js` directly; there is no runtime config loader.
- **Allowed origins are enforced at fetch time.** Any URL whose origin is not in `ALLOWED_ORIGINS` causes `safeFetchJson` to throw immediately, preventing arbitrary URL injection.
- **Stored values are bounded on read/write.** Integer preferences go through `parseBoundedInt(raw, min, max)` and invalid values are dropped or reset to defaults; this is the enforcement boundary for user configuration.
- **Secrets must not be bundled.** The `vercel.json` rewrites guarantee that requests for `.env`, `.env.local`, `.vercel/*`, `node_modules/*`, `coverage/*`, `playwright-report/*`, and `test-results/*` are served `404.html`, so those paths cannot be accessed by clients.
- **No feature flags or toggles exist.** Behavior such as theme switching, zoom range (0–100), surah navigation (1–114), and juz filtering (1–30) is controlled by UI state and validated bounds, not by configuration switches.