# Getting Started

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [index.html](file://index.html)
- [assets/js/app.js](file://assets/js/app.js)
- [assets/css/style.css](file://assets/css/style.css)
- [tests/test-setup.js](file://tests/test-setup.js)
- [tests/app.test.js](file://tests/app.test.js)
- [tests/security.test.js](file://tests/security.test.js)
- [vercel.json](file://vercel.json)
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
This guide helps you set up and run the Al-Qur'an Indonesia application locally, understand its structure, and verify that everything works correctly. The app is a static client-side web application that loads Surah data from an external API and provides features like search, Juz filtering, reading progress, theme switching, and zoom control. It includes Node-based tests to validate behavior and security constraints.

## Project Structure
The repository is organized as a simple static site with assets and tests:
- index.html: Main entry point for the browser UI.
- assets/js/app.js: Core application logic (fetching data, rendering UI, handling interactions).
- assets/css/style.css: Styles for light/dark themes and responsive layout.
- tests/: Node test suite using the built-in Node test runner.
- vercel.json: Deployment configuration and security headers for Vercel.
- package.json: Project metadata and npm scripts for testing and security audits.

```mermaid
graph TB
A["index.html"] --> B["assets/js/app.js"]
A --> C["assets/css/style.css"]
D["tests/app.test.js"] --> E["assets/js/app.js"]
F["tests/security.test.js"] --> E
G["tests/test-setup.js"] --> E
H["vercel.json"] --> A
I["package.json"] --> D
I --> F
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [assets/css/style.css:1-200](file://assets/css/style.css#L1-L200)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)

**Section sources**
- [package.json:1-12](file://package.json#L1-L12)
- [index.html:1-153](file://index.html#L1-L153)

## Core Components
- Browser UI: index.html defines the page structure and links to styles and scripts.
- Application Logic: assets/js/app.js handles data fetching, state management, UI rendering, user interactions, and local storage preferences.
- Styling: assets/css/style.css provides theme variables, animations, and responsive design.
- Tests: tests/ contains unit and security tests executed via Node.
- Deployment Config: vercel.json configures security headers and rewrites for safe deployment.

Key responsibilities:
- Fetching Surah and Juz data from a remote API with fallbacks.
- Rendering lists and detail views for Surahs and Ayahs.
- Managing user preferences (theme, zoom, last read position, Juz filter).
- Providing search and filtering capabilities.
- Running tests to ensure correctness and security posture.

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [assets/css/style.css:1-200](file://assets/css/style.css#L1-L200)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [vercel.json:1-39](file://vercel.json#L1-L39)

## Architecture Overview
At runtime, the browser loads index.html, which includes app.js and style.css. The script initializes UI components, fetches Surah data from a remote API, renders lists, and handles user interactions. LocalStorage persists preferences such as theme, zoom level, and last read position. Tests use a minimal DOM/storage mock to validate behavior without a real browser.

```mermaid
sequenceDiagram
participant User as "User"
participant Browser as "Browser"
participant HTML as "index.html"
participant App as "assets/js/app.js"
participant API as "Remote API"
participant Storage as "LocalStorage"
User->>Browser : Open index.html
Browser->>HTML : Load page
HTML->>App : Include script
App->>API : Fetch surah list
API-->>App : Surah data
App->>Storage : Read preferences (theme, zoom, last read)
App->>Browser : Render UI (list/detail)
User->>App : Interact (search, filter, navigate)
App->>Storage : Update preferences
App->>API : Fetch surah/juz details when needed
API-->>App : Detail data
App->>Browser : Update UI
```

**Diagram sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)

## Detailed Component Analysis

### Installation Requirements
- Node.js environment: Required to run tests and npm scripts.
- npm: Used to execute test and audit commands defined in package.json.

No additional server or build step is required to run the app in the browser; it is a static site.

**Section sources**
- [package.json:1-12](file://package.json#L1-L12)

### Local Development Setup
1. Clone the repository to your machine.
2. Ensure Node.js and npm are installed.
3. No dependency installation is required because there are no dependencies listed in package.json.
4. Open index.html directly in a modern browser to run the app.

Notes:
- The app uses network requests to fetch data; ensure your environment allows outbound HTTPS connections to the configured API domains.
- For development convenience, you can serve index.html via any static file server if you prefer not to open it directly from the filesystem.

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)

### Running the Application Locally
- Open index.html in a browser.
- The app will load styles and scripts, then fetch the Surah list and render the interface.
- Use the search bar to find Surahs by name, number, or translation.
- Use the Juz filter modal to view Surahs within a specific Juz.
- Toggle theme between light and dark modes.
- Adjust text size using zoom controls.
- Continue reading resumes at the last viewed Ayah.

Verification steps:
- Confirm the Surah list appears after loading.
- Search for a known Surah (e.g., “Al-Baqarah”) and verify results.
- Open a Surah detail view and confirm Arabic, Indonesian, and transliteration texts are displayed.
- Switch theme and confirm visual changes persist across sessions via LocalStorage.

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)

### Understanding the Project Structure
- index.html: Entry point; includes CSS and JS; defines UI elements and modals.
- assets/js/app.js: Implements core logic including:
  - Data fetching with timeouts and abort controllers.
  - Input validation and sanitization for API responses and storage values.
  - Rendering functions for Surah lists and detail views.
  - Event binding for search, navigation, theme toggle, zoom, and swipe gestures.
  - LocalStorage helpers for safe reads/writes.
- assets/css/style.css: Theme variables, transitions, animations, and responsive rules.
- tests/: Unit and security tests validating behavior and constraints.
- vercel.json: Security headers and rewrite rules for safe deployment.
- package.json: Scripts for running tests and security audits.

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [assets/css/style.css:1-200](file://assets/css/style.css#L1-L200)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)

### Running Tests
Use npm scripts defined in package.json to run tests and security audits:
- Run all tests: npm test
- Audit critical vulnerabilities: npm run security:audit
- Audit production dependencies: npm run security:deps
- Build pipeline for deployment: npm run vercel-build (runs tests and audits)

Test setup mocks document, window, and localStorage so tests can run in Node without a browser.

What the tests cover:
- Core functionality: search normalization, filtering, last-read swipe behavior, storage safety.
- Security checks: absence of inline event handlers, no unsafe-inline, no dangerous DOM sinks, only allowed fetch usage, input validation, and safe storage handling.

**Section sources**
- [package.json:1-12](file://package.json#L1-L12)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)

### Basic Usage Examples
- Search: Type part of a Surah name or number into the search input; results update dynamically.
- Filter by Juz: Open the Juz filter modal, select a Juz, and view related Surahs.
- Navigate Surahs: Use previous/next buttons in the detail view to move between Surahs.
- Zoom: Increase or decrease font scale using zoom controls; preference is saved.
- Theme: Toggle between light and dark modes; preference is saved.
- Continue Reading: Resume at the last viewed Ayah; swipe left to dismiss the banner.

These behaviors are implemented in the application script and styled via CSS.

**Section sources**
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [assets/css/style.css:1-200](file://assets/css/style.css#L1-L200)

## Dependency Analysis
- Runtime dependencies: None declared in package.json; the app runs as a static site.
- External services:
  - Remote API for Quran data (allowed origins enforced in code).
  - Fonts hosted on Google Fonts (allowed in CSP).
- Test dependencies: Uses Node’s built-in test runner and assert module; no extra packages required.

Security-related constraints:
- Only specified origins are allowed for network requests.
- Content Security Policy in deployment config restricts sources for scripts, styles, fonts, and connections.
- Rewrites block access to sensitive paths during deployment.

```mermaid
graph LR
App["assets/js/app.js"] --> API["Remote API"]
App --> Storage["LocalStorage"]
HTML["index.html"] --> App
HTML --> CSS["assets/css/style.css"]
Tests["tests/*"] --> App
Deploy["vercel.json"] --> HTML
```

**Diagram sources**
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [index.html:1-153](file://index.html#L1-L153)
- [assets/css/style.css:1-200](file://assets/css/style.css#L1-L200)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [vercel.json:1-39](file://vercel.json#L1-L39)

**Section sources**
- [package.json:1-12](file://package.json#L1-L12)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [vercel.json:1-39](file://vercel.json#L1-L39)

## Performance Considerations
- Debounced search input reduces unnecessary re-renders.
- Abort controllers cancel in-flight requests when navigating quickly.
- LocalStorage operations are wrapped to avoid blocking or throwing errors.
- CSS transitions and animations are tuned for smooth theme changes and interactions.
- Fallback data sources provide resilience if the primary API is unavailable.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Network errors or blocked requests:
  - Ensure your environment allows HTTPS requests to the configured API domains.
  - Check firewall or proxy settings that might block external APIs.
- CORS or origin restrictions:
  - The app enforces allowed origins for fetch requests; verify you are not modifying URLs to disallowed domains.
- LocalStorage failures:
  - If storage is disabled or quota exceeded, the app gracefully ignores errors and continues functioning.
- Tests failing due to missing globals:
  - Tests rely on a minimal mock setup; ensure you run them via npm test as configured.
- Deployment security headers:
  - When deploying to Vercel, security headers and rewrites are applied automatically per vercel.json.

Verification checklist:
- Open index.html and confirm the Surah list loads.
- Perform a search and verify results update.
- Open a Surah detail view and confirm content displays.
- Toggle theme and zoom; refresh the page to confirm persistence.
- Run npm test to ensure all tests pass.
- Run npm run security:audit and npm run security:deps to check for vulnerabilities.

**Section sources**
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)

## Conclusion
You now have everything needed to install, run, and verify the Al-Qur'an Indonesia application locally. The project is straightforward: a static site with robust client-side logic and a comprehensive test suite. Follow the steps above to set up your environment, explore the features, and contribute confidently by running tests and adhering to the security constraints enforced in both code and deployment configuration.