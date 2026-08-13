# Ayah Reading Interface

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [style.css](file://assets/css/style.css)
- [app.js](file://assets/js/app.js)
- [package.json](file://package.json)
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
10. Appendices

## Introduction
This document explains the ayah reading interface that displays three languages side by side: Arabic text, English transliteration, and Indonesian translation. It covers how verses are rendered, how Bismillah is handled, accessibility considerations, zoom controls implemented with CSS custom properties, scroll position management, smooth transitions between views, responsive design patterns, and mobile-first behavior. It also includes examples of how Arabic text is processed, translations are aligned, and user interactions like verse selection work.

## Project Structure
The project is a static web application composed of:
- index.html: The main page containing header, list view, detail view, modals, and progress bar.
- assets/css/style.css: All styling, including theme variables, typography, layout, animations, and responsive rules.
- assets/js/app.js: Application logic for fetching data, rendering lists and details, search/filtering, zoom, last-read tracking, swipe gestures, and event binding.
- package.json: Project metadata and scripts for testing and security audits.
- tests/app.test.js: Unit tests covering core functions and behaviors such as Bismillah handling, search normalization, safe storage access, and swipe behavior.

```mermaid
graph TB
HTML["index.html"]
CSS["assets/css/style.css"]
JS["assets/js/app.js"]
Tests["tests/app.test.js"]
NPM["package.json"]
HTML --> CSS
HTML --> JS
JS --> CSS
Tests --> JS
NPM --> Tests
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [package.json:1-12](file://package.json#L1-L12)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [package.json:1-12](file://package.json#L1-L12)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)

## Core Components
- Multi-language display: Each ayah item shows Arabic text, English transliteration, and Indonesian translation aligned by index.
- Verse rendering: Data from API or fallback JSON is validated, normalized, and rendered into structured DOM nodes.
- Bismillah handling: For most surahs, the initial Bismillah phrase is stripped to avoid duplication; Surah 1 and 9 preserve it.
- Zoom controls: A+ / A- buttons adjust a CSS custom property that scales Arabic and translation text consistently.
- Scroll position management: Last-read position is tracked and restored; scroll events update visible ayah detection.
- Smooth transitions: Theme switching and view transitions use CSS transitions and view transitions APIs where supported.
- Accessibility: Semantic elements, aria-labels, keyboard-friendly inputs, and reduced-motion support.

**Section sources**
- [app.js:308-310](file://assets/js/app.js#L308-L310)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [style.css:28-66](file://assets/css/style.css#L28-L66)
- [style.css:122-130](file://assets/css/style.css#L122-L130)
- [index.html:16-42](file://index.html#L16-L42)

## Architecture Overview
The app follows a client-side architecture:
- Data layer: Fetches surah lists and ayah content from an API with a fallback source. Responses are sanitized and cached per surah.
- Rendering layer: Builds DOM fragments for surah list and ayah detail views. Uses document fragments for performance.
- Interaction layer: Handles search, filtering by Juz, navigation between surahs, lock mode for memorization focus, zoom, and swipe-to-dismiss continue-reading banner.
- State layer: Stores preferences (theme, zoom, last read, active Juz filter) safely via localStorage wrappers.

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "index.html"
participant JS as "app.js"
participant API as "API / Fallback"
participant DOM as "DOM"
U->>UI : Open app
UI->>JS : DOMContentLoaded
JS->>API : Fetch all surahs
API-->>JS : Surah list
JS->>DOM : Render surah grid
U->>UI : Tap surah
UI->>JS : fetchSurahDetail(surah)
JS->>API : Parallel fetch (Arabic, Indo, Latin)
API-->>JS : Ayah arrays
JS->>DOM : Render ayah items with Bismillah handling
U->>UI : Scroll / tap ayah
UI->>JS : Update last read
JS->>DOM : Highlight / scroll to target
```

**Diagram sources**
- [index.html:48-113](file://index.html#L48-L113)
- [app.js:486-513](file://assets/js/app.js#L486-L513)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:276-306](file://assets/js/app.js#L276-L306)

## Detailed Component Analysis

### Multi-language Display and Alignment
- Each ayah item contains:
  - Arabic text container with right-to-left direction and Amiri font.
  - Translations container with English transliteration and Indonesian translation.
- Alignment strategy:
  - Three parallel arrays (Arabic, Indonesian, English transliteration) are iterated by index.
  - Each index maps to one ayah item; missing translations render empty strings gracefully.
- Validation:
  - Input arrays are validated to ensure bounded integers for numbering and length limits for text fields.

```mermaid
flowchart TD
Start(["Render Ayah Detail"]) --> Validate["Validate Arabic/Indo/Latin arrays"]
Validate --> Loop{"For each index i"}
Loop --> |Yes| BuildItem["Create ayah-item<br/>Set numberInSurah, juz"]
BuildItem --> Arabic["Set Arabic text<br/>Handle Bismillah if first"]
Arabic --> Trans["Append Latin and Indo texts"]
Trans --> Next["Next index"]
Loop --> |No| End(["Append fragment to ayah-list"])
```

**Diagram sources**
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:308-310](file://assets/js/app.js#L308-L310)

**Section sources**
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:308-310](file://assets/js/app.js#L308-L310)
- [app.js:461-467](file://assets/js/app.js#L461-L467)

### Bismillah Handling
- Behavior:
  - Surah 1 and 9 keep the Bismillah at the start of the first ayah.
  - Other surahs strip the leading Bismillah phrase to avoid duplication when the API already includes it.
- Implementation:
  - Text is split into words; if it starts with Bismillah and has enough words, the remainder is used.
- Testing:
  - Unit tests verify preservation for Surah 1 and 9, stripping for others, and edge cases like short texts or non-Bismillah starts.

```mermaid
flowchart TD
In(["Input text + surahNumber"]) --> CheckSurah{"Is surah 1 or 9?"}
CheckSurah --> |Yes| Keep["Return original text"]
CheckSurah --> |No| Split["Split into words"]
Split --> Count{"Words >= 5 and starts with Bismillah?"}
Count --> |Yes| Trim["Return trimmed text after Bismillah"]
Count --> |No| ReturnOrig["Return original text"]
```

**Diagram sources**
- [app.js:308-310](file://assets/js/app.js#L308-L310)
- [app.test.js:6-36](file://tests/app.test.js#L6-L36)

**Section sources**
- [app.js:308-310](file://assets/js/app.js#L308-L310)
- [app.test.js:6-36](file://tests/app.test.js#L6-L36)

### Zoom Controls with CSS Custom Properties
- Controls:
  - A+ and A- buttons adjust a numeric zoom level stored in state and persisted to localStorage.
- Scaling:
  - A CSS custom property --font-scale is applied to the ayah list root.
  - Font sizes for Arabic and translations multiply by this scale factor using calc().
- Visual feedback:
  - Buttons briefly show a pressed state on interaction.

```mermaid
sequenceDiagram
participant U as "User"
participant Btn as "Zoom Buttons"
participant JS as "app.js"
participant CSS as "style.css"
U->>Btn : Click A+ or A-
Btn->>JS : handleZoomPress(type, delta)
JS->>JS : Update state.currentZoomLevel
JS->>CSS : Set --font-scale on ayah-list
JS->>JS : Persist zoom to localStorage
JS->>Btn : Add pressed class briefly
```

**Diagram sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:643-686](file://assets/css/style.css#L643-L686)

**Section sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:613-629](file://assets/css/style.css#L613-L629)
- [style.css:643-686](file://assets/css/style.css#L643-L686)

### Scroll Position Management and Last Read
- Tracking:
  - On scroll or ayah tap, the visible ayah near the viewport top is saved as last read along with its Juz.
- Restoration:
  - When resuming reading, the app navigates to the saved surah and scrolls smoothly to the saved ayah.
- Reset:
  - Opening a new surah resets scroll position to the top.

```mermaid
sequenceDiagram
participant U as "User"
participant DOM as "ayah-list"
participant JS as "app.js"
participant LS as "localStorage"
U->>DOM : Scroll or tap ayah
DOM->>JS : Debounced saveVisibleAyahAsLastRead()
JS->>LS : Save lastReadSurah, lastReadAyah, lastReadJuz
Note over JS,LS : Persisted across sessions
U->>JS : Resume reading
JS->>DOM : ScrollIntoView(target ayah)
```

**Diagram sources**
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:664-668](file://assets/js/app.js#L664-L668)
- [app.js:268-272](file://assets/js/app.js#L268-L272)

**Section sources**
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:664-668](file://assets/js/app.js#L664-L668)
- [app.js:268-272](file://assets/js/app.js#L268-L272)

### Smooth Transitions Between Views and Theme Switching
- View transitions:
  - List and detail views toggle visibility classes; back button toggles collapsed state for compact navigation.
- Theme transitions:
  - Toggling theme applies body classes and uses CSS transitions and view transitions for smooth color changes.
- Reduced motion:
  - Respects prefers-reduced-motion to minimize animations for users who prefer less motion.

```mermaid
sequenceDiagram
participant U as "User"
participant UI as "Header / Back Button"
participant JS as "app.js"
participant CSS as "style.css"
U->>UI : Toggle theme or navigate
UI->>JS : runThemeTransition / showDetailView / toggleBackButtonCollapse
JS->>CSS : Apply theme classes and transition classes
CSS-->>U : Smooth color and layout transitions
```

**Diagram sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [style.css:562-595](file://assets/css/style.css#L562-L595)

**Section sources**
- [app.js:257-261](file://assets/js/app.js#L257-L261)
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [style.css:562-595](file://assets/css/style.css#L562-L595)

### User Interactions: Verse Selection and Lock Mode
- Verse selection:
  - Tapping an ayah updates last read; optional Juz info is preserved.
- Lock mode:
  - Users can specify a range of ayahs to focus on for memorization; hidden ayahs outside the range are toggled off.
- Navigation:
  - Prev/Next buttons navigate between surahs with bounds checking.

```mermaid
flowchart TD
TapAyah["Tap ayah-item"] --> Update["Update last read (surah, ayah, juz)"]
LockClick["Tap lock button"] --> Modal["Open modal for range input"]
Modal --> Apply{"Valid range?"}
Apply --> |Yes| Hide["Hide ayahs outside range"]
Apply --> |No| Toast["Show error toast"]
NavPrev["Tap prev surah"] --> Navigate["Navigate to previous surah"]
NavNext["Tap next surah"] --> Navigate
```

**Diagram sources**
- [app.js:276-284](file://assets/js/app.js#L276-L284)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [app.js:520-521](file://assets/js/app.js#L520-L521)

**Section sources**
- [app.js:276-284](file://assets/js/app.js#L276-L284)
- [app.js:523-526](file://assets/js/app.js#L523-L526)
- [app.js:520-521](file://assets/js/app.js#L520-L521)

### Responsive Design Patterns and Mobile-First Approach
- Mobile-first base styles:
  - Header stacks vertically on small screens; search input expands to full width.
  - Ayah items reflow to single-column layouts with adjusted spacing and font sizes.
- Breakpoints:
  - At larger widths, surah grid columns increase and detail view width is constrained for readability.
- Touch interactions:
  - Continue-reading banner supports horizontal swipe to dismiss with visual feedback and snap-back animation.

```mermaid
flowchart TD
Base["Mobile base styles"] --> Small["Small screens: stacked header, single column ayah"]
Small --> Medium["Medium screens: wider grid, more spacing"]
Medium --> Large["Large screens: constrained detail width, multi-column grid"]
Large --> Touch["Touch gestures: swipe to dismiss continue-reading"]
```

**Diagram sources**
- [style.css:747-786](file://assets/css/style.css#L747-L786)
- [style.css:789-800](file://assets/css/style.css#L789-L800)
- [app.js:528-648](file://assets/js/app.js#L528-L648)

**Section sources**
- [style.css:747-786](file://assets/css/style.css#L747-L786)
- [style.css:789-800](file://assets/css/style.css#L789-L800)
- [app.js:528-648](file://assets/js/app.js#L528-L648)

## Dependency Analysis
- External dependencies:
  - Google Fonts for Amiri and Inter fonts.
  - API endpoints for Quran data with fallback JSON sources.
- Internal dependencies:
  - index.html depends on style.css and app.js.
  - app.js orchestrates data fetching, rendering, and user interactions.
  - Tests validate critical functions and behaviors.

```mermaid
graph LR
HTML["index.html"] --> CSS["style.css"]
HTML --> JS["app.js"]
JS --> API["API / Fallback JSON"]
Tests["app.test.js"] --> JS
NPM["package.json"] --> Tests
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [package.json:1-12](file://package.json#L1-L12)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-800](file://assets/css/style.css#L1-L800)
- [app.js:1-701](file://assets/js/app.js#L1-L701)
- [app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [package.json:1-12](file://package.json#L1-L12)

## Performance Considerations
- Data fetching:
  - Parallel requests for Arabic, Indonesian, and English transliteration reduce load time.
  - Per-surah caching avoids redundant network calls.
- DOM operations:
  - Document fragments batch insertions to minimize reflows.
  - Safe storage wrappers prevent errors when localStorage is unavailable.
- Animations:
  - CSS transitions and will-change hints optimize theme and view transitions.
  - Reduced motion media query respects user preferences.
- Search and filtering:
  - Debounced search reduces frequent re-renders during typing.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- Network failures:
  - If API fetch fails, the app attempts fallback JSON; otherwise, it shows a toast indicating failure.
- Invalid inputs:
  - Sanitization functions guard against out-of-range surah numbers and ayah counts.
  - Non-array inputs for filters return empty results safely.
- Storage issues:
  - Safe storage functions catch exceptions and do not crash the app.
- Swipe gesture conflicts:
  - Vertical gestures preserve native scrolling; horizontal gestures trigger swipe behavior only when threshold is met.

**Section sources**
- [app.js:507-513](file://assets/js/app.js#L507-L513)
- [app.js:43-55](file://assets/js/app.js#L43-L55)
- [app.js:95-97](file://assets/js/app.js#L95-L97)
- [app.test.js:224-240](file://tests/app.test.js#L224-L240)

## Conclusion
The ayah reading interface delivers a robust, accessible, and responsive experience for multi-language Quran reading. It combines careful data validation, efficient rendering, and thoughtful UX patterns such as zoom scaling, last-read persistence, and smooth transitions. The codebase emphasizes safety and performance through sanitization, caching, debouncing, and respectful animation handling.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Example: Processing Arabic Text and Aligning Translations
- Arabic processing:
  - Normalize and validate ayah arrays; strip Bismillah where appropriate.
- Translation alignment:
  - Iterate by index to pair Arabic, Indonesian, and English transliteration into a single ayah item.
- User interaction:
  - Tapping an ayah updates last read; scroll events persist visible ayah context.

**Section sources**
- [app.js:76-90](file://assets/js/app.js#L76-L90)
- [app.js:308-310](file://assets/js/app.js#L308-L310)
- [app.js:461-467](file://assets/js/app.js#L461-L467)
- [app.js:276-306](file://assets/js/app.js#L276-L306)