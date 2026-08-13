# Security Implementation

<cite>
**Referenced Files in This Document**
- [vercel.json](file://vercel.json)
- [package.json](file://package.json)
- [index.html](file://index.html)
- [assets/js/app.js](file://assets/js/app.js)
- [tests/security.test.js](file://tests/security.test.js)
- [tests/app.test.js](file://tests/app.test.js)
- [tests/test-setup.js](file://tests/test-setup.js)
- [SECURITY_DEPLOYMENT.md](file://SECURITY_DEPLOYMENT.md)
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
This document provides comprehensive security documentation for the Al-Qur'an Indonesia application. It covers Content Security Policy (CSP) configuration via Vercel headers, input sanitization and validation, origin validation for API requests, safe localStorage operations with error handling, and a security testing framework that includes unit tests for XSS prevention and dependency auditing. It also documents best practices implemented throughout the application and offers guidelines to maintain security standards over time.

## Project Structure
The project is a static web application deployed on Vercel. Security controls are enforced at multiple layers:
- Server-level headers and rewrites configured in vercel.json
- Strict client-side data handling and DOM rendering in assets/js/app.js
- Comprehensive test coverage under tests/ validating security properties
- Build-time dependency audits integrated into package.json scripts
- Deployment guidance and hardening notes in SECURITY_DEPLOYMENT.md

```mermaid
graph TB
A["Browser"] --> B["Vercel Edge<br/>Headers & Rewrites"]
B --> C["index.html"]
C --> D["assets/js/app.js"]
D --> E["External APIs<br/>api.alquran.cloud / raw.githubusercontent.com"]
D --> F["localStorage<br/>Safe wrappers"]
G["CI / Build"] --> H["npm audit<br/>security:audit, security:deps"]
H --> I["Vercel Build Fails on Vulnerabilities"]
```

**Diagram sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:5-10](file://package.json#L5-L10)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [index.html:1-153](file://index.html#L1-L153)
- [assets/js/app.js:1-701](file://assets/js/app.js#L1-L701)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [SECURITY_DEPLOYMENT.md:1-75](file://SECURITY_DEPLOYMENT.md#L1-L75)

## Core Components
- CSP and security headers: Enforced via Vercel headers to restrict script, style, font, image, connect, frame, and form origins; block object embedding; prevent framing; and enforce HTTPS upgrades.
- Origin validation: All external network requests must pass through a centralized fetch wrapper that validates the request origin against an allowlist before execution.
- Input sanitization and validation: Robust parsing and bounds-checking for numeric inputs, strict length limits for text fields from APIs, and normalization for search queries.
- Safe DOM rendering: All user or API content is rendered using DOM APIs that set text content rather than HTML strings, preventing XSS.
- Safe storage: LocalStorage access is wrapped with try/catch to handle quota or security errors gracefully; values are normalized and validated before persistence.
- Dependency auditing: npm audit scripts run during build to fail deployments when critical/high vulnerabilities are detected.

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [assets/js/app.js:14-15](file://assets/js/app.js#L14-L15)
- [assets/js/app.js:43-74](file://assets/js/app.js#L43-L74)
- [assets/js/app.js:76-90](file://assets/js/app.js#L76-L90)
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [package.json:5-10](file://package.json#L5-L10)
- [SECURITY_DEPLOYMENT.md:12-16](file://SECURITY_DEPLOYMENT.md#L12-L16)

## Architecture Overview
The application enforces security at both runtime and build time:
- Runtime: Browser loads index.html which includes app.js. All DOM updates use safe text rendering. Network calls go through a single fetch wrapper that checks allowed origins and applies timeouts and abort signals. Storage interactions are wrapped to avoid exceptions.
- Build/Deploy: Vercel serves responses with hardened HTTP headers. The build pipeline runs npm audit to block vulnerable dependencies.

```mermaid
sequenceDiagram
participant U as "User"
participant V as "Vercel Headers"
participant H as "index.html"
participant S as "app.js"
participant W as "safeFetchJson"
participant A as "API"
participant L as "localStorage"
U->>V : Request page
V-->>U : Response with CSP + security headers
U->>H : Load page
H->>S : Initialize UI
S->>W : Fetch surah list/detail
W->>A : GET with allowed origin check
A-->>W : JSON payload
W-->>S : Validated data
S->>S : Validate arrays/text lengths
S->>L : Read/write preferences safely
S->>H : Render via textContent only
```

**Diagram sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [assets/js/app.js:76-90](file://assets/js/app.js#L76-L90)
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)

## Detailed Component Analysis

### Content Security Policy and Vercel Headers
- CSP restricts default sources to self, allows specific fonts and images, permits connections only to approved domains, blocks object/frame embedding, prevents framing, and forces HTTPS upgrades.
- Additional headers include X-Content-Type-Options to prevent MIME sniffing, Referrer-Policy to limit referrer leakage, Permissions-Policy to disable sensitive device features, and X-Frame-Options DENY.
- Rewrites ensure sensitive paths (.env, .vercel, node_modules, coverage, test reports) return 404.

```mermaid
flowchart TD
Start(["HTTP Response"]) --> CSP["Set Content-Security-Policy"]
CSP --> XCTO["Set X-Content-Type-Options: nosniff"]
XCTO --> RP["Set Referrer-Policy: no-referrer"]
RP --> PP["Set Permissions-Policy (disable geolocation, mic, camera, etc.)"]
PP --> XFO["Set X-Frame-Options: DENY"]
XFO --> R["Rewrite sensitive paths to 404"]
R --> End(["Secure Response"])
```

**Diagram sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)

### Origin Validation for API Requests
- All outbound network requests are funneled through a single function that parses the URL and verifies its origin against a predefined allowlist. Non-allowed origins throw an error immediately.
- Requests include Accept header, cache control, credentials omission, and referrer policy to minimize exposure.
- Timeouts and AbortController usage prevent hanging requests and allow cancellation when switching contexts.

```mermaid
sequenceDiagram
participant App as "app.js"
participant SF as "safeFetchJson"
participant Net as "fetch"
participant API as "Allowed API"
App->>SF : safeFetchJson(url, options)
SF->>SF : Parse URL and check ALLOWED_ORIGINS
alt Allowed
SF->>Net : GET with headers, signal, cache=no-store
Net-->>SF : Response
SF->>SF : response.ok? parse JSON
SF-->>App : Data
else Not Allowed
SF-->>App : Error "URL tidak diizinkan"
end
```

**Diagram sources**
- [assets/js/app.js:14-15](file://assets/js/app.js#L14-L15)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)

**Section sources**
- [assets/js/app.js:14-15](file://assets/js/app.js#L14-L15)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)

### Input Sanitization and Validation
- Numeric inputs are parsed with bounded integer checks to ensure they fall within expected ranges (e.g., surah numbers 1–114, ayah numbers per surah limits, juz 1–30).
- API payloads are validated: arrays are filtered, non-object items are dropped, text fields are truncated to safe maximum lengths, and invalid indices are rejected.
- Search query normalization removes diacritics, normalizes punctuation, and reduces whitespace to improve matching while avoiding injection risks.

```mermaid
flowchart TD
In(["Raw Input"]) --> PInt["Parse bounded integers"]
PInt --> CheckRange{"Within range?"}
CheckRange -- No --> Drop["Drop or reset to defaults"]
CheckRange -- Yes --> LenCheck["Validate string lengths"]
LenCheck --> MaxLen{"Under max length?"}
MaxLen -- No --> Trunc["Truncate or clear field"]
MaxLen -- Yes --> Normalize["Normalize search text"]
Normalize --> Out(["Safe Output"])
Drop --> Out
Trunc --> Out
```

**Diagram sources**
- [assets/js/app.js:43-74](file://assets/js/app.js#L43-L74)
- [assets/js/app.js:76-90](file://assets/js/app.js#L76-L90)
- [assets/js/app.js:319-330](file://assets/js/app.js#L319-L330)

**Section sources**
- [assets/js/app.js:43-74](file://assets/js/app.js#L43-L74)
- [assets/js/app.js:76-90](file://assets/js/app.js#L76-L90)
- [assets/js/app.js:319-330](file://assets/js/app.js#L319-L330)

### Safe DOM Rendering and XSS Prevention
- All content insertion uses a helper that sets textContent, never innerHTML or similar sinks. This ensures any malicious markup is displayed as literal text.
- Tests assert that dangerous DOM sinks (innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, Function constructor) are not used in the codebase.
- Inline event handlers are absent from the HTML; all interactions are bound programmatically.

```mermaid
classDiagram
class DOMRenderer {
+createTextElement(tag, className, text)
+renderList(items)
+renderDetail(meta, arabic, indo, latin)
}
class SafetyChecks {
+noInnerHTML()
+noEvalOrFunction()
+noInlineHandlers()
}
DOMRenderer --> SafetyChecks : "enforced by tests"
```

**Diagram sources**
- [assets/js/app.js:19-24](file://assets/js/app.js#L19-L24)
- [tests/security.test.js:28-55](file://tests/security.test.js#L28-L55)
- [tests/security.test.js:38-45](file://tests/security.test.js#L38-L45)

**Section sources**
- [assets/js/app.js:19-24](file://assets/js/app.js#L19-L24)
- [tests/security.test.js:28-55](file://tests/security.test.js#L28-L55)
- [tests/security.test.js:38-45](file://tests/security.test.js#L38-L45)

### Safe localStorage Operations with Error Handling
- LocalStorage access is wrapped with try/catch to handle quota exceeded or security errors without crashing the app.
- Values read from storage are sanitized and normalized before being used to update UI state or persisted back to storage.
- Tests verify behavior when storage throws errors and confirm that values are stored as strings and removed correctly.

```mermaid
flowchart TD
Start(["Operation"]) --> TryRead["Try localStorage.getItem(key)"]
TryRead --> GotVal{"Got value?"}
GotVal -- Yes --> Sanitize["Sanitize/validate value"]
GotVal -- No --> Default["Use default"]
Sanitize --> Persist{"Write back if needed"}
Persist --> Done(["Done"])
Default --> Done
```

**Diagram sources**
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)
- [assets/js/app.js:57-74](file://assets/js/app.js#L57-L74)
- [tests/app.test.js:242-312](file://tests/app.test.js#L242-L312)

**Section sources**
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)
- [assets/js/app.js:57-74](file://assets/js/app.js#L57-L74)
- [tests/app.test.js:242-312](file://tests/app.test.js#L242-L312)

### CSRF Protection Strategy
- As a static client-only application consuming public APIs, CSRF is mitigated by:
  - Using GET-only endpoints for data retrieval
  - Omitting credentials and cookies on requests
  - Setting referrer policy to no-referrer
  - Avoiding any server-rendered forms or state-changing endpoints
- These measures reduce the attack surface for CSRF since there are no authenticated sessions or state-changing POST endpoints exposed to the browser.

**Section sources**
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)

### Security Testing Framework
- Unit tests validate:
  - Text-only rendering to prevent XSS
  - Rejection of non-allowlisted domains in network requests
  - Absence of inline event handlers and unsafe-inline in CSP
  - Prohibition of dangerous DOM/code execution sinks
  - Centralized fetch usage only via the safe wrapper
  - Correct sanitization of reading preferences and API payloads
  - Safe behavior of localStorage wrappers under error conditions
- Test setup mocks DOM and storage to isolate logic from environment specifics.

```mermaid
flowchart TD
TStart(["Run Tests"]) --> XSS["Assert text-only rendering"]
XSS --> ORIGIN["Assert origin allowlist enforcement"]
ORIGIN --> HEADERS["Assert no unsafe-inline and no inline handlers"]
HEADERS --> SINKS["Assert no dangerous sinks"]
SINKS --> FETCH["Assert fetch only via safe wrapper"]
FETCH --> SANITIZE["Assert sanitizeReadingPreferences and validateApiAyahArray"]
SANITIZE --> STORAGE["Assert safe localStorage wrappers"]
STORAGE --> TEnd(["Pass/Fail"])
```

**Diagram sources**
- [tests/security.test.js:28-114](file://tests/security.test.js#L28-L114)
- [tests/app.test.js:242-312](file://tests/app.test.js#L242-L312)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)

**Section sources**
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)

## Dependency Analysis
- The build process integrates dependency auditing to fail builds on critical or high vulnerabilities.
- Scripts run npm audit with different thresholds to catch both development and production dependencies.
- Recommended additional scanning tools can be added to CI for supply chain assurance.

```mermaid
graph LR
Dev["Developer Commit"] --> CI["CI Pipeline"]
CI --> Audit["npm audit (critical)"]
CI --> ProdAudit["npm audit --production (high)"]
Audit --> Gate{"Any vulnerabilities?"}
ProdAudit --> Gate
Gate -- Yes --> Block["Build Fails"]
Gate -- No --> Deploy["Proceed to Deploy"]
```

**Diagram sources**
- [package.json:5-10](file://package.json#L5-L10)
- [SECURITY_DEPLOYMENT.md:52-75](file://SECURITY_DEPLOYMENT.md#L52-L75)

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [SECURITY_DEPLOYMENT.md:52-75](file://SECURITY_DEPLOYMENT.md#L52-L75)

## Performance Considerations
- Debounce functions reduce excessive re-renders during search and scroll events.
- AbortController and timeouts prevent long-running requests from blocking UI or leaking resources.
- Minimal DOM manipulation via fragments and textContent improves rendering performance while maintaining safety.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
- If external API calls fail due to origin restrictions, verify that the target domain is included in the allowlist.
- If localStorage operations cause errors, check for quota exceeded or privacy settings; the safe wrappers will swallow exceptions and revert to defaults.
- If CSP blocks resources, review Vercel headers and ensure only necessary origins are whitelisted; avoid unsafe-inline.
- Use the provided tests to quickly validate security assumptions locally before deployment.

**Section sources**
- [assets/js/app.js:14-15](file://assets/js/app.js#L14-L15)
- [assets/js/app.js:95-101](file://assets/js/app.js#L95-L101)
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [tests/security.test.js:28-114](file://tests/security.test.js#L28-L114)

## Conclusion
The Al-Qur'an Indonesia application implements a layered security model:
- Strong CSP and HTTP headers via Vercel
- Centralized, allowlist-based network fetching
- Rigorous input validation and safe DOM rendering to prevent XSS
- Robust localStorage wrappers with error handling
- Automated dependency auditing in the build pipeline
- Comprehensive tests ensuring security properties hold across changes

These practices collectively reduce common web vulnerabilities and provide a solid foundation for ongoing secure development.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Best Practices Checklist
- Always render user/API content via textContent or createTextElement helpers.
- Never use innerHTML, outerHTML, insertAdjacentHTML, document.write, eval, or Function constructors.
- Route all network requests through the centralized fetch wrapper with origin validation.
- Validate and sanitize all inputs, especially numeric IDs and text lengths.
- Wrap localStorage reads/writes with try/catch and normalize values before use.
- Keep CSP tight; avoid unsafe-inline and unnecessary origins.
- Run npm audit in CI and block builds on critical/high vulnerabilities.
- Regularly review and update allowlists and CSP directives as requirements evolve.

[No sources needed since this section provides general guidance]