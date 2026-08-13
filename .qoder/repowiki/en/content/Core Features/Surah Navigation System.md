# Surah Navigation System

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [app.js](file://assets/js/app.js)
- [style.css](file://assets/css/style.css)
- [package.json](file://package.json)
- [app.test.js](file://tests/app.test.js)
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
This document explains the surah navigation system that renders a responsive grid of all 114 surahs, supports search with text normalization and fuzzy matching, provides Juz-based filtering, and integrates with the AlQuran Cloud API to fetch Arabic, Indonesian, and transliteration data. It also details performance optimizations using DocumentFragment for efficient DOM updates, metadata handling with Indonesian translations, and user experience features such as Continue Reading swipe-to-dismiss, zoom controls, and theme toggling.

## Project Structure
The project is a static web application with:
- index.html: Application shell containing header, search, grid container, detail view, modals, and toast.
- assets/js/app.js: Core logic for fetching data, rendering UI, search/filtering, state management, and event binding.
- assets/css/style.css: Responsive styles for grid layout, cards, detail view, modals, and animations.
- package.json: Project metadata and scripts for testing and security audits.
- tests/: Unit and security tests validating behavior and safety constraints.

```mermaid
graph TB
HTML["index.html"] --> JS["assets/js/app.js"]
HTML --> CSS["assets/css/style.css"]
JS --> API["AlQuran Cloud API"]
JS --> Fallback["GitHub Raw JSON (fallback)"]
JS --> Storage["localStorage"]
CSS --> Grid["Surah Grid"]
CSS --> Detail["Ayah Detail View"]
```

**Diagram sources**
- [index.html:16-149](file://index.html#L16-L149)
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [app.js:486-518](file://assets/js/app.js#L486-L518)
- [style.css:445-447](file://assets/css/style.css#L445-L447)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [package.json:1-12](file://package.json#L1-L12)

## Core Components
- Grid Layout: Renders all 114 surahs in a responsive grid using CSS Grid with auto-fill and minmax breakpoints. Cards display number, Arabic name, Indonesian name/translation, and ayah count.
- Search: Normalizes input by removing diacritics, punctuation, and extra spaces; supports fuzzy matching by searching both spaced and concatenated forms across multiple metadata fields.
- Filtering: Supports Juz-based navigation via a modal that fetches Juz data and shows only relevant surahs within that Juz.
- Detail View: Displays Arabic text, Indonesian translation, and transliteration per ayah with Bismillah handling and optional lock mode to focus on a range of ayahs.
- State and Persistence: Stores last read position, zoom level, and active Juz; sanitizes persisted values to safe bounds.
- API Integration: Fetches from AlQuran Cloud with timeouts, abort signals, and fallback to GitHub raw JSON if needed.

**Section sources**
- [app.js:26-46](file://assets/js/app.js#L26-L46)
- [app.js:131-246](file://assets/js/app.js#L131-L246)
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:486-518](file://assets/js/app.js#L486-L518)
- [style.css:445-447](file://assets/css/style.css#L445-L447)

## Architecture Overview
The application follows a client-side architecture:
- Initialization loads the list of surahs, sets up UI behaviors, and binds events.
- User interactions trigger search/filter or navigation to detail views.
- Data is fetched from AlQuran Cloud with robust error handling and fallbacks.
- Rendering uses DocumentFragment to batch DOM updates efficiently.
- State is persisted safely with validation and bounds checking.

```mermaid
sequenceDiagram
participant U as "User"
participant H as "HTML Shell"
participant A as "app.js"
participant API as "AlQuran Cloud API"
participant FB as "Fallback JSON"
participant S as "localStorage"
U->>H : Open app
H->>A : DOMContentLoaded
A->>API : GET /surah
API-->>A : List of surahs
A->>S : Read preferences (zoom, last read)
A->>H : Render grid (DocumentFragment)
U->>A : Type in search
A->>A : Normalize & fuzzy match
A->>H : Update grid (filtered)
U->>A : Click surah card
A->>API : GET /surah/{n}/quran-uthmani, id.indonesian, en.transliteration
API-->>A : Ayah arrays
A->>H : Render detail view (DocumentFragment)
U->>A : Scroll ayah list
A->>S : Save visible ayah as last read
```

**Diagram sources**
- [app.js:692-695](file://assets/js/app.js#L692-L695)
- [app.js:486-518](file://assets/js/app.js#L486-L518)
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:276-306](file://assets/js/app.js#L276-L306)

## Detailed Component Analysis

### Grid Layout Implementation
- The grid uses CSS Grid with responsive columns based on minmax(280px, 1fr) on mobile and larger minimums on desktop.
- Each surah card includes:
  - Number badge
  - Indonesian name and translation
  - Arabic name
  - Ayah count
- Empty state is shown when no results are found after search or filter.

```mermaid
flowchart TD
Start(["Render Surah List"]) --> CreateFrag["Create DocumentFragment"]
CreateFrag --> Iterate["Iterate over surahs"]
Iterate --> Validate{"Valid surah number?"}
Validate --> |No| Skip["Skip item"]
Validate --> |Yes| BuildCard["Build card elements"]
BuildCard --> Append["Append to fragment"]
Skip --> Next["Next item"]
Append --> Next
Next --> Done{"All items processed?"}
Done --> |No| Iterate
Done --> |Yes| CheckEmpty{"Any children?"}
CheckEmpty --> |No| AddEmpty["Add empty-state message"]
CheckEmpty --> |Yes| Attach["Append fragment to grid"]
AddEmpty --> Attach
```

**Diagram sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [style.css:445-447](file://assets/css/style.css#L445-L447)

**Section sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [style.css:445-447](file://assets/css/style.css#L445-L447)

### Search Functionality with Text Normalization and Fuzzy Matching
- Input normalization removes diacritics, normalizes punctuation, lowercases, collapses whitespace, and strips non-letter/digit characters.
- Search builds a combined searchable string from multiple metadata fields including Indonesian names, English names, translations, revelation type, and aliases.
- Fuzzy matching checks both spaced and concatenated forms of the query to improve tolerance for hyphens and spacing variations.

```mermaid
flowchart TD
Q["Query Input"] --> N["Normalize Query"]
N --> Fields["Collect Metadata Fields"]
Fields --> M["Map to Normalized Strings"]
M --> Join["Join with spaces and concatenated forms"]
Join --> Match{"Includes normalized query?"}
Match --> |Yes| Include["Include surah"]
Match --> |No| Exclude["Exclude surah"]
```

**Diagram sources**
- [app.js:319-349](file://assets/js/app.js#L319-L349)

**Section sources**
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.test.js:56-88](file://tests/app.test.js#L56-L88)

### Filtering Mechanisms Including Juz-Based Navigation
- Juz modal generates buttons for Juz 1–30.
- Selecting a Juz fetches its Quran data, groups ayahs by surah, and maps each surah’s start/end ayah indices within that Juz.
- The grid re-renders showing only surahs present in the selected Juz, preserving search integration.

```mermaid
sequenceDiagram
participant U as "User"
participant M as "Juz Modal"
participant A as "app.js"
participant API as "AlQuran Cloud API"
participant G as "Grid"
U->>M : Open Juz modal
U->>M : Select Juz N
M->>A : selectJuz(N)
A->>API : GET /juz/N/quran-uthmani
API-->>A : Ayahs array
A->>A : Group by surah, map meta
A->>G : renderJuzSurahList(mapped)
```

**Diagram sources**
- [app.js:515-518](file://assets/js/app.js#L515-L518)

**Section sources**
- [app.js:515-518](file://assets/js/app.js#L515-L518)

### Performance Optimizations Using DocumentFragment
- All major render functions create a single DocumentFragment and append it once to the grid/detail list to minimize reflows and repaints.
- Debounced input handlers reduce excessive re-rendering during typing.
- AbortController cancels in-flight requests when navigating quickly between surahs.

```mermaid
flowchart TD
Start(["Update UI"]) --> Frag["Create DocumentFragment"]
Frag --> Batch["Batch element creation"]
Batch --> AppendOnce["Append fragment once to target node"]
AppendOnce --> End(["DOM updated efficiently"])
```

**Diagram sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [app.js:441-460](file://assets/js/app.js#L441-L460)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:490-513](file://assets/js/app.js#L490-L513)

**Section sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [app.js:441-460](file://assets/js/app.js#L441-L460)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:490-513](file://assets/js/app.js#L490-L513)

### Surah Card Rendering Process
- For each valid surah, a button element is created with click handler to open detail view.
- Left section contains number badge and details (Indonesian name, translation, ayah count).
- Right section displays Arabic name.
- If no results, an empty-state paragraph is appended.

```mermaid
classDiagram
class SurahCard {
+number : int
+name : string
+indoName : string
+indoTranslation : string
+numberOfAyahs : int
+clickHandler()
}
class GridContainer {
+renderSurahList(surahs)
}
GridContainer --> SurahCard : "creates"
```

**Diagram sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)

**Section sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)

### Metadata Handling with Indonesian Translations
- Local metadata map provides Indonesian names and translations for all 114 surahs, including aliases for flexible search.
- When mapping API responses, local metadata enriches the displayed name and translation fields.

```mermaid
flowchart TD
API["API Response"] --> MapMeta["Map to Local Metadata"]
MapMeta --> Enrich["Enrich indoName, indoTranslation"]
Enrich --> Display["Display in Grid/Detail"]
```

**Diagram sources**
- [app.js:131-246](file://assets/js/app.js#L131-L246)
- [app.js:486-486](file://assets/js/app.js#L486-L486)

**Section sources**
- [app.js:131-246](file://assets/js/app.js#L131-L246)
- [app.test.js:105-111](file://tests/app.test.js#L105-L111)

### Integration with the AlQuran Cloud API
- Base URL defined for API calls.
- Fetch wrapper enforces allowed origins, timeout, abort signals, and safe headers.
- Surah list and detail endpoints are used; fallback to GitHub raw JSON if API fails.
- Error handling shows user-friendly toasts and logs warnings.

```mermaid
sequenceDiagram
participant A as "app.js"
participant W as "safeFetchJson"
participant API as "AlQuran Cloud API"
participant FB as "Fallback JSON"
A->>W : GET /surah
W->>API : Request with timeout & signal
API-->>W : Response OK
W-->>A : Parsed JSON
Note over A,W : On failure
A->>FB : GET fallback list
FB-->>A : Fallback data
```

**Diagram sources**
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [security.test.js:34-61](file://tests/security.test.js#L34-L61)

### Ayah Detail Rendering and Bismillah Handling
- Detail view validates and normalizes ayah arrays for Arabic, Indonesian, and transliteration.
- Bismillah is cleaned except for specific surahs (e.g., Al-Fatihah and At-Taubah).
- Each ayah item stores data attributes for ayah number and Juz, enabling last-read tracking and lock mode.

```mermaid
flowchart TD
Meta["Surah Meta"] --> Ar["Arabic Ayahs"]
Meta --> Id["Indonesian Ayahs"]
Meta --> Lat["Transliteration Ayahs"]
Ar --> Clean["Clean Bismillah if applicable"]
Id --> Normalize["Normalize ayah objects"]
Lat --> Normalize
Clean --> Render["Render ayah items"]
Normalize --> Render
Render --> DOM["Append to ayah-list"]
```

**Diagram sources**
- [app.js:308-309](file://assets/js/app.js#L308-L309)
- [app.js:461-467](file://assets/js/app.js#L461-L467)

**Section sources**
- [app.js:308-309](file://assets/js/app.js#L308-L309)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.test.js:6-36](file://tests/app.test.js#L6-L36)

### Continue Reading Swipe Gesture
- The “Continue Reading” banner supports horizontal swipe to dismiss, with thresholds and smooth animations.
- Swiping beyond threshold clears last-read storage and hides the banner; otherwise snaps back.
- Vertical gestures preserve native scrolling without triggering swipe behavior.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Swiping : "pointermove horizontal"
Swiping --> SnapBack : "release before threshold"
Swiping --> Dismiss : "release beyond threshold"
Dismiss --> Idle : "banner hidden"
SnapBack --> Idle : "reset inline styles"
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.test.js:118-222](file://tests/app.test.js#L118-L222)

## Dependency Analysis
- External Dependencies:
  - AlQuran Cloud API for surah list and ayah content.
  - GitHub raw JSON as fallback source.
- Internal Dependencies:
  - HTML structure defines containers and interactive elements.
  - CSS provides responsive layout and visual feedback.
  - Tests validate behavior and security constraints.

```mermaid
graph LR
App["app.js"] --> API["AlQuran Cloud API"]
App --> Fallback["GitHub Raw JSON"]
App --> Storage["localStorage"]
App --> UI["index.html"]
UI --> CSS["style.css"]
Tests["tests/*"] --> App
```

**Diagram sources**
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [index.html:16-149](file://index.html#L16-L149)
- [style.css:445-447](file://assets/css/style.css#L445-L447)
- [app.test.js:1-49](file://tests/app.test.js#L1-L49)
- [security.test.js:1-114](file://tests/security.test.js#L1-L114)

**Section sources**
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [index.html:16-149](file://index.html#L16-L149)
- [style.css:445-447](file://assets/css/style.css#L445-L447)
- [app.test.js:1-49](file://tests/app.test.js#L1-L49)
- [security.test.js:1-114](file://tests/security.test.js#L1-L114)

## Performance Considerations
- Use DocumentFragment to batch DOM insertions and reduce layout thrashing.
- Debounce search input to limit frequent re-renders.
- Abort in-flight requests when switching surahs quickly to avoid race conditions and wasted bandwidth.
- Cache surah detail responses in memory to prevent redundant API calls.
- Apply CSS containment and will-change hints for smoother transitions.
- Persist minimal state and sanitize values to avoid invalid reads.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- API Failures:
  - Ensure network connectivity and that domains are allowlisted.
  - Check for HTTP errors and JSON parsing issues; fallback to GitHub raw JSON is attempted automatically.
- Invalid Last Read Position:
  - Sanitization resets out-of-range surah or ayah values to safe defaults.
- Storage Errors:
  - Safe wrappers catch exceptions and return null or ignore writes when localStorage is unavailable or quota exceeded.
- Search Not Finding Results:
  - Verify normalization handles diacritics and punctuation; ensure metadata fields are populated.
- Grid Empty After Filter:
  - Confirm Juz selection and search query; reset filter to show full list.

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:48-74](file://assets/js/app.js#L48-L74)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [security.test.js:63-101](file://tests/security.test.js#L63-L101)

## Conclusion
The surah navigation system delivers a responsive, accessible, and performant interface for browsing and reading the Quran. It combines robust data fetching with resilient fallbacks, precise search and filtering, and thoughtful UX patterns like Continue Reading and zoom controls. The codebase emphasizes safety through strict origin allowlisting, input sanitization, and secure DOM manipulation practices, validated by comprehensive tests.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Example Workflows

#### Fetching Surah Data
- Load surah list from AlQuran Cloud; map to enriched metadata; render grid.
- On surah click, fetch Arabic, Indonesian, and transliteration; cache and render detail view.

**Section sources**
- [app.js:486-513](file://assets/js/app.js#L486-L513)

#### Validating and Displaying Ayahs
- Validate ayah arrays for length and field types; normalize numbers and Juz; clean Bismillah where appropriate; render ayah items with translations.

**Section sources**
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:308-309](file://assets/js/app.js#L308-L309)
- [app.js:461-467](file://assets/js/app.js#L461-L467)

#### Responsive Grid Layout
- CSS Grid adapts column counts and spacing for mobile and desktop; cards include hover and active states for tactile feedback.

**Section sources**
- [style.css:445-447](file://assets/css/style.css#L445-L447)
- [style.css:456-560](file://assets/css/style.css#L456-L560)