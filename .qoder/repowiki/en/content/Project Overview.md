# Project Overview

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [app.js](file://assets/js/app.js)
- [style.css](file://assets/css/style.css)
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [SECURITY_DEPLOYMENT.md](file://SECURITY_DEPLOYMENT.md)
- [PR_DESCRIPTION.md](file://PR_DESCRIPTION.md)
- [app.test.js](file://tests/app.test.js)
</cite>

## Table of Contents
1. Introduction
2. Project Structure
3. Core Components
4. Architecture Overview
5. Detailed Component Analysis
6. Dependency Analysis
7. Performance Considerations
8. Troubleshooting Guide
9. Conclusion

## Introduction
Al-Qur'an Indonesia is a static frontend web application that provides an accessible, responsive interface for reading the Holy Quran with Indonesian translations and transliteration. It focuses on study-friendly features such as surah browsing, ayah-level reading, search across names and numbers, Juz-based filtering, memorization support via ayah range locking, and adjustable font zoom. The app integrates with the AlQuran Cloud API to fetch Arabic text, Indonesian translation, and English transliteration, while also providing robust fallbacks to public JSON sources when needed.

Target audience includes Muslim users seeking a clean, mobile-first Quranic study tool, as well as developers who want a secure, testable static site deployed on Vercel.

## Project Structure
The project is organized as a minimal static site:
- index.html: Application shell with header, main content areas (list view and detail view), modals, and UI controls.
- assets/js/app.js: Core client-side logic for data fetching, state management, rendering, search, navigation, and user interactions.
- assets/css/style.css: Responsive styles, theme variables, animations, and layout rules.
- vercel.json: Deployment configuration including security headers and rewrites to protect sensitive paths.
- package.json: Scripts for testing and security auditing used during builds.
- tests/: Unit tests validating core functions and ensuring code quality.

```mermaid
graph TB
A["index.html"] --> B["assets/js/app.js"]
A --> C["assets/css/style.css"]
D["vercel.json"] --> A
E["package.json"] --> D
F["tests/app.test.js"] --> B
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [package.json:1-12](file://package.json#L1-L12)
- [vercel.json:1-39](file://vercel.json#L1-L39)

## Core Components
- Surah list and grid: Displays all 114 surahs with metadata (number, name, translation, ayah count). Supports search and Juz filtering.
- Ayah detail view: Renders Arabic text, Indonesian translation, and English transliteration per ayah; supports navigation between surahs and last-read resume.
- Search and filter: Normalizes input, matches against multiple fields (numbers, names, aliases, translations), and filters active lists.
- Memorization support: Lock mode hides ayahs outside a specified range to focus study sessions.
- Zoom control: Adjusts font scale for readability.
- Continue Reading banner: Persists last read position and allows swipe-to-dismiss or click-to-resume.
- Theme toggle: Light/dark modes with smooth transitions.
- Data layer: Fetches from AlQuran Cloud API with safe validation and fallbacks to GitHub raw JSON.

**Section sources**
- [app.js:131-246](file://assets/js/app.js#L131-L246)
- [app.js:351-486](file://assets/js/app.js#L351-L486)
- [app.js:461-527](file://assets/js/app.js#L461-L527)
- [app.js:528-695](file://assets/js/app.js#L528-L695)
- [index.html:16-149](file://index.html#L16-L149)

## Architecture Overview
The application follows a client-side architecture:
- HTML shell defines UI regions and controls.
- JavaScript initializes theme, binds events, loads surah list, handles search/filtering, and renders ayah details.
- External APIs are accessed via a safe fetch wrapper that enforces allowed origins, timeouts, and error handling.
- LocalStorage persists preferences (theme, zoom, last read position).
- Vercel config secures responses with CSP and other headers and blocks access to sensitive paths.

```mermaid
sequenceDiagram
participant U as "User"
participant H as "index.html"
participant JS as "app.js"
participant API as "AlQuran Cloud API"
participant FB as "Fallback JSON"
participant LS as "LocalStorage"
U->>H : Open app
H->>JS : DOMContentLoaded
JS->>LS : Read theme/zoom/lastRead
JS->>API : GET /surah
API-->>JS : Surah list
JS->>H : Render surah grid
U->>H : Click surah
H->>JS : fetchSurahDetail(surahNumber)
JS->>API : GET Arabic, Indonesian, Transliteration
API-->>JS : Ayah arrays
JS->>H : Render ayah detail
JS->>LS : Save lastRead position
U->>H : Search / Filter / Zoom / Lock
JS->>H : Update UI accordingly
```

**Diagram sources**
- [index.html:16-149](file://index.html#L16-L149)
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:692-695](file://assets/js/app.js#L692-L695)

## Detailed Component Analysis

### Data Layer and API Integration
- Safe fetch wrapper validates URLs against an allowlist, sets timeouts, abort signals, and normalizes errors.
- API endpoints include surah listing, individual surah Arabic text, Indonesian translation, and English transliteration.
- Fallback mechanism uses GitHub raw JSON if primary API fails, ensuring resilience.
- All API payloads are validated before rendering to prevent malformed or oversized content.

```mermaid
flowchart TD
Start(["safeFetchJson(url)"]) --> ValidateOrigin["Validate origin<br/>against allowlist"]
ValidateOrigin --> |Allowed| CreateController["Create AbortController<br/>with timeout"]
ValidateOrigin --> |Not Allowed| ThrowError["Throw 'URL tidak diizinkan'"]
CreateController --> Fetch["fetch(url, headers, no-store)"]
Fetch --> ResponseOK{"response.ok?"}
ResponseOK --> |No| ThrowHTTP["Throw HTTP status error"]
ResponseOK --> |Yes| ParseJSON["Parse JSON"]
ParseJSON --> ReturnData["Return parsed data"]
ThrowError --> End(["Exit"])
ThrowHTTP --> End
ReturnData --> End
```

**Diagram sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [SECURITY_DEPLOYMENT.md:1-16](file://SECURITY_DEPLOYMENT.md#L1-L16)

### Surah List and Search
- Surah list rendering maps API data to local metadata for consistent display.
- Search normalization removes diacritics, punctuation, and whitespace variations; supports matching by number, name, aliases, and translations.
- Filtering works on both full list and active Juz subset.

```mermaid
flowchart TD
Input["Search input"] --> Normalize["Normalize query"]
Normalize --> Source{"Active source?"}
Source --> |All surahs| FilterAll["Filter all surahs"]
Source --> |Juz subset| FilterJuz["Filter juz-specific list"]
FilterAll --> RenderList["Render surah grid"]
FilterJuz --> RenderList
```

**Diagram sources**
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:469-486](file://assets/js/app.js#L469-L486)

**Section sources**
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:469-486](file://assets/js/app.js#L469-L486)
- [app.test.js:56-88](file://tests/app.test.js#L56-L88)

### Ayah Detail View and Navigation
- Ayah detail view renders Arabic text, Indonesian translation, and English transliteration per ayah.
- Bismillah is cleaned except for specific surahs.
- Navigation buttons allow moving between adjacent surahs; visibility updates based on current surah boundaries.
- Last-read position is saved and resumed smoothly.

```mermaid
sequenceDiagram
participant U as "User"
participant JS as "app.js"
participant API as "AlQuran Cloud API"
participant DOM as "DOM"
U->>JS : Click surah card
JS->>API : Fetch Arabic, Indonesian, Transliteration
API-->>JS : Ayah arrays
JS->>DOM : Render ayah items
JS->>DOM : Show detail view
U->>JS : Scroll / Click ayah
JS->>JS : Update lastRead position
U->>JS : Navigate prev/next
JS->>JS : Load next/prev surah
```

**Diagram sources**
- [app.js:461-521](file://assets/js/app.js#L461-L521)
- [app.js:664-669](file://assets/js/app.js#L664-L669)

**Section sources**
- [app.js:461-521](file://assets/js/app.js#L461-L521)
- [app.js:664-669](file://assets/js/app.js#L664-L669)

### Memorization Support (Lock Mode)
- Users can specify a start and end ayah range to hide others, aiding focused memorization.
- Validation ensures ranges are within bounds and valid; UI feedback indicates locked state.

```mermaid
flowchart TD
OpenModal["Open lock modal"] --> InputRange["Input start/end ayah"]
InputRange --> Validate{"Valid range?"}
Validate --> |No| Toast["Show error toast"]
Validate --> |Yes| Apply["Apply hidden classes to ayahs"]
Apply --> SetState["Set isLocked = true"]
SetState --> CloseModal["Close modal"]
```

**Diagram sources**
- [app.js:523-526](file://assets/js/app.js#L523-L526)

**Section sources**
- [app.js:523-526](file://assets/js/app.js#L523-L526)

### Continue Reading Banner and Swipe Gesture
- Persists last read surah/ayah/juz and shows a banner to resume reading.
- Implements pointer-based swipe gestures with thresholds, snap-back, and dismissal behavior.
- Clears storage and hides banner when swiped beyond threshold; resumes reading on click otherwise.

```mermaid
sequenceDiagram
participant U as "User"
participant DOM as "Continue Reading Card"
participant JS as "app.js"
participant LS as "LocalStorage"
U->>DOM : Pointer down
DOM->>JS : Track movement
JS->>JS : Compute shift & ratio
alt Swipe beyond threshold
JS->>LS : Remove lastRead keys
JS->>DOM : Animate out & hide
else Small drag or vertical
JS->>DOM : Snap back / keep scroll
end
U->>DOM : Click without drag
DOM->>JS : Resume reading
JS->>DOM : Scroll to last ayah
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.test.js:118-222](file://tests/app.test.js#L118-L222)

### Theme and Zoom Controls
- Theme toggle switches between light and dark modes with CSS variables and transitions.
- Zoom control adjusts font scale via CSS custom property and persists preference.

```mermaid
flowchart TD
Toggle["Theme toggle"] --> ApplyTheme["Apply theme class"]
ApplyTheme --> Persist["Save theme to localStorage"]
ZoomIn["Zoom in/out"] --> UpdateScale["Update --font-scale"]
UpdateScale --> PersistZoom["Save zoom level"]
```

**Diagram sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:1-66](file://assets/css/style.css#L1-L66)

**Section sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:1-66](file://assets/css/style.css#L1-L66)

## Dependency Analysis
- Client-side dependencies: None at runtime; pure HTML/CSS/JS.
- External services: AlQuran Cloud API for Quranic content; GitHub raw JSON as fallback.
- Deployment: Vercel with strict security headers and rewrites to block sensitive paths.
- Testing: Node.js test runner validates core functions and ensures code integrity.

```mermaid
graph LR
App["Static Frontend"] --> API["AlQuran Cloud API"]
App --> Fallback["GitHub Raw JSON"]
App --> Storage["LocalStorage"]
Deploy["Vercel Config"] --> App
Tests["Unit Tests"] --> App
```

**Diagram sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [SECURITY_DEPLOYMENT.md:52-75](file://SECURITY_DEPLOYMENT.md#L52-L75)

## Performance Considerations
- Debounced search reduces frequent re-renders during typing.
- Document fragments improve batched DOM updates for lists.
- AbortController prevents race conditions when switching surahs quickly.
- CSS transitions and transforms leverage GPU acceleration for smoother interactions.
- LocalStorage operations are wrapped to avoid blocking or throwing in restricted environments.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- API failures: The app falls back to GitHub raw JSON; check network connectivity and CORS policies.
- Invalid inputs: Search and filtering handle non-array inputs gracefully; ensure queries are normalized.
- Storage errors: LocalStorage wrappers catch exceptions; verify browser permissions and quota limits.
- Security headers: Ensure Vercel deployment applies CSP and other headers; do not use unsafe-inline.
- Build issues: Use provided scripts to run tests and security audits before deploying.

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:469-486](file://assets/js/app.js#L469-L486)
- [SECURITY_DEPLOYMENT.md:1-16](file://SECURITY_DEPLOYMENT.md#L1-L16)
- [package.json:5-10](file://package.json#L5-L10)

## Conclusion
Al-Qur'an Indonesia delivers a secure, performant, and user-friendly static web application for Quranic study with Indonesian translations. Its architecture emphasizes safety through strict input validation, controlled external requests, and robust fallbacks. Features like search, Juz filtering, memorization support, and zoom enhance usability for diverse learning needs. Deployed on Vercel with hardened security headers, the app is suitable for broad audiences seeking reliable access to the Holy Quran.

[No sources needed since this section summarizes without analyzing specific files]