# Continue Reading Feature

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [app.js](file://assets/js/app.js)
- [style.css](file://assets/css/style.css)
- [app.test.js](file://tests/app.test.js)
- [test_swipe.py](file://test_swipe.py)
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
This document explains the Continue Reading feature that helps users resume their reading session seamlessly. It covers:
- Intelligent verse detection to track the current visible verse based on viewport position
- Swipe-to-dismiss banner with smooth animations for dismissing the continue reading card
- Persistent storage of last read surah, ayah, and juz information
- Resume functionality that navigates to and scrolls to the exact reading position
- Touch gesture handling using pointer events for horizontal swiping
- User experience considerations and examples of animation states

## Project Structure
The feature spans three primary files:
- HTML defines the UI elements including the continue reading card and reading views
- JavaScript implements progress tracking, swipe gestures, local storage management, and resume logic
- CSS provides styling and animations for the banner, swipe states, and transitions

```mermaid
graph TB
A["index.html<br/>UI structure"] --> B["assets/js/app.js<br/>Logic and interactions"]
A --> C["assets/css/style.css<br/>Styles and animations"]
B --> D["localStorage<br/>Persistent state"]
B --> E["DOM APIs<br/>Scrolling, query selectors"]
B --> F["Pointer Events<br/>Swipe gestures"]
```

**Diagram sources**
- [index.html:44-75](file://index.html#L44-L75)
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [style.css:311-443](file://assets/css/style.css#L311-L443)

**Section sources**
- [index.html:44-75](file://index.html#L44-L75)
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [style.css:311-443](file://assets/css/style.css#L311-L443)

## Core Components
- Progress tracking via scroll events updates the last read position intelligently by detecting which verse is most visible in the viewport
- Swipe-to-dismiss banner uses pointer events to detect horizontal swipes; if dragged beyond a threshold, it dismisses and clears stored reading position
- Local storage persists lastReadSurah, lastReadAyah, and lastReadJuz with safe parsing and bounds validation
- Resume function loads the saved surah and scrolls to the specific ayah smoothly

Key implementation highlights:
- Intelligent verse detection calculates distance from viewport midpoint to choose the closest visible verse
- Gesture handling differentiates between vertical scrolling and horizontal swiping to avoid interfering with page scroll
- Animation states include cr-swiping, cr-snap-back, and cr-swipe-out-left for responsive feedback
- Safe storage wrappers prevent errors when localStorage is unavailable or restricted

**Section sources**
- [app.js:276-306](file://assets/js/app.js#L276-L306)
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)
- [style.css:362-443](file://assets/css/style.css#L362-L443)

## Architecture Overview
The Continue Reading flow integrates UI, interaction, and persistence:

```mermaid
sequenceDiagram
participant User as "User"
participant Banner as "Continue Reading Card"
participant JS as "app.js"
participant Storage as "localStorage"
participant DOM as "DOM / Scroll"
User->>Banner : Tap or Swipe
alt Swipe left beyond threshold
Banner->>JS : setupContinueReadingSwipe()
JS->>Storage : Remove lastReadSurah/Ayah/Juz
JS->>Banner : Add cr-swipe-out-left then hidden
else Tap without drag
Banner->>JS : resumeReading()
JS->>Storage : Read lastReadSurah/Ayah/Juz
JS->>DOM : Load surah detail and scroll to ayah
end
Note over DOM,Storage : Scroll events update last read position
DOM-->>JS : Scroll event (debounced)
JS->>Storage : Update lastReadSurah/Ayah/Juz
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)
- [app.js:686-689](file://assets/js/app.js#L686-L689)

## Detailed Component Analysis

### Intelligent Verse Detection Algorithm
- The algorithm identifies the currently visible verse by scanning all rendered verse items and selecting the one whose top edge is closest to a target within the viewport (e.g., upper third)
- It ignores verses outside the viewport and updates the last read position only when a new verse becomes the closest candidate
- This approach ensures accurate tracking even during fast scrolling or partial visibility changes

```mermaid
flowchart TD
Start(["Scroll Event"]) --> Gather["Collect .ayah-item elements"]
Gather --> FilterVisible{"Verse inside viewport?"}
FilterVisible --> |No| NextItem["Skip item"]
FilterVisible --> |Yes| MeasureDist["Compute distance from verse top to viewport midpoint"]
MeasureDist --> UpdateMin{"Distance < minDist?"}
UpdateMin --> |Yes| SetChosen["Set chosen = item"]
UpdateMin --> |No| NextItem
NextItem --> MoreItems{"More items?"}
MoreItems --> |Yes| Gather
MoreItems --> |No| Persist{"Update last read if changed"}
Persist --> End(["Done"])
```

**Diagram sources**
- [app.js:286-306](file://assets/js/app.js#L286-L306)

**Section sources**
- [app.js:286-306](file://assets/js/app.js#L286-L306)

### Swipe-to-Dismiss Banner Implementation
- Uses pointer events to capture touch/mouse input and determine gesture direction
- Horizontal swipe is recognized when horizontal movement exceeds vertical movement after a small threshold
- During swipe, the banner translates horizontally and fades slightly; a CSS variable drives visual feedback
- If the swipe distance exceeds a threshold ratio, the banner dismisses by removing stored reading data and animating out
- Otherwise, it snaps back to original position with a smooth transition

```mermaid
sequenceDiagram
participant U as "User"
participant B as "Banner"
participant J as "app.js"
U->>B : pointerdown
U->>B : pointermove (horizontal)
B->>J : scheduleShift(pendingShift)
J->>B : transform translate3d + opacity
U->>B : pointerup
alt Distance >= threshold
J->>B : dismiss() -> remove storage + animate out
else Below threshold
J->>B : snapBack() -> reset styles
end
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [style.css:362-443](file://assets/css/style.css#L362-L443)

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [style.css:362-443](file://assets/css/style.css#L362-L443)

### Smooth Animations for Banner Dismissal
- CSS classes manage animation states:
  - cr-swiping: disables default transitions during active swipe for responsiveness
  - cr-snap-back: applies a quick ease-out transition when snapping back
  - cr-swipe-out-left: plays an animation that slides the banner off-screen while fading
- Inline styles are updated per frame during swipe to reflect real-time translation and opacity
- After dismissal, transient classes and inline styles are cleaned up to restore initial state

**Section sources**
- [style.css:362-443](file://assets/css/style.css#L362-L443)
- [app.js:544-598](file://assets/js/app.js#L544-L598)

### Local Storage Management for Last Read Position
- Stores lastReadSurah, lastReadAyah, and lastReadJuz with safe parsing and bounds checking
- Sanitization ensures values are within valid ranges (surah 1–114, ayah bounded by surah limits, juz 1–30)
- Safe wrappers handle exceptions and ensure operations do not break the app if storage is unavailable
- When resuming, the app reads these values to navigate and scroll to the correct position

**Section sources**
- [app.js:48-74](file://assets/js/app.js#L48-L74)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:276-284](file://assets/js/app.js#L276-L284)

### Resume Functionality and Scrolling to Exact Position
- On tap without drag, the resumeReading function loads the saved surah and scrolls to the corresponding ayah element
- Uses requestAnimationFrame to ensure the DOM is ready before scrolling
- Scrolls into view with smooth behavior and centers the target verse in the viewport

```mermaid
sequenceDiagram
participant U as "User"
participant B as "Banner"
participant J as "app.js"
participant S as "localStorage"
participant D as "DOM"
U->>B : Tap
B->>J : resumeReading()
J->>S : Read lastReadSurah/Ayah/Juz
J->>D : Fetch surah detail and render
J->>D : Find ayah element by data attribute
J->>D : ScrollIntoView({ behavior : 'smooth', block : 'center' })
```

**Diagram sources**
- [app.js:664-669](file://assets/js/app.js#L664-L669)

**Section sources**
- [app.js:664-669](file://assets/js/app.js#L664-L669)

### Touch Gesture Handling with Pointer Events
- Captures pointerdown, pointermove, pointerup, and pointercancel events
- Determines gesture type by comparing deltaX and deltaY against thresholds
- Prevents click behavior when a swipe has occurred to avoid unintended actions
- Uses setPointerCapture/releasePointerCapture to maintain consistent tracking across devices

**Section sources**
- [app.js:600-648](file://assets/js/app.js#L600-L648)

### User Experience Considerations
- Vertical gestures preserve native scrolling behavior without interfering with page scroll
- Visual feedback during swipe includes subtle opacity changes and gradient overlay driven by a CSS variable
- Debounced scroll listeners reduce performance overhead while updating progress accurately
- Accessibility-friendly labels and roles are present in the UI structure

**Section sources**
- [app.js:610-648](file://assets/js/app.js#L610-L648)
- [style.css:391-443](file://assets/css/style.css#L391-L443)
- [index.html:63-72](file://index.html#L63-L72)

## Dependency Analysis
The Continue Reading feature depends on:
- DOM APIs for querying elements and managing scroll positions
- Pointer Events API for robust touch/mouse gesture handling
- LocalStorage for persistent state across sessions
- CSS transitions and animations for smooth user feedback

```mermaid
graph LR
App["app.js"] --> DOM["DOM APIs"]
App --> Storage["localStorage"]
App --> Pointer["Pointer Events"]
App --> CSS["CSS Transitions/Animations"]
UI["index.html"] --> App
Styles["style.css"] --> UI
```

**Diagram sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [index.html:63-72](file://index.html#L63-L72)
- [style.css:362-443](file://assets/css/style.css#L362-L443)

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [index.html:63-72](file://index.html#L63-L72)
- [style.css:362-443](file://assets/css/style.css#L362-L443)

## Performance Considerations
- Debounce scroll handlers to limit frequent updates while maintaining accuracy
- Use requestAnimationFrame for rendering shifts during swipe to optimize performance
- Avoid heavy computations in scroll callbacks; keep logic minimal and efficient
- Prefer CSS transforms and opacity for animations to leverage GPU acceleration

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Swipe does not dismiss: Ensure horizontal movement exceeds threshold and distance meets close threshold; verify pointer events are firing correctly
- Banner remains visible after swipe: Check that cr-swipe-out-left class is applied and hidden class is added after animation completes
- Last read position not updating: Confirm scroll listeners are bound and debounce is functioning; verify verse elements exist and have correct data attributes
- Resume fails to scroll: Ensure the target ayah element exists and is visible; check that fetch and render completed before attempting scroll

**Section sources**
- [app.js:528-648](file://assets/js/app.js#L528-L648)
- [app.js:664-669](file://assets/js/app.js#L664-L669)
- [app.test.js:152-222](file://tests/app.test.js#L152-L222)

## Conclusion
The Continue Reading feature provides a seamless reading experience through intelligent verse detection, intuitive swipe-to-dismiss gestures, and persistent storage of reading positions. Robust error handling, performance optimizations, and smooth animations ensure reliability and usability across devices. Tests validate core behaviors such as swipe thresholds, storage cleanup, and resume actions.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Example: Swipe Gesture Handling Flow
- Detect pointerdown to start tracking
- On pointermove, compute deltaX/deltaY and decide gesture direction
- During horizontal swipe, update transform and opacity in real time
- On pointerup, evaluate distance to determine dismiss or snap back

**Section sources**
- [app.js:600-648](file://assets/js/app.js#L600-L648)

### Example: Animation States
- cr-swiping: disables transitions during active swipe
- cr-snap-back: smooth return to origin
- cr-swipe-out-left: animated slide-off and fade

**Section sources**
- [style.css:362-443](file://assets/css/style.css#L362-L443)

### Example: User Experience Considerations
- Preserve vertical scrolling without interference
- Provide visual feedback via gradients and opacity changes
- Debounce scroll updates to balance responsiveness and performance

**Section sources**
- [app.js:610-648](file://assets/js/app.js#L610-L648)
- [style.css:391-443](file://assets/css/style.css#L391-L443)