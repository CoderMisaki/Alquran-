# Testing Strategy

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [tests/test-setup.js](file://tests/test-setup.js)
- [tests/app.test.js](file://tests/app.test.js)
- [tests/security.test.js](file://tests/security.test.js)
- [assets/js/app.js](file://assets/js/app.js)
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
This document describes the testing strategy for the Al-Qur'an Indonesia static web application. It explains how tests are organized and executed using Node.js built-in test runner, how unit tests validate core application logic, how security-focused tests protect against common vulnerabilities, and how continuous integration is configured via npm scripts to run tests and security audits automatically.

## Project Structure
The repository uses a minimal structure with tests colocated under a dedicated folder and a shared setup file that mocks browser APIs so Node.js can execute client-side code safely. The main application logic resides in a single JavaScript module that is both used by the browser and imported by tests.

```mermaid
graph TB
A["package.json<br/>scripts: test, security:audit, security:deps"] --> B["Node.js Test Runner<br/>node --test"]
B --> C["tests/test-setup.js<br/>mocks: document, window, localStorage, timers"]
B --> D["tests/app.test.js<br/>unit tests for app logic"]
B --> E["tests/security.test.js<br/>security assertions"]
D --> F["assets/js/app.js<br/>application module (imported by tests)"]
E --> F
```

**Diagram sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-5](file://tests/app.test.js#L1-L5)
- [tests/security.test.js:1-6](file://tests/security.test.js#L1-L6)
- [assets/js/app.js:698-700](file://assets/js/app.js#L698-L700)

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [assets/js/app.js:698-700](file://assets/js/app.js#L698-L700)

## Core Components
- Test runner and scripts:
  - Tests are executed with Node.js built-in test runner via an npm script.
  - Security auditing scripts run dependency checks at different severity levels.
  - A build script chains tests and audits together for deployment.
- Shared test environment:
  - A setup file provides minimal DOM and storage mocks so client-side code can be exercised without a real browser.
- Application module exports:
  - The application module conditionally exports functions for testing, including safe storage helpers, search utilities, UI interaction setup, and API helpers.

Key responsibilities verified by tests:
- Text normalization and search matching across multiple surah names and aliases.
- Safe storage access that tolerates errors and persists values as strings.
- Sanitization of reading preferences and last-read positions.
- Validation of API payloads to prevent malformed or oversized data.
- Secure fetching through an allowlist-based fetch wrapper.
- UI behavior such as search clear visibility and swipe-to-dismiss interactions.

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [assets/js/app.js:95-129](file://assets/js/app.js#L95-L129)
- [assets/js/app.js:319-349](file://assets/js/app.js#L319-L349)
- [assets/js/app.js:469-485](file://assets/js/app.js#L469-L485)
- [assets/js/app.js:528-648](file://assets/js/app.js#L528-L648)

## Architecture Overview
The testing architecture centers on importing the application module into Node.js tests after mocking browser globals. Unit tests assert pure functions and stateful behaviors like search filtering and storage safety. Security tests enforce constraints on network calls and DOM usage patterns to mitigate XSS and injection risks.

```mermaid
sequenceDiagram
participant NPM as "npm scripts"
participant TR as "Node Test Runner"
participant Setup as "tests/test-setup.js"
participant UT as "tests/app.test.js"
participant ST as "tests/security.test.js"
participant APP as "assets/js/app.js"
NPM->>TR : Run "node --test"
TR->>Setup : Load mocks (document, window, localStorage)
TR->>UT : Execute unit tests
UT->>APP : Import exported functions
UT-->>UT : Assert logic (search, storage, UI setup)
TR->>ST : Execute security tests
ST->>APP : Import exported functions
ST-->>ST : Assert secure patterns (fetch allowlist, no sinks)
```

**Diagram sources**
- [package.json:5-9](file://package.json#L5-L9)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-5](file://tests/app.test.js#L1-L5)
- [tests/security.test.js:1-6](file://tests/security.test.js#L1-L6)
- [assets/js/app.js:698-700](file://assets/js/app.js#L698-L700)

## Detailed Component Analysis

### Test Setup and Environment
- Mocking strategy:
  - Provides minimal implementations of document, window, and localStorage to support DOM manipulation and persistence logic.
  - Supplies timer stubs to avoid asynchronous delays during tests.
- Purpose:
  - Enables deterministic execution of client-side features in Node.js.
  - Isolates tests from real browser environments while preserving behavioral contracts.

**Section sources**
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)

### Unit Testing Approach
- Search functionality:
  - Validates normalization of input text and matching against surah metadata, including aliases and numeric identifiers.
  - Confirms filtering preserves empty results when no matches exist and handles non-array inputs gracefully.
- Storage safety:
  - Verifies safe getters/setters/remove operations handle exceptions and persist values as strings.
  - Ensures failures do not propagate to callers.
- UI interaction:
  - Tests search clear visibility toggling based on input content.
  - Simulates pointer events to exercise swipe-to-dismiss behavior, verifying thresholds, class toggles, style resets, and storage updates.

```mermaid
flowchart TD
Start(["Test Entry"]) --> Normalize["Normalize search query"]
Normalize --> Match{"Matches any surah?"}
Match --> |Yes| Filter["Filter list by query"]
Match --> |No| Empty["Return empty result"]
Filter --> Render["Render filtered list"]
Render --> End(["Assertions"])
Empty --> End
```

**Diagram sources**
- [assets/js/app.js:319-349](file://assets/js/app.js#L319-L349)
- [assets/js/app.js:469-485](file://assets/js/app.js#L469-L485)
- [tests/app.test.js:56-88](file://tests/app.test.js#L56-L88)

**Section sources**
- [tests/app.test.js:56-116](file://tests/app.test.js#L56-L116)
- [tests/app.test.js:118-222](file://tests/app.test.js#L118-L222)
- [tests/app.test.js:242-312](file://tests/app.test.js#L242-L312)

### Security Testing Methodology
- Network security:
  - Enforces an allowlist of origins for fetch requests; disallows arbitrary domains.
  - Ensures all fetches go through a controlled helper that validates URLs and applies timeouts and abort signals.
- DOM security:
  - Prevents use of dangerous sinks such as innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, and Function constructor.
  - Verifies index.html contains no inline event handlers and avoids unsafe CSP directives.
- Input validation:
  - Validates API response arrays to reject malformed items and limit translation lengths.
  - Sanitizes reading preferences and last-read positions to bounded ranges, removing invalid entries from storage.

```mermaid
sequenceDiagram
participant App as "Application Code"
participant Fetch as "safeFetchJson"
participant Net as "Network"
App->>Fetch : Request URL
Fetch->>Fetch : Validate origin against allowlist
alt Allowed
Fetch->>Net : GET with headers and timeout
Net-->>Fetch : Response JSON
Fetch-->>App : Parsed data
else Disallowed
Fetch-->>App : Throw error
end
```

**Diagram sources**
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [tests/security.test.js:34-36](file://tests/security.test.js#L34-L36)

**Section sources**
- [tests/security.test.js:28-61](file://tests/security.test.js#L28-L61)
- [tests/security.test.js:63-113](file://tests/security.test.js#L63-L113)
- [assets/js/app.js:76-90](file://assets/js/app.js#L76-L90)
- [assets/js/app.js:48-74](file://assets/js/app.js#L48-L74)

### Test Organization Patterns
- Separation of concerns:
  - Unit tests focus on business logic and UI interactions.
  - Security tests focus on policy enforcement and vulnerability prevention.
- Reusable environment:
  - A shared setup file centralizes mocks to keep tests concise and consistent.
- Assertions:
  - Uses strict equality and deep equality where appropriate.
  - Employs rejection assertions for async error paths and regex-based checks for forbidden patterns.

**Section sources**
- [tests/app.test.js:1-5](file://tests/app.test.js#L1-L5)
- [tests/security.test.js:1-6](file://tests/security.test.js#L1-L6)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)

## Dependency Analysis
Tests depend on the application module’s exported functions. The application module depends on browser APIs abstracted behind guards and safe wrappers. Tests mock these APIs to ensure deterministic behavior.

```mermaid
graph LR
T1["tests/app.test.js"] --> M["assets/js/app.js"]
T2["tests/security.test.js"] --> M
M --> S["Safe Storage Helpers"]
M --> F["safeFetchJson"]
M --> U["Search & Rendering Utilities"]
M --> I["UI Interaction Setup"]
```

**Diagram sources**
- [tests/app.test.js:1-5](file://tests/app.test.js#L1-L5)
- [tests/security.test.js:1-6](file://tests/security.test.js#L1-L6)
- [assets/js/app.js:95-129](file://assets/js/app.js#L95-L129)
- [assets/js/app.js:319-349](file://assets/js/app.js#L319-L349)
- [assets/js/app.js:528-648](file://assets/js/app.js#L528-L648)

**Section sources**
- [assets/js/app.js:95-129](file://assets/js/app.js#L95-L129)
- [assets/js/app.js:319-349](file://assets/js/app.js#L319-L349)
- [assets/js/app.js:528-648](file://assets/js/app.js#L528-L648)

## Performance Considerations
- Debounced search reduces re-renders during typing.
- Cached surah detail responses avoid redundant network requests.
- Swipe animations use requestAnimationFrame for smooth transitions and are cleaned up properly.
- Tests simulate gestures deterministically without actual rendering overhead.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common issues and resolutions:
- Tests fail due to missing DOM:
  - Ensure the shared setup file is required before importing application code in tests.
- Asynchronous timeouts:
  - Verify timer mocks are present and that tests do not rely on real timers.
- Network-related failures:
  - Confirm that only allowed origins are used and that safeFetchJson is invoked instead of raw fetch.
- Storage errors:
  - Safe storage helpers should swallow exceptions; if tests still throw, check mock overrides and restore original behavior in teardown.

**Section sources**
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [assets/js/app.js:95-129](file://assets/js/app.js#L95-L129)

## Conclusion
The testing strategy combines Node.js built-in test runner with targeted unit and security tests to validate both functional correctness and robustness. By mocking browser APIs, enforcing secure network policies, and asserting safe DOM practices, the suite ensures reliable behavior in production. Continuous integration is streamlined through npm scripts that execute tests and security audits, providing automated quality gates for deployments.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Continuous Integration and Automation
- Scripts:
  - Test execution: runs Node.js built-in test runner.
  - Security audits: runs dependency audits at critical and high severity levels.
  - Build pipeline: chains tests and audits to gate deployments.

**Section sources**
- [package.json:5-9](file://package.json#L5-L9)

### Example Scenarios Covered by Tests
- API integration tests:
  - Validate that fetch requests are restricted to allowed origins and that malformed API payloads are rejected or sanitized.
- UI interaction tests:
  - Exercise search input clearing and visibility toggling.
  - Simulate pointer events to test swipe-to-dismiss behavior, including threshold handling, class toggles, style resets, and storage updates.
- Security vulnerability tests:
  - Enforce absence of inline event handlers and unsafe CSP directives.
  - Prohibit dangerous DOM sinks and direct fetch usage outside the safe helper.
  - Validate bounds and types for stored reading preferences and last-read positions.

**Section sources**
- [tests/security.test.js:28-61](file://tests/security.test.js#L28-L61)
- [tests/app.test.js:90-103](file://tests/app.test.js#L90-L103)
- [tests/app.test.js:118-222](file://tests/app.test.js#L118-L222)
- [tests/security.test.js:63-113](file://tests/security.test.js#L63-L113)