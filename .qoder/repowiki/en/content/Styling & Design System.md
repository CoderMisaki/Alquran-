# Styling & Design System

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
10. [Appendices](#appendices)

## Introduction
This document describes the styling and design system for the Al-Qur'an Indonesia application. It covers the CSS architecture, mobile-first responsive patterns, theme system (light/dark), typography using Google Fonts (Amiri for Arabic text, Inter for UI), animations, accessibility considerations, component styling patterns, color schemes, spacing systems, and cross-browser compatibility approaches.

## Project Structure
The styling system is implemented as a single stylesheet with semantic class names and CSS custom properties for theming. The HTML structure provides semantic landmarks and accessible attributes that the styles target. JavaScript toggles classes to drive theme transitions and view states.

```mermaid
graph TB
A["index.html<br/>Semantic markup + Google Fonts"] --> B["style.css<br/>CSS variables, components, themes, breakpoints"]
A --> C["app.js<br/>Runtime state classes (theme, views)"]
B --> D["Components:<br/>Header, Cards, Ayah list, Modals, Toasts"]
C --> E["Theme toggle / View modes<br/>body.theme-light|dark, body.in-surah-detail, body.desktop-quran-detail"]
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-1642](file://assets/css/style.css#L1-L1642)
- [app.js:466-467](file://assets/js/app.js#L466-L467)

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [style.css:1-1642](file://assets/css/style.css#L1-L1642)

## Core Components
- Theme system via CSS custom properties on :root and overridden per theme and breakpoint.
- Typography system using Google Fonts: Amiri for Arabic content; Inter for UI text.
- Responsive layout with mobile-first base styles and media queries at 768px and 1024px+.
- Animation system with keyframes and smooth transitions for theme switching and interactions.
- Accessible UI elements with ARIA labels and semantic HTML.

Key implementation highlights:
- CSS custom properties define colors, surfaces, borders, shadows, accent colors, and timing functions.
- Theme classes on body switch palettes and adjust visual depth.
- Media queries adapt layouts for mobile, tablet, and desktop, including a desktop detail mode.
- Animations include slide-in, modal slide-up, toast slide-up, flash highlight, and fade-in.
- Accessibility includes aria-label attributes and semantic tags like header, main, button, and input.

**Section sources**
- [style.css:1-130](file://assets/css/style.css#L1-L130)
- [style.css:137-151](file://assets/css/style.css#L137-L151)
- [style.css:153-195](file://assets/css/style.css#L153-L195)
- [index.html:16-42](file://index.html#L16-L42)

## Architecture Overview
The design system follows a layered approach:
- Base layer: CSS reset, global variables, typography, and core utilities.
- Theme layer: Light and dark palettes via body classes and variable overrides.
- Component layer: Header, cards, ayah items, modals, toasts, and controls.
- Responsive layer: Mobile-first rules with progressive enhancements at larger breakpoints.
- State layer: Body classes control view modes (e.g., reading detail, desktop split).

```mermaid
flowchart TD
Root[":root variables"] --> Themes["body.theme-light / body.theme-dark overrides"]
Themes --> Components["Component styles<br/>(header, cards, ayah, modals)"]
Components --> States["State classes<br/>(in-surah-detail, desktop-quran-detail)"]
States --> Breakpoints["@media queries<br/>768px, 1024px+, 1280px+"]
Breakpoints --> UX["Animations & transitions<br/>keyframes, view transitions"]
```

**Diagram sources**
- [style.css:1-130](file://assets/css/style.css#L1-L130)
- [style.css:747-786](file://assets/css/style.css#L747-L786)
- [style.css:792-839](file://assets/css/style.css#L792-L839)
- [style.css:848-1548](file://assets/css/style.css#L848-L1548)

## Detailed Component Analysis

### Theme System and Color Tokens
- Centralized tokens in :root for background, surface, text, border, accent, panel, and shadow values.
- Theme-specific overrides for light and dark modes, plus additional desktop overrides for refined visuals.
- Smooth transitions applied during theme changes using a dedicated transitioning class and CSS variables for duration and easing.
- Reduced motion support respects user preferences by minimizing animation durations.

Practical implications:
- Consistent color usage across components via variables.
- Predictable theme switching behavior with controlled timing.
- Enhanced readability and contrast in both modes.

**Section sources**
- [style.css:1-66](file://assets/css/style.css#L1-L66)
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [style.css:848-894](file://assets/css/style.css#L848-L894)

### Typography System
- Google Fonts loaded in the document head: Amiri for Arabic text and Inter for UI elements.
- Body uses Inter; Arabic content uses Amiri with appropriate line-height and direction settings.
- Font scaling supported via a CSS variable to allow dynamic adjustments.

Usage patterns:
- Arabic headings and verses use Amiri with right-to-left alignment.
- UI text uses Inter with consistent weights and sizes.

**Section sources**
- [index.html:7-11](file://index.html#L7-L11)
- [style.css:137-145](file://assets/css/style.css#L137-L145)
- [style.css:643-646](file://assets/css/style.css#L643-L646)
- [style.css:670-675](file://assets/css/style.css#L670-L675)

### Responsive Layout and Breakpoints
- Mobile-first base styles ensure usability on small screens.
- At 768px: header stacks vertically, ayah layout reflows, and grid adapts.
- At 1024px+: enhanced desktop layout with glassmorphism panels, refined grids, and a split view when reading a surah.
- At 1280px+: max-width constraints for large screens.

Layout highlights:
- Surah grid uses auto-fill with minimum card widths for fluid responsiveness.
- Detail view switches to a two-column layout on desktop for side-by-side navigation and reading.

**Section sources**
- [style.css:747-786](file://assets/css/style.css#L747-L786)
- [style.css:792-839](file://assets/css/style.css#L792-L839)
- [style.css:848-1548](file://assets/css/style.css#L848-L1548)
- [style.css:1550-1556](file://assets/css/style.css#L1550-L1556)

### Animations and Transitions
- Keyframe animations: slide-in, modal slide-up, toast slide-up, flash highlight, fade-in, collapse card, and loader movement.
- Transition system for theme changes with configurable duration and easing.
- Tap effects provide tactile feedback on interactive elements.
- View transition hooks are prepared for smooth theme switching.

Accessibility note:
- Respects prefers-reduced-motion by shortening or disabling animations where appropriate.

**Section sources**
- [style.css:153-195](file://assets/css/style.css#L153-L195)
- [style.css:329-360](file://assets/css/style.css#L329-L360)
- [style.css:81-130](file://assets/css/style.css#L81-L130)

### Accessibility and Semantic Structure
- Semantic HTML elements: header, main, buttons, inputs, and containers.
- ARIA attributes used for screen readers (e.g., aria-label on logo and theme toggle).
- Focus-friendly inputs with explicit user-select handling.
- Safe-area insets and sticky positioning improve mobile ergonomics.

Best practices observed:
- Buttons have type attributes and clear labels.
- Decorative icons use aria-hidden to avoid noise for assistive technologies.

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [style.css:132-151](file://assets/css/style.css#L132-L151)
- [style.css:1568-1596](file://assets/css/style.css#L1568-L1596)

### Component Styling Patterns
- Header: Sticky, blurred backdrop, flexible controls, search container with icon and clear button.
- Continue Reading Card: Gradient background, swipe-like visual cues, and compact layout on desktop.
- Surah Cards: Grid-based, hover lift and glow, number badge with rotation, Arabic name aligned right.
- Ayah Items: Number badge, Arabic verse with RTL, Latin transliteration, Indonesian translation.
- Modals: Centered overlay with blur, slide-up entrance, grid for Juz selection, action buttons.
- Toasts: Bottom-centered notifications with slide-up animation and error variant.

Cross-browser compatibility:
- Backdrop filters and masks used with vendor prefixes where applicable.
- Scrollbar customization for WebKit browsers.
- User-select and tap-highlight disabled globally for app-like feel, except inputs.

**Section sources**
- [style.css:209-325](file://assets/css/style.css#L209-L325)
- [style.css:391-443](file://assets/css/style.css#L391-L443)
- [style.css:445-560](file://assets/css/style.css#L445-L560)
- [style.css:631-686](file://assets/css/style.css#L631-L686)
- [style.css:688-745](file://assets/css/style.css#L688-L745)
- [style.css:824-839](file://assets/css/style.css#L824-L839)

### Spacing and Layout Systems
- Consistent padding and margins using relative units.
- Flexbox and Grid for layout composition.
- Gap utilities via flex/grid gap properties.
- Max-width constraints for readability on large screens.

Examples:
- Header uses percentage-based horizontal padding and fixed height.
- Main content area centers and constrains width.
- Grid columns adapt based on viewport size.

**Section sources**
- [style.css:209-234](file://assets/css/style.css#L209-L234)
- [style.css:322-325](file://assets/css/style.css#L322-L325)
- [style.css:445-447](file://assets/css/style.css#L445-L447)

### Cross-Browser Compatibility Approaches
- Vendor-prefixed backdrop-filter and mask-image for broader support.
- Custom scrollbar styling scoped to WebKit.
- Graceful degradation for advanced features while maintaining core functionality.

**Section sources**
- [style.css:209-218](file://assets/css/style.css#L209-L218)
- [style.css:896-928](file://assets/css/style.css#L896-L928)
- [style.css:824-839](file://assets/css/style.css#L824-L839)

## Dependency Analysis
The styling depends on:
- HTML structure providing semantic elements and classes targeted by CSS.
- JavaScript toggling body classes to activate themes and view states.
- Google Fonts referenced in the document head.

```mermaid
sequenceDiagram
participant U as "User"
participant H as "HTML"
participant S as "style.css"
participant J as "app.js"
U->>H : Open page
H->>S : Load stylesheet
H->>J : Load script
U->>J : Toggle theme
J->>H : Add/remove body.theme-light|dark
H->>S : Apply theme variables and transitions
S-->>U : Visual update with smooth transition
```

**Diagram sources**
- [index.html:16-42](file://index.html#L16-L42)
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [app.js:466-467](file://assets/js/app.js#L466-L467)

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [app.js:466-467](file://assets/js/app.js#L466-L467)

## Performance Considerations
- Use of CSS variables reduces recalculation overhead during theme changes.
- Will-change hints and transform-based animations leverage GPU acceleration.
- Reduced motion media query ensures performance and comfort for sensitive users.
- Desktop-only enhancements (glassmorphism, gradients) are gated behind breakpoints to preserve mobile performance.

Recommendations:
- Keep animations minimal and prefer transforms and opacity for smoother experiences.
- Avoid heavy repaints by limiting layout-triggering properties in animations.
- Test on low-end devices to validate performance of backdrop filters and complex gradients.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Theme not applying smoothly: Ensure the transitioning class is present during theme changes and that CSS variables are correctly overridden.
- Arabic text alignment issues: Verify RTL direction and font-family assignments for Arabic elements.
- Modal visibility problems: Check hidden utility classes and z-index stacking contexts.
- Search bar overlap on mobile: Confirm media query adjustments for header stacking and safe-area insets.

Debugging tips:
- Inspect computed styles for CSS variables to confirm theme activation.
- Use browser dev tools to check for reduced motion preferences affecting animations.
- Validate semantic structure and ARIA attributes for accessibility compliance.

**Section sources**
- [style.css:81-130](file://assets/css/style.css#L81-L130)
- [style.css:670-675](file://assets/css/style.css#L670-L675)
- [style.css:688-745](file://assets/css/style.css#L688-L745)
- [style.css:1568-1596](file://assets/css/style.css#L1568-L1596)

## Conclusion
The Al-Qur'an Indonesia application employs a robust, mobile-first CSS architecture with a comprehensive theme system, thoughtful typography, and accessible UI patterns. The design leverages CSS custom properties for consistent theming, responsive breakpoints for adaptive layouts, and animations for engaging interactions. The result is a performant, accessible, and visually cohesive experience across devices and modes.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Breakpoint Summary
- Base: Mobile-first defaults.
- 768px: Tablet adjustments for header stacking and ayah layout.
- 1024px+: Desktop enhancements, glassmorphism panels, and split detail view.
- 1280px+: Larger max-width constraints.

**Section sources**
- [style.css:747-786](file://assets/css/style.css#L747-L786)
- [style.css:792-839](file://assets/css/style.css#L792-L839)
- [style.css:848-1548](file://assets/css/style.css#L848-L1548)
- [style.css:1550-1556](file://assets/css/style.css#L1550-L1556)

### Accessibility Checklist
- Semantic HTML landmarks and roles.
- ARIA labels on interactive and decorative elements.
- Keyboard navigability and focus management.
- Respect for reduced motion preferences.

**Section sources**
- [index.html:16-42](file://index.html#L16-L42)
- [style.css:132-151](file://assets/css/style.css#L132-L151)
- [style.css:122-130](file://assets/css/style.css#L122-L130)