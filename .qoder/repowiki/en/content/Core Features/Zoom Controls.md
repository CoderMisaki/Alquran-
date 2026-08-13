# Zoom Controls

<cite>
**Referenced Files in This Document**
- [index.html](file://index.html)
- [style.css](file://assets/css/style.css)
- [app.js](file://assets/js/app.js)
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
This document explains the zoom controls system that lets users adjust text size for accessibility. It covers:
- CSS custom property implementation using --font-scale
- Bounded zoom range (0–100%) and how it maps to visual scaling
- Smooth scaling behavior for Arabic, Latin transliteration, and translation text
- Button interaction handling with press feedback
- Persistent storage of zoom preferences
- Real-time preview of zoom changes
- Examples of how zoom levels affect typography
- Accessibility considerations for text scaling
- Integration with the reading interface for optimal readability across screen sizes

## Project Structure
The zoom feature spans three layers:
- HTML defines the zoom control UI elements and their container within the detail toolbar
- CSS defines the --font-scale custom property and applies it to typography classes for smooth scaling
- JavaScript handles user interactions, persists preferences, and updates the CSS variable in real time

```mermaid
graph TB
A["HTML<br/>Zoom buttons + value display"] --> B["JavaScript<br/>Event handlers + state"]
B --> C["CSS Custom Property<br/>--font-scale on root"]
C --> D["Typography Classes<br/>Arabic, Latin, Indo"]
B --> E["LocalStorage<br/>Persist zoom level"]
```

**Diagram sources**
- [index.html:104-108](file://index.html#L104-L108)
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [app.js:57-73](file://assets/js/app.js#L57-L73)

**Section sources**
- [index.html:104-108](file://index.html#L104-L108)
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [app.js:260-261](file://assets/js/app.js#L260-L261)

## Core Components
- Zoom control UI: two buttons (zoom out/in) and a numeric value indicator inside a rounded toolbar
- CSS custom property: --font-scale defined at the root and applied to font-size calculations
- State and persistence: current zoom level stored in memory and persisted to local storage
- Event binding: click handlers update state, persist, apply CSS, and provide press feedback

Key responsibilities:
- Update --font-scale when zoom changes
- Clamp values to 0–100%
- Persist preference across sessions
- Provide immediate visual feedback

**Section sources**
- [index.html:104-108](file://index.html#L104-L108)
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:613-629](file://assets/css/style.css#L613-L629)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [app.js:684-685](file://assets/js/app.js#L684-L685)

## Architecture Overview
The zoom system follows a simple reactive pattern:
- User clicks a zoom button
- JavaScript clamps and updates the zoom state
- The new value is saved to local storage
- The CSS variable --font-scale is updated on the ayah list element
- Typography classes read --font-scale via calc() to scale fonts smoothly

```mermaid
sequenceDiagram
participant U as "User"
participant Btn as "Zoom Buttons"
participant JS as "JavaScript"
participant LS as "LocalStorage"
participant CSS as "CSS --font-scale"
participant Text as "Typography"
U->>Btn : Click A+ or A-
Btn->>JS : handleZoomPress(type, delta)
JS->>JS : clamp to 0..100
JS->>LS : save quranZoomLevel
JS->>CSS : set --font-scale on ayah-list
CSS->>Text : recalc font-size via calc()
Text-->>U : visible text scales smoothly
```

**Diagram sources**
- [index.html:104-108](file://index.html#L104-L108)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [style.css:643-686](file://assets/css/style.css#L643-L686)

## Detailed Component Analysis

### Zoom Control UI
- Container: .zoom-controls groups the buttons and value
- Buttons: #btn-zoom-out and #btn-zoom-in with tap-effect class for consistent press feedback
- Value display: #zoom-value shows the current zoom percentage

Behavior:
- Buttons are styled as circular controls with compact sizing
- Pressed state uses a shared pressed style for visual feedback

**Section sources**
- [index.html:104-108](file://index.html#L104-L108)
- [style.css:613-629](file://assets/css/style.css#L613-L629)

### CSS Custom Property Implementation (--font-scale)
- Root definition: --font-scale is declared in :root with a default value
- Application: the ayah list element receives an inline style setting --font-scale based on the current zoom level
- Typography usage: font sizes use calc() multiplying base sizes by var(--font-scale), ensuring proportional scaling for all text types

Effects:
- Arabic text (.ayah-arabic) scales proportionally while maintaining line height and RTL layout
- Latin transliteration (.ayah-latin) scales consistently
- Indonesian translation (.ayah-indo) scales consistently
- Bismillah header (.bismillah) also scales with the same factor

Responsive notes:
- On smaller screens, base font sizes change; --font-scale still applies multiplicatively to maintain relative scaling

**Section sources**
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [style.css:772-783](file://assets/css/style.css#L772-L783)

### Bounded Zoom Range (0–100%)
- Input validation: zoom values are parsed and clamped to integers between 0 and 100
- Persistence: only valid values are saved to local storage
- Default: if no valid value exists, a safe default is used

Mapping to visual scale:
- The code computes a multiplier from the bounded zoom level and sets --font-scale accordingly
- This ensures predictable, bounded scaling without extreme over/under zoom

**Section sources**
- [app.js:43-46](file://assets/js/app.js#L43-L46)
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [app.js:260-261](file://assets/js/app.js#L260-L261)

### Button Interaction Handling and Press Feedback
- Click handlers: bound to #btn-zoom-out and #btn-zoom-in, calling a handler with direction and step
- Press feedback: global pointer event listeners add/remove an is-pressed class for consistent tactile feedback across interactive elements
- Visual pressed state: zoom buttons also toggle a pressed class briefly to indicate action

Accessibility:
- Buttons are native <button> elements with proper semantics
- Global press feedback improves perceived interactivity for touch and mouse

**Section sources**
- [app.js:684-685](file://assets/js/app.js#L684-L685)
- [app.js:650-663](file://assets/js/app.js#L650-L663)
- [style.css:187-207](file://assets/css/style.css#L187-L207)
- [style.css:624-629](file://assets/css/style.css#L624-L629)

### Persistent Storage of Zoom Preferences
- Storage keys: zoom level is stored under a dedicated key
- Sanitization: on load, stored values are validated and normalized before being used
- Safe access: storage operations are wrapped to handle errors gracefully

Behavior:
- On app start, the sanitized zoom preference is loaded and applied immediately
- Any subsequent zoom change updates storage synchronously

**Section sources**
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [app.js:95-97](file://assets/js/app.js#L95-L97)
- [app.js:260-261](file://assets/js/app.js#L260-L261)

### Real-Time Preview of Zoom Changes
- Immediate update: applying --font-scale triggers CSS recalculations instantly
- No reflow-heavy operations: only a single CSS variable update per change
- Visual continuity: typography scales smoothly due to calc-based sizing

**Section sources**
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:643-686](file://assets/css/style.css#L643-L686)

### How Zoom Levels Affect Typography (Examples)
- At 0% zoom: text renders at the base size defined by responsive styles
- At 50% zoom: text appears larger than base but not doubled
- At 100% zoom: text reaches maximum intended scale for comfortable reading
- All text types (Arabic, Latin, Indonesian) scale uniformly, preserving layout relationships

Note: The exact multiplier mapping is computed internally; the important outcome is that the visual scale remains bounded and proportional.

**Section sources**
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [style.css:772-783](file://assets/css/style.css#L772-L783)
- [app.js:260-261](file://assets/js/app.js#L260-L261)

### Accessibility Considerations for Text Scaling
- Proportional scaling: using a single CSS variable ensures consistent scaling across all text types
- Bounded range: prevents excessive zoom that could break layouts or cause overflow
- Native controls: buttons are semantic and keyboard accessible
- Reduced motion: animations respect prefers-reduced-motion where applicable
- High contrast themes: zoom works independently of theme, maintaining readability in both light and dark modes

Best practices:
- Keep line heights and spacing sufficient at higher zoom levels
- Avoid fixed widths that may wrap awkwardly at large scales
- Ensure focus indicators remain visible after zoom changes

**Section sources**
- [style.css:122-130](file://assets/css/style.css#L122-L130)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:260-261](file://assets/js/app.js#L260-L261)

### Integration with the Reading Interface
- Placement: zoom controls sit in the detail toolbar alongside navigation and lock controls
- Scope: --font-scale is applied to the ayah list so only reading content scales, keeping headers and toolbars stable
- Responsive behavior: mobile and desktop breakpoints adjust base font sizes; --font-scale multiplies these appropriately
- Desktop detail view: grid-based layout adapts to scaled text without breaking alignment

**Section sources**
- [index.html:91-112](file://index.html#L91-L112)
- [style.css:597-629](file://assets/css/style.css#L597-L629)
- [style.css:792-839](file://assets/css/style.css#L792-L839)
- [style.css:1173-1548](file://assets/css/style.css#L1173-L1548)

## Dependency Analysis
```mermaid
graph LR
HTML["index.html<br/>Zoom UI"] --> JS["app.js<br/>Event binding + state"]
JS --> CSSVar["style.css<br/>--font-scale"]
CSSVar --> Types["style.css<br/>Typography classes"]
JS --> LS["LocalStorage<br/>Persist zoom"]
```

**Diagram sources**
- [index.html:104-108](file://index.html#L104-L108)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:57-73](file://assets/js/app.js#L57-L73)

**Section sources**
- [index.html:104-108](file://index.html#L104-L108)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:57-73](file://assets/js/app.js#L57-L73)

## Performance Considerations
- Minimal DOM updates: only one CSS variable change per zoom adjustment
- Efficient selectors: scoped to the ayah list to avoid unnecessary recalculations
- Debounced scroll tracking elsewhere does not impact zoom performance
- Using calc() for font sizes avoids heavy layout thrashing during zoom changes

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Zoom not persisting: ensure local storage is enabled and not blocked by browser settings; verify sanitized storage reads/writes
- No visual change: confirm --font-scale is being set on the ayah list and that typography classes use var(--font-scale)
- Inconsistent scaling: check that all relevant text elements use calc() with var(--font-scale)
- Press feedback missing: verify global pointer listeners are active and target elements have appropriate classes

**Section sources**
- [app.js:57-73](file://assets/js/app.js#L57-L73)
- [app.js:260-261](file://assets/js/app.js#L260-L261)
- [style.css:643-686](file://assets/css/style.css#L643-L686)
- [app.js:650-663](file://assets/js/app.js#L650-L663)

## Conclusion
The zoom controls system provides an accessible, persistent, and performant way to adjust text size for better readability. By leveraging a single CSS custom property and bounded logic, it delivers smooth scaling across Arabic, Latin, and translation text while integrating cleanly into the reading interface. The design respects user preferences, offers immediate visual feedback, and maintains layout integrity across devices and themes.

[No sources needed since this section summarizes without analyzing specific files]