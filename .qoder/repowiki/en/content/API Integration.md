# API Integration

<cite>
**Referenced Files in This Document**
- [app.js](file://assets/js/app.js)
- [index.html](file://index.html)
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [security.test.js](file://tests/security.test.js)
- [test-setup.js](file://tests/test-setup.js)
</cite>

## Table of Contents
1. [Introduction](#introduction)
2. [Project Structure](#project-structure)
3. [Core Components](#core-components)
4. [Architecture Overview](#architecture-overview)
5. [Detailed Component Analysis](#detailed-component-analysis)
6. [Dependency Analysis](#dependency-analysis)
7. [Performance Considerations](#performance-considerations)
8. [Troubleshooting Guide](#troubleshooting-guide)
9. [Conclusion](#conclusion)
10. [Appendices](#appendices)

## Introduction
This document explains how the Al-Qur'an Indonesia application integrates with the AlQuran Cloud API, including endpoint usage, data fetching patterns, error handling strategies, and fallback mechanisms using GitHub raw JSON. It also documents the secure fetch wrapper with origin validation, input validation and sanitization, caching for performance, and network resilience. Security considerations such as input sanitization, CORS via Content-Security-Policy, and safe data processing are covered.

## Project Structure
The application is a static site that loads its UI from index.html and behavior from assets/js/app.js. Configuration and security headers are defined in vercel.json. Tests validate security and robustness behaviors.

```mermaid
graph TB
HTML["index.html"] --> JS["assets/js/app.js"]
JS --> API["AlQuran Cloud API<br/>https://api.alquran.cloud/v1"]
JS --> GH["GitHub Raw Fallback<br/>raw.githubusercontent.com"]
HTML --> CSP["Vercel CSP Headers<br/>vercel.json"]
TESTS["tests/*"] --> JS
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [vercel.json:1-39](file://vercel.json#L1-L39)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [vercel.json:1-39](file://vercel.json#L1-L39)

## Core Components
- Secure fetch wrapper with origin allowlist, timeout, abort support, and strict response handling.
- API integration for surah list, surah details (Arabic, Indonesian translation, transliteration), and Juz grouping.
- Robust fallback to GitHub raw JSON when the primary API fails.
- Data validation and sanitization for all user inputs and API responses.
- In-memory caching for surah detail payloads to avoid redundant network calls.
- Safe storage helpers for preferences and last-read position.

Key responsibilities:
- Origin validation prevents requests to untrusted domains.
- Timeout and abort controller protect against hanging requests.
- Response parsing enforces JSON validity and HTTP status checks.
- Sanitization ensures bounded integers and length-limited strings before rendering.
- Caching reduces repeated API calls for the same surah.

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:515-518](file://assets/js/app.js#L515-L518)
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:43-55](file://assets/js/app.js#L43-L55)
- [app.js:95-101](file://assets/js/app.js#L95-L101)

## Architecture Overview
The app follows a client-side architecture:
- The UI triggers actions (e.g., open surah, filter by Juz).
- A secure fetch wrapper performs network requests with strict controls.
- Responses are validated and normalized before rendering.
- On failure, the app falls back to GitHub raw JSON.
- Results are cached in memory for subsequent views.

```mermaid
sequenceDiagram
participant UI as "UI"
participant App as "app.js"
participant Fetch as "safeFetchJson"
participant API as "AlQuran Cloud API"
participant GH as "GitHub Raw"
UI->>App : Open Surah N
App->>Fetch : GET /surah/N/quran-uthmani
Fetch->>API : Request with timeout & signal
API-->>Fetch : JSON or HTTP error
alt Success
Fetch-->>App : Validated payload
App->>App : Cache surah detail
App-->>UI : Render Arabic + translations
else Failure
App->>GH : GET /surah/N.json
GH-->>App : Fallback verses
App-->>UI : Render fallback content
end
```

**Diagram sources**
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:103-129](file://assets/js/app.js#L103-L129)

## Detailed Component Analysis

### Secure Fetch Wrapper
- Enforces an allowlist of origins to prevent SSRF-like misuse.
- Supports external AbortController signals to cancel in-flight requests.
- Applies a default timeout; aborts on timeout or explicit cancellation.
- Rejects non-OK HTTP responses and invalid JSON.
- Uses no-store cache policy and omits credentials to minimize leakage.

```mermaid
flowchart TD
Start(["Call safeFetchJson(url, options)"]) --> ParseURL["Parse URL and check origin"]
ParseURL --> Allowed{"Origin allowed?"}
Allowed -- No --> ThrowErr["Throw 'URL tidak diizinkan'"]
Allowed -- Yes --> SetupAbort["Create AbortController<br/>Attach timeout & optional signal"]
SetupAbort --> DoFetch["fetch(url, { method:'GET', cache:'no-store', credentials:'omit' })"]
DoFetch --> Ok{"response.ok?"}
Ok -- No --> ThrowHTTP["Throw 'HTTP <status>'"]
Ok -- Yes --> ParseJSON["Parse JSON"]
ParseJSON --> Syntax{"SyntaxError?"}
Syntax -- Yes --> ThrowJSON["Throw 'JSON invalid'"]
Syntax -- No --> ReturnData["Return parsed JSON"]
ThrowHTTP --> End(["Exit"])
ThrowJSON --> End
ThrowErr --> End
ReturnData --> End
```

**Diagram sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)

### API Endpoints and Usage
- Base URL: https://api.alquran.cloud/v1
- Surah list: GET /surah
- Surah details:
  - Arabic Uthmani: GET /surah/{number}/quran-uthmani
  - Indonesian translation: GET /surah/{number}/id.indonesian
  - English transliteration: GET /surah/{number}/en.transliteration
- Juz grouping: GET /juz/{number}/quran-uthmani

Fetching patterns:
- Surah list is fetched first; if the API response lacks expected data, the app falls back to a GitHub raw JSON file containing surah metadata.
- Surah details are fetched concurrently for Arabic, Indonesian, and transliteration. If any fail, the app attempts a single GitHub raw JSON fallback for that surah.
- Juz view fetches Arabic ayahs for a Juz and groups them by surah to render cards.

Response handling:
- All responses are validated and normalized before use.
- Arrays are sanitized to ensure bounded integers and length limits for text fields.
- Missing or malformed fields are coerced to safe defaults.

**Section sources**
- [app.js:3](file://assets/js/app.js#L3)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:515-518](file://assets/js/app.js#L515-L518)

### Fallback Mechanism Using GitHub Raw Data
- Primary source: AlQuran Cloud API endpoints.
- Fallback source: GitHub raw JSON repository for surah lists and per-surah verse data.
- Behavior:
  - If the API call fails or returns unexpected structure, the app attempts to load fallback data.
  - Fallback data is normalized into the same internal shape used by the UI.
  - Errors during fallback are logged and surfaced to the user via toast notifications.

```mermaid
sequenceDiagram
participant App as "app.js"
participant API as "AlQuran Cloud API"
participant GH as "GitHub Raw"
App->>API : GET /surah/N/quran-uthmani
API-->>App : Error or invalid payload
App->>GH : GET /surah/N.json
GH-->>App : Verses array
App->>App : Normalize to internal format
App-->>UI : Render fallback content
```

**Diagram sources**
- [app.js:486-513](file://assets/js/app.js#L486-L513)

**Section sources**
- [app.js:12-14](file://assets/js/app.js#L12-L14)
- [app.js:486-513](file://assets/js/app.js#L486-L513)

### Data Validation and Sanitization
- Input bounds: Surah numbers must be within 1–114; Ayah numbers within each surah’s limit; Juz within 1–30.
- Text lengths: Arabic and translation texts are truncated to safe maximum lengths to prevent DOM bloat.
- Storage values: Reading preferences and last-read positions are hardened to safe defaults when out-of-range or missing.
- Rendering safety: Elements are created with textContent only; no innerHTML or dangerous sinks are used.

Examples of validation points:
- Bounded integer parsing for surah, ayah, and juz.
- Length-capped string normalization for verse text and translations.
- Safe storage wrappers that catch exceptions and stringify values.

**Section sources**
- [app.js:43-55](file://assets/js/app.js#L43-L55)
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:19-24](file://assets/js/app.js#L19-L24)

### Caching Strategy
- In-memory Map caches surah detail payloads keyed by surah number.
- When opening a surah already cached, the app renders immediately without additional network calls.
- Cache is invalidated when switching to a different surah to ensure fresh state.

Benefits:
- Reduces latency and bandwidth usage.
- Improves perceived responsiveness when navigating between frequently viewed surahs.

**Section sources**
- [app.js:248-251](file://assets/js/app.js#L248-L251)
- [app.js:494-501](file://assets/js/app.js#L494-L501)

### Retry Logic and Network Resilience
- Timeouts: Requests abort after a configurable timeout to avoid indefinite hangs.
- Aborts: External AbortController signals can cancel ongoing requests (e.g., when switching surah quickly).
- Fallback: On API failure, the app attempts GitHub raw JSON to maintain availability.
- User feedback: Toast messages inform users when loading fails.

Note: There is no exponential backoff or multi-retry loop; resilience is achieved via timeouts, aborts, and fallback data.

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)

### Practical Examples

- Fetch surah list:
  - Endpoint: GET /surah
  - Behavior: Loads metadata; if not available, falls back to GitHub raw JSON.
  - Reference: [app.js:486-486](file://assets/js/app.js#L486-L486)

- Fetch surah details:
  - Endpoints:
    - GET /surah/{number}/quran-uthmani
    - GET /surah/{number}/id.indonesian
    - GET /surah/{number}/en.transliteration
  - Behavior: Concurrent fetch; cache result; fallback to GitHub raw JSON on failure.
  - Reference: [app.js:507-513](file://assets/js/app.js#L507-L513)

- Fetch Juz content:
  - Endpoint: GET /juz/{number}/quran-uthmani
  - Behavior: Groups ayahs by surah to build cards; shows list view.
  - Reference: [app.js:515-518](file://assets/js/app.js#L515-L518)

- Error scenarios:
  - Non-allowed origin: Throws immediate error before network call.
  - HTTP errors: Thrown with status code.
  - Invalid JSON: Thrown as syntax error.
  - Fallback failure: Logs warning and shows toast.
  - References: [app.js:103-129](file://assets/js/app.js#L103-L129), [app.js:486-513](file://assets/js/app.js#L486-L513)

**Section sources**
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:515-518](file://assets/js/app.js#L515-L518)
- [app.js:103-129](file://assets/js/app.js#L103-L129)

## Dependency Analysis
- The UI depends on app.js for all logic.
- app.js depends on:
  - AlQuran Cloud API for authoritative content.
  - GitHub raw JSON as a resilient fallback.
  - Vercel CSP headers to restrict network access and script execution.
- Tests assert security properties and robustness of core functions.

```mermaid
graph LR
Index["index.html"] --> App["assets/js/app.js"]
App --> API["AlQuran Cloud API"]
App --> GH["GitHub Raw JSON"]
Index --> CSP["vercel.json CSP"]
Tests["tests/*"] --> App
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [security.test.js:1-114](file://tests/security.test.js#L1-L114)

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [security.test.js:1-114](file://tests/security.test.js#L1-L114)

## Performance Considerations
- Concurrent fetching: Surah details are requested in parallel to reduce total latency.
- In-memory caching: Avoids repeated network calls for the same surah.
- Debounced search: Minimizes re-rendering during typing.
- Efficient DOM updates: Uses document fragments and textContent to reduce layout thrashing.
- No aggressive retry loops: Prevents unnecessary network churn; relies on fallback data instead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Network timeout: Requests abort after a set duration; verify connectivity and consider increasing timeout if needed.
- CORS/Policy errors: CSP headers restrict allowed domains; ensure requests target allowlisted origins.
- Invalid JSON: Parsing failures indicate malformed responses; inspect upstream API health.
- Fallback failure: If both API and GitHub fallback fail, display user-friendly message and log details.
- Storage errors: LocalStorage operations are wrapped to handle quota or permission errors gracefully.

Validation and tests:
- Security tests confirm no inline event handlers, no unsafe-inline, and no dangerous DOM sinks.
- Tests enforce that fetch() is only used through the secure wrapper.
- Tests validate sanitization of reading preferences and API arrays.

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [security.test.js:28-61](file://tests/security.test.js#L28-L61)
- [security.test.js:63-114](file://tests/security.test.js#L63-L114)

## Conclusion
The Al-Qur'an Indonesia application integrates securely and resiliently with the AlQuran Cloud API while providing robust fallbacks and strong safeguards against common pitfalls. The secure fetch wrapper enforces origin validation, timeouts, and abort control. Comprehensive validation and sanitization ensure safe rendering and storage. Caching improves performance, and clear error handling maintains usability under adverse conditions.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Security Considerations
- Origin allowlist: Only explicitly trusted domains are permitted for network requests.
- CSP enforcement: Vercel headers restrict scripts, styles, fonts, and connections to approved sources.
- Safe DOM manipulation: Only textContent is used; no innerHTML or eval-based execution paths.
- Minimal permissions: Permissions-Policy disables sensitive features like geolocation and camera.
- No inline events: UI interactions are bound programmatically to avoid inline handlers.

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [security.test.js:38-61](file://tests/security.test.js#L38-L61)
- [app.js:19-24](file://assets/js/app.js#L19-L24)

### Package Scripts and Auditing
- Test runner and security audits are integrated into build scripts to ensure quality and safety at deploy time.

**Section sources**
- [package.json:1-12](file://package.json#L1-L12)