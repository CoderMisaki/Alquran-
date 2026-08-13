# Core Features

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [app.js](file://assets/js/app.js)
- [style.css](file://assets/css/style.css)
- [package.json](file://package.json)
- [app.test.js](file://tests/app.test.js)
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

## Introduction
This document explains the core features of the Al-Qur'an Indonesia application with a focus on:
- Surah navigation via a responsive grid and search
- Ayah reading interface with Arabic, Indonesian translation, and English transliteration
- Memorization mode that locks specific verse ranges
- Continue Reading functionality with progress tracking
- Theme management (light/dark modes)
- Zoom controls for accessibility

It also details implementation patterns, user interactions, and how the app integrates with the AlQuran Cloud API and local storage.

## Project Structure
The project is a static web application composed of:
- index.html: Application shell, header, main views, modals, and UI containers
- assets/js/app.js: Core logic for data fetching, state, rendering, events, and persistence
- assets/css/style.css: Theming, layout, animations, and responsive styles
- package.json: Project metadata and scripts
- tests/: Unit tests validating behavior and safety guarantees

```mermaid
graph TB
HTML["index.html"] --> CSS["assets/css/style.css"]
HTML --> JS["assets/js/app.js"]
JS --> API["AlQuran Cloud API"]
JS --> FALLBACK["Fallback JSON sources"]
JS --> LS["localStorage"]
CSS --> THEME["Light/Dark Themes"]
JS --> RENDER["Surah Grid & Ayah List"]
```

**Diagram sources**
- [index.html:16-149](file://index.html#L16-L149)
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [style.css:1-46](file://assets/css/style.css#L1-L46)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [package.json:1-12](file://package.json#L1-L12)

## Core Components
- Surah list view with grid layout and search filtering
- Surah detail view with ayah list and multi-language display
- Continue Reading banner with swipe-to-dismiss and resume
- Memorization mode modal to lock a range of verses
- Juz filter modal to navigate by Juz
- Theme toggle with persistent preference
- Zoom controls for text scaling
- Safe storage helpers for preferences and last read position
- Robust fetch wrapper with origin allowlist, timeouts, and fallbacks

Key responsibilities are implemented in app.js, styled in style.css, and wired up in index.html.

**Section sources**
- [app.js:251-261](file://assets/js/app.js#L251-L261)
- [app.js:461-518](file://assets/js/app.js#L461-L518)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:671-695](file://assets/js/app.js#L671-L695)
- [style.css:236-267](file://assets/css/style.css#L236-L267)
- [style.css:613-629](file://assets/css/style.css#L613-L629)

## Architecture Overview
The app follows a client-side architecture:
- Initialization loads theme, zoom, surah list, and sets up event bindings
- Data is fetched from the AlQuran Cloud API; if unavailable, fallback JSON sources are used
- Rendering functions update DOM elements for lists and ayah details
- Local storage persists user preferences and reading progress
- Event handlers manage navigation, search, memorization, and continue reading

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "index.html"
participant APP as "app.js"
participant API as "AlQuran Cloud API"
participant F as "Fallback JSON"
participant LS as "localStorage"
U->>UI : Open app
UI->>APP : DOMContentLoaded
APP->>LS : Read theme, zoom, last read
APP->>API : GET /surah
API-->>APP : Surah list
APP->>UI : Render surah grid
U->>UI : Tap surah card
UI->>APP : fetchSurahDetail(surahNumber)
APP->>API : GET surah Arabic, Indonesian, Transliteration
API-->>APP : Ayah arrays
APP->>UI : Render ayah list
APP->>LS : Save lastRead + zoom
U->>UI : Scroll/Click ayah
UI->>APP : Update last read
APP->>LS : Persist last read
```

**Diagram sources**
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:692-695](file://assets/js/app.js#L692-L695)

## Detailed Component Analysis

### Surah Navigation System (Grid Layout and Search)
- Grid rendering builds cards with number, Arabic name, Indonesian name/translation, and ayah count
- Search normalizes input and matches against multiple fields including aliases and numbers
- Active Juz filter can narrow the source list before search/filtering
- Empty states are handled when no results match

```mermaid
flowchart TD
Start(["Search Input"]) --> Normalize["Normalize Query"]
Normalize --> Filter{"Active Juz?"}
Filter --> |Yes| UseJuzData["Use Juz-specific list"]
Filter --> |No| UseAllData["Use all surahs"]
UseJuzData --> ApplyFilter["Filter by query"]
UseAllData --> ApplyFilter
ApplyFilter --> Render{"Results?"}
Render --> |Yes| RenderGrid["Render grid"]
Render --> |No| ShowEmpty["Show empty state"]
```

**Diagram sources**
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [app.js:469-485](file://assets/js/app.js#L469-L485)

**Section sources**
- [app.js:351-391](file://assets/js/app.js#L351-L391)
- [app.js:469-485](file://assets/js/app.js#L469-L485)
- [style.css:445-560](file://assets/css/style.css#L445-L560)

### Ayah Reading Interface (Arabic, Indonesian, English Transliteration)
- Detail view renders ayah items with:
  - Arabic text (with Bismillah handling for applicable surahs)
  - English transliteration
  - Indonesian translation
- Each ayah item stores data attributes for ayah number and Juz
- Clicking an ayah updates last read position

```mermaid
sequenceDiagram
participant U as "User"
participant APP as "app.js"
participant API as "AlQuran Cloud API"
participant UI as "DOM"
U->>APP : Open surah detail
APP->>API : Fetch Arabic, Indonesian, Transliteration
API-->>APP : Arrays of ayah objects
APP->>UI : Create ayah items with translations
U->>UI : Click ayah
UI->>APP : Update last read
APP->>UI : Highlight or scroll to target
```

**Diagram sources**
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:276-306](file://assets/js/app.js#L276-L306)

**Section sources**
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [style.css:631-686](file://assets/css/style.css#L631-L686)

### Memorization Mode (Verse Locking)
- Modal allows specifying start and end ayah indices within the current surah
- Validations ensure ranges are within bounds and consistent
- Locked verses hide non-target verses; unlock restores visibility
- Visual feedback toggles between lock/unlock icons

```mermaid
flowchart TD
Start(["Tap Lock Button"]) --> OpenModal["Open Memorization Modal"]
OpenModal --> Validate["Validate start/end range"]
Validate --> |Invalid| Toast["Show error toast"]
Validate --> |Valid| ToggleHidden["Toggle hidden class on verses outside range"]
ToggleHidden --> SetLocked["Set locked state and icon"]
SetLocked --> CloseModal["Close modal"]
```

**Diagram sources**
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [index.html:116-130](file://index.html#L116-L130)

**Section sources**
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [index.html:116-130](file://index.html#L116-L130)

### Continue Reading (Progress Tracking)
- Banner shows last read surah and ayah, optionally with Juz info
- Swipe left beyond threshold dismisses the banner and clears stored progress
- Click resumes reading and scrolls to the saved ayah
- Progress tracking updates on scroll and ayah clicks using debounced handlers

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "Continue Reading Card"
participant APP as "app.js"
participant LS as "localStorage"
U->>UI : Open app
APP->>LS : Read last read
APP->>UI : Show banner if available
U->>UI : Swipe left
UI->>APP : Check threshold
APP->>LS : Clear last read
APP->>UI : Hide banner
U->>UI : Click banner
UI->>APP : Resume reading
APP->>UI : Scroll to ayah
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)
- [index.html:63-72](file://index.html#L63-L72)

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)
- [index.html:63-72](file://index.html#L63-L72)

### Theme Management (Light/Dark Modes)
- Theme toggle switches body classes and persists selection
- CSS variables define light and dark palettes
- Smooth transitions apply during theme changes
- Reduced motion preferences respected

```mermaid
flowchart TD
Start(["Theme Toggle Click"]) --> Determine["Determine next theme"]
Determine --> ApplyClass["Apply theme-light or theme-dark"]
ApplyClass --> Persist["Persist to localStorage"]
Persist --> Transition["CSS transitions animate"]
```

**Diagram sources**
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:28-66](file://assets/css/style.css#L28-L66)
- [style.css:81-130](file://assets/css/style.css#L81-L130)

**Section sources**
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:28-66](file://assets/css/style.css#L28-L66)
- [style.css:81-130](file://assets/css/style.css#L81-L130)

### Zoom Controls (Accessibility)
- Zoom buttons adjust font scale via CSS custom property
- Current zoom level persisted to localStorage
- Visual feedback on button press

```mermaid
flowchart TD
Start(["Zoom In/Out"]) --> Adjust["Update zoom level"]
Adjust --> Persist["Save to localStorage"]
Persist --> ApplyScale["Apply --font-scale"]
ApplyScale --> Feedback["Button pressed animation"]
```

**Diagram sources**
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:613-629](file://assets/css/style.css#L613-L629)

**Section sources**
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:613-629](file://assets/css/style.css#L613-L629)

### Integration with AlQuran Cloud API and Local Storage
- API base URL defined; safeFetchJson enforces allowed origins, timeout, abort signals, and JSON validation
- Surah list and detail endpoints used; fallback JSON sources provided for resilience
- Local storage safely accessed with try/catch wrappers; preferences sanitized and bounded
- Last read position computed from visible ayah and persisted with debounce

```mermaid
graph LR
A["safeFetchJson"] --> B["Origin allowlist"]
A --> C["Timeout + AbortController"]
A --> D["JSON parse + errors"]
E["LocalStorage"] --> F["safeGet/Set/RemoveStorage"]
G["Reading Preferences"] --> H["sanitizeReadingPreferences"]
I["Last Read"] --> J["updateLastReadFromAyah"]
```

**Diagram sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:57-74](file://assets/js/app.js#L57-L74)
- [app.js:276-306](file://assets/js/app.js#L276-L306)

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:57-74](file://assets/js/app.js#L57-L74)
- [app.js:276-306](file://assets/js/app.js#L276-L306)

## Dependency Analysis
- The application depends on:
  - AlQuran Cloud API for surah metadata and ayah content
  - Fallback JSON sources for resilience when API is unavailable
  - Browser APIs: localStorage, fetch, DOM manipulation, Pointer Events
  - CSS custom properties and transitions for theming and animations
- Coupling:
  - app.js orchestrates data flow and UI updates
  - style.css provides visual layer without logic
  - index.html defines structure and IDs referenced by app.js
- External integrations:
  - API_BASE points to AlQuran Cloud
  - Fallback URLs point to GitHub raw JSON
  - Allowed origins restrict network requests to trusted domains

```mermaid
graph TB
JS["app.js"] --> API["AlQuran Cloud API"]
JS --> FALLBACK["Fallback JSON"]
JS --> LS["localStorage"]
JS --> DOM["DOM Elements"]
CSS["style.css"] --> THEMES["Theme Variables"]
HTML["index.html"] --> JS
HTML --> CSS
```

**Diagram sources**
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [style.css:1-46](file://assets/css/style.css#L1-L46)
- [index.html:16-149](file://index.html#L16-L149)

**Section sources**
- [app.js:3-14](file://assets/js/app.js#L3-L14)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [style.css:1-46](file://assets/css/style.css#L1-L46)
- [index.html:16-149](file://index.html#L16-L149)

## Performance Considerations
- Debounced search input reduces re-renders during typing
- DocumentFragment usage improves batched DOM updates for lists
- AbortController cancels in-flight requests when navigating quickly
- Caching of surah detail responses avoids redundant API calls
- Scroll-based last read updates use passive listeners and debounce
- CSS transitions and transforms leverage GPU acceleration where possible
- Reduced motion media queries disable animations for accessibility

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- API failures:
  - The app falls back to JSON sources; check network and CORS settings
  - Errors surface as toast messages; verify API availability
- Invalid last read position:
  - Sanitization ensures values are within valid ranges; reset if corrupted
- LocalStorage errors:
  - Safe wrappers prevent crashes; clear storage if quota exceeded
- Search not matching:
  - Ensure normalized query includes expected terms; check aliases and numbers
- Swipe gestures not working:
  - Verify pointer events supported; test thresholds and gesture direction

**Section sources**
- [app.js:103-129](file://assets/js/app.js#L103-L129)
- [app.js:57-74](file://assets/js/app.js#L57-L74)
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:319-349](file://assets/js/app.js#L319-L349)
- [app.js:528-648](file://assets/js/app.js#L528-L648)

## Conclusion
The Al-Qur'an Indonesia application delivers a robust, accessible reading experience through:
- Efficient data fetching with caching and fallbacks
- Intuitive navigation with grid and search
- Multi-language ayah display
- Memorization mode for focused study
- Continue Reading with swipe gestures and progress tracking
- Persistent theme and zoom preferences
- Strong safety measures for storage and network operations

These features are implemented with clean separation of concerns, resilient integrations, and performance-conscious patterns.

[No sources needed since this section summarizes without analyzing specific files]