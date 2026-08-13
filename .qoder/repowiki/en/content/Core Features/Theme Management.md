# Theme Management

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
This document explains the theme management system that supports light and dark modes for the application. It covers:
- CSS custom properties architecture for theming
- Class-based theme switching mechanism on the body element
- Persistent storage of user preferences using localStorage
- Smooth transition animations between themes
- Default theme detection and integration with the application’s color scheme
- Examples of how themes are applied to UI components
- The toggle button implementation and its behavior
- How localStorage is used to maintain theme preferences across sessions

## Project Structure
The theme system spans three primary files:
- HTML defines the theme toggle control and page structure
- CSS defines theme variables, theme classes, and transitions
- JavaScript initializes the theme, handles toggling, and persists preferences

```mermaid
graph TB
HTML["index.html<br/>Theme toggle button"] --> JS["assets/js/app.js<br/>initThemeToggle, applyTheme"]
JS --> CSS["assets/css/style.css<br/>CSS variables, .theme-dark/.theme-light, transitions"]
JS --> LS["localStorage<br/>'quranTheme'"]
CSS --> UI["UI components<br/>header, cards, ayah items, buttons"]
```

**Diagram sources**
- [index.html:16-42](file://index.html#L16-L42)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:1-66](file://assets/css/style.css#L1-L66)

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [style.css:1-66](file://assets/css/style.css#L1-L66)
- [app.js:257-259](file://assets/js/app.js#L257-L259)

## Core Components
- CSS Custom Properties (variables): Centralized color tokens define light and dark palettes. They are scoped via :root and overridden by theme classes.
- Theme Classes: body.theme-light and body.theme-dark switch variable values across the entire DOM.
- Transition System: A dedicated class triggers smooth transitions for colors, borders, shadows, and SVG strokes during theme changes.
- Toggle Button: A header button switches between themes and updates persistent storage.
- Persistence: The chosen theme is stored in localStorage under a specific key and restored on load.

Key responsibilities:
- style.css: Defines variables, theme classes, and transition rules.
- app.js: Initializes theme, applies it, toggles on click, and persists preference.
- index.html: Provides the theme-toggle button and initial markup.

**Section sources**
- [style.css:1-66](file://assets/css/style.css#L1-L66)
- [style.css:75-130](file://assets/css/style.css#L75-L130)
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [index.html:16-42](file://index.html#L16-L42)

## Architecture Overview
The theme system follows a simple, robust pattern:
- On load, the script reads the saved theme from localStorage and applies it immediately to avoid flash.
- When the user clicks the theme toggle, the script computes the next theme, applies it, and saves the choice.
- CSS variables update instantly; transitions animate the change smoothly.
- All themed components consume variables, so no per-component logic is required.

```mermaid
sequenceDiagram
participant User as "User"
participant HTML as "index.html"
participant JS as "app.js"
participant LS as "localStorage"
participant CSS as "style.css"
User->>HTML : Click theme-toggle
HTML-->>JS : Event listener triggers
JS->>LS : Read 'quranTheme'
LS-->>JS : Current or default theme
JS->>JS : Compute next theme
JS->>CSS : Apply body.theme-light / body.theme-dark
JS->>LS : Save new theme
CSS-->>User : Smooth transition of colors/shadows
```

**Diagram sources**
- [index.html:16-42](file://index.html#L16-L42)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:28-66](file://assets/css/style.css#L28-L66)

## Detailed Component Analysis

### CSS Custom Properties Architecture
- Variables are defined at :root for the default (light) palette.
- A dark palette overrides these variables under body.theme-dark.
- A separate body.theme-light block explicitly sets the light palette for clarity and explicitness.
- Transitions are configured via custom properties for duration and easing, ensuring consistent timing across the app.

How components use variables:
- Backgrounds, surfaces, text colors, borders, accents, shadows, and panel backgrounds all reference variables.
- This ensures any component automatically adapts when the theme class changes.

Transition strategy:
- A comprehensive selector list enables transitions for background-color, color, border-color, box-shadow, and opacity during theme changes.
- SVG elements transition stroke and fill.
- View transitions are tuned via ::view-transition-old/new with reduced motion support.

**Section sources**
- [style.css:1-24](file://assets/css/style.css#L1-L24)
- [style.css:28-66](file://assets/css/style.css#L28-L66)
- [style.css:75-130](file://assets/css/style.css#L75-L130)

### Class-Based Theme Switching Mechanism
- The script removes existing theme classes and adds the target one based on the computed value.
- Only valid values ('dark' or 'light') are accepted; otherwise, it defaults to light.
- The class is applied to the body element, which cascades to all children.

Behavior highlights:
- Immediate application avoids visual flicker.
- The same function is used both on initialization and on toggle.

**Section sources**
- [app.js:99-101](file://assets/js/app.js#L99-L101)
- [app.js:257-259](file://assets/js/app.js#L257-L259)

### Persistent Storage of User Preferences
- The current theme is stored under a single key in localStorage.
- Safe wrappers handle read/write/remove operations and gracefully ignore errors (e.g., quota exceeded).
- On load, the stored value is read and applied before rendering to prevent flashes.

Storage keys used by the theme system:
- Theme preference: stored under a dedicated key and validated to be either 'dark' or 'light'.

**Section sources**
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:257-259](file://assets/js/app.js#L257-L259)

### Smooth Transition Animations Between Themes
- Transition properties include background-color, color, border-color, box-shadow, and opacity.
- SVG stroke and fill also transition.
- Duration and easing are controlled by CSS variables for consistency.
- Reduced motion preferences disable or minimize animations for accessibility.

Implementation notes:
- A transitional class is used to scope transitions only when needed.
- View transitions are configured with custom timing functions.

**Section sources**
- [style.css:75-130](file://assets/css/style.css#L75-L130)

### Default Theme Detection and Integration with Color Scheme
- If no preference is found or if an invalid value is stored, the system defaults to light mode.
- The root color scheme allows browsers to render native form controls consistently in both light and dark modes.

Integration points:
- The body class drives variable overrides.
- Components rely solely on variables, so they automatically adapt without extra logic.

**Section sources**
- [app.js:99-101](file://assets/js/app.js#L99-L101)
- [style.css:75-79](file://assets/css/style.css#L75-L79)

### Theme Application to UI Components
Examples of components that inherit theme via variables:
- Header background and borders
- Search input background and focus states
- Surah cards, numbers, and details
- Ayah items, badges, Arabic and translation text
- Modal overlays and buttons
- Zoom controls and lock buttons

These components do not need theme-specific code; they simply consume variables that change with the theme class.

**Section sources**
- [style.css:209-310](file://assets/css/style.css#L209-L310)
- [style.css:445-560](file://assets/css/style.css#L445-L560)
- [style.css:631-745](file://assets/css/style.css#L631-L745)

### Toggle Button Implementation
- The button resides in the header and contains sun and moon icons.
- Clicking the button triggers a theme transition:
  - Reads the current theme from storage
  - Computes the opposite theme
  - Applies the corresponding body class
  - Saves the new preference

Accessibility:
- The button includes an aria-label and title for assistive technologies.

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [app.js:257-259](file://assets/js/app.js#L257-L259)

### localStorage Integration Details
- Reading: A safe getter returns null on error, preventing crashes.
- Writing: Values are stringified and written safely.
- Removing: Used to clear invalid or unwanted entries.
- Validation: Only 'dark' or 'light' are accepted; otherwise, defaults to light.

Error handling:
- All storage calls are wrapped to catch exceptions and continue operation even if storage is unavailable.

**Section sources**
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:257-259](file://assets/js/app.js#L257-L259)

## Dependency Analysis
The theme system has minimal dependencies and clear boundaries:
- HTML provides the interactive control.
- JavaScript orchestrates state and persistence.
- CSS encapsulates all visual aspects through variables and classes.

```mermaid
graph LR
A["index.html<br/>#theme-toggle"] --> B["app.js<br/>initThemeToggle()"]
B --> C["app.js<br/>applyTheme(theme)"]
C --> D["style.css<br/>.theme-dark / .theme-light"]
C --> E["localStorage<br/>'quranTheme'"]
D --> F["All themed components"]
```

**Diagram sources**
- [index.html:16-42](file://index.html#L16-L42)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:28-66](file://assets/css/style.css#L28-L66)

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:28-66](file://assets/css/style.css#L28-L66)

## Performance Considerations
- Variable-driven theming minimizes reflows: changing one class updates many styles efficiently.
- Transitions are scoped to relevant properties and durations to avoid heavy repaints.
- Reduced motion media query disables animations for users who prefer less motion.
- Safe storage wrappers prevent blocking or throwing on failures.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Theme does not persist:
  - Ensure localStorage is available and not blocked by browser settings.
  - Verify that the theme key is being set and read correctly.
- Flash of wrong theme on load:
  - Confirm that the theme is applied before rendering content.
  - Check that the default fallback is correct.
- Animations too slow or disabled unexpectedly:
  - Inspect reduced motion settings.
  - Verify transition variables and classes are present.

Relevant implementation references:
- Safe storage helpers and validation
- Theme application and defaulting
- Transition configuration and reduced motion

**Section sources**
- [app.js:95-101](file://assets/js/app.js#L95-L101)
- [app.js:257-259](file://assets/js/app.js#L257-L259)
- [style.css:75-130](file://assets/css/style.css#L75-L130)

## Conclusion
The theme management system uses a clean separation of concerns:
- CSS variables and classes define the look and feel.
- JavaScript manages state, persistence, and user interactions.
- HTML exposes the toggle control.

This design ensures:
- Consistent theming across all components
- Smooth, accessible transitions
- Reliable persistence of user preferences
- Minimal coupling and easy maintenance

[No sources needed since this section summarizes without analyzing specific files]