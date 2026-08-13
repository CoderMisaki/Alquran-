# Deployment & Configuration

<cite>
**Referenced Files in This Document**
- [package.json](file://package.json)
- [vercel.json](file://vercel.json)
- [SECURITY_DEPLOYMENT.md](file://SECURITY_DEPLOYMENT.md)
- [index.html](file://index.html)
- [404.html](file://404.html)
- [.vercelignore](file://.vercelignore)
- [.gitignore](file://.gitignore)
- [tests/app.test.js](file://tests/app.test.js)
- [tests/security.test.js](file://tests/security.test.js)
- [tests/test-setup.js](file://tests/test-setup.js)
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
This document provides comprehensive deployment and configuration guidance for the Al-Qur'an Indonesia static web application on Vercel. It covers build process, environment handling, security headers, URL rewrite rules, automated testing and security auditing via npm scripts, performance optimization techniques, monitoring/logging considerations, deployment workflows, version management, rollback procedures, and troubleshooting common issues. The goal is to help teams deploy securely and reliably to production with confidence.

## Project Structure
The project is a client-side static site composed of:
- HTML entry point and assets (CSS/JS)
- Vercel configuration for headers and rewrites
- Security and deployment notes
- Node-based tests executed during builds
- Ignore files to prevent sensitive or unnecessary artifacts from being deployed

```mermaid
graph TB
A["index.html"] --> B["assets/css/style.css"]
A --> C["assets/js/app.js"]
D["vercel.json"] --> E["Security Headers"]
D --> F["Rewrite Rules"]
G["package.json"] --> H["npm test"]
G --> I["security:audit"]
G --> J["security:deps"]
K[".vercelignore"] --> L["Exclude node_modules, .env, tests, reports"]
M[".gitignore"] --> N["Exclude local artifacts and secrets"]
```

**Diagram sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [.vercelignore:1-15](file://.vercelignore#L1-L15)
- [.gitignore:1-14](file://.gitignore#L1-L14)
- [index.html:1-153](file://index.html#L1-L153)

**Section sources**
- [vercel.json:1-39](file://vercel.json#L1-L39)
- [package.json:1-12](file://package.json#L1-L12)
- [.vercelignore:1-15](file://.vercelignore#L1-L15)
- [.gitignore:1-14](file://.gitignore#L1-L14)
- [index.html:1-153](file://index.html#L1-L153)

## Core Components
- Build and CI pipeline:
  - Automated tests run before deployment using Node’s built-in test runner.
  - Security audits are enforced at critical/high levels to block vulnerable dependencies.
  - The custom vercel-build script orchestrates tests and audits as part of the build.
- Security headers:
  - Content-Security-Policy restricts allowed origins and disables unsafe patterns.
  - Additional hardening headers include X-Content-Type-Options, Referrer-Policy, Permissions-Policy, and X-Frame-Options.
- URL rewrites:
  - Sensitive paths such as .env, .vercel, node_modules, coverage, and test reports are redirected to a 404 page to prevent exposure.
- Static assets:
  - index.html references external fonts and local CSS/JS.
  - 404.html provides a user-friendly fallback page.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [vercel.json:2-37](file://vercel.json#L2-L37)
- [index.html:1-153](file://index.html#L1-L153)
- [404.html:1-19](file://404.html#L1-L19)

## Architecture Overview
The application is a static site served by Vercel. The build step executes tests and security audits. At runtime, the browser loads index.html, which includes styles and the main JavaScript module. All network requests go through a safe fetch wrapper that enforces allowlisted domains and timeouts.

```mermaid
sequenceDiagram
participant Dev as "Developer"
participant Git as "Git Repository"
participant Vercel as "Vercel Build"
participant Tests as "Node Test Runner"
participant Audit as "npm audit"
participant CDN as "Vercel Edge"
participant Browser as "User Browser"
Dev->>Git : Push changes
Git-->>Vercel : Trigger build
Vercel->>Tests : Run npm test
Tests-->>Vercel : Pass/Fail
Vercel->>Audit : Run security audits
Audit-->>Vercel : Pass/Fail
Vercel-->>CDN : Publish static assets
Browser->>CDN : GET /
CDN-->>Browser : index.html + assets
Browser->>Browser : Load app.js
Browser->>API : safeFetchJson(allowed origin)
API-->>Browser : JSON data
```

**Diagram sources**
- [package.json:5-10](file://package.json#L5-L10)
- [vercel.json:2-37](file://vercel.json#L2-L37)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)

## Detailed Component Analysis

### Vercel Build Pipeline and Scripts
- The build pipeline runs tests and security audits before publishing.
- Scripts:
  - test: Executes Node’s built-in test runner.
  - security:audit: Runs npm audit at critical level.
  - security:deps: Runs npm audit for production dependencies at high level.
  - vercel-build: Chains tests and audits; configure Vercel to use this as the build command.

```mermaid
flowchart TD
Start(["Vercel Build"]) --> RunTest["Run npm test"]
RunTest --> TestOK{"Tests passed?"}
TestOK --> |No| FailBuild["Fail build"]
TestOK --> |Yes| AuditCritical["Run security:audit (critical)"]
AuditCritical --> AuditOK{"Audits pass?"}
AuditOK --> |No| FailBuild
AuditOK --> |Yes| AuditProd["Run security:deps (production, high)"]
AuditProd --> ProdOK{"Audits pass?"}
ProdOK --> |No| FailBuild
ProdOK --> |Yes| Publish["Publish static assets"]
```

**Diagram sources**
- [package.json:5-10](file://package.json#L5-L10)

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [SECURITY_DEPLOYMENT.md:52-70](file://SECURITY_DEPLOYMENT.md#L52-L70)

### Security Headers and URL Rewrites
- Security headers applied to all routes:
  - Content-Security-Policy: Restricts default sources, scripts, styles, fonts, connections, images, frames, forms, and enforces upgrade-insecure-requests.
  - X-Content-Type-Options: Prevents MIME sniffing.
  - Referrer-Policy: No referrer leakage.
  - Permissions-Policy: Disables sensitive device features.
  - X-Frame-Options: Deny framing.
- Rewrite rules protect sensitive paths by redirecting to 404:
  - .env, .env.local, .vercel/*, node_modules/*, coverage/*, playwright-report/*, test-results/*

```mermaid
flowchart TD
Request["Incoming Request"] --> CheckPath{"Sensitive path?"}
CheckPath --> |Yes| Redirect["Redirect to 404.html"]
CheckPath --> |No| ApplyHeaders["Apply security headers"]
ApplyHeaders --> Serve["Serve static asset"]
```

**Diagram sources**
- [vercel.json:2-37](file://vercel.json#L2-L37)
- [404.html:1-19](file://404.html#L1-L19)

**Section sources**
- [vercel.json:2-37](file://vercel.json#L2-L37)
- [404.html:1-19](file://404.html#L1-L19)

### Runtime Network Safety and Data Validation
- All external requests must use the safe fetch wrapper:
  - Enforces allowlisted origins.
  - Adds timeout and abort support.
  - Sets secure request options (no credentials, no referrer).
- Input validation:
  - Reading preferences sanitized to safe ranges.
  - API responses validated to drop malformed items and truncate excessive content.
  - DOM rendering uses text nodes to avoid XSS.

```mermaid
sequenceDiagram
participant UI as "UI"
participant App as "app.js"
participant Net as "safeFetchJson"
participant API as "External API"
UI->>App : Request data
App->>Net : safeFetchJson(url)
Net->>Net : Validate origin
Net->>API : Fetch with timeout and secure headers
API-->>Net : Response JSON
Net->>Net : Parse and validate
Net-->>App : Safe data
App->>UI : Render via text nodes
```

**Diagram sources**
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [assets/js/app.js:48-90](file://assets/js/app.js#L48-L90)

**Section sources**
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [assets/js/app.js:48-90](file://assets/js/app.js#L48-L90)
- [tests/security.test.js:28-61](file://tests/security.test.js#L28-L61)

### Testing Strategy
- Unit tests cover:
  - Search normalization and filtering logic.
  - Last-read swipe behavior and storage interactions.
  - Safe storage wrappers under error conditions.
  - Security checks: no inline handlers, no unsafe-inline, no dangerous sinks, domain allowlist enforcement.
- Test setup mocks DOM and localStorage for Node execution.

```mermaid
flowchart TD
Init["Load test-setup.js"] --> RunTests["Run tests in tests/*"]
RunTests --> Asserts["Assertions on functions and outputs"]
Asserts --> Report["Report pass/fail to Vercel build"]
```

**Diagram sources**
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)

**Section sources**
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)
- [tests/app.test.js:1-313](file://tests/app.test.js#L1-L313)
- [tests/security.test.js:1-114](file://tests/security.test.js#L1-L114)

### Environment Variables and Secrets Handling
- No runtime environment variables are required for this static site.
- Sensitive files (.env, .env.*) are excluded from deployment via ignore files and rewritten to 404.
- Best practices:
  - Never commit secrets.
  - Rotate any exposed secrets immediately if leaked.
  - Use repository-level secret management only if backend services require keys.

**Section sources**
- [.vercelignore:1-15](file://.vercelignore#L1-L15)
- [.gitignore:1-14](file://.gitignore#L1-L14)
- [vercel.json:29-37](file://vercel.json#L29-L37)
- [SECURITY_DEPLOYMENT.md:18-51](file://SECURITY_DEPLOYMENT.md#L18-L51)

## Dependency Analysis
- External dependencies:
  - None declared in package.json; the project relies on Node’s built-in test runner and npm audit tooling.
- External APIs:
  - Quran API and GitHub raw content used for surah metadata and details.
  - Requests are restricted to allowlisted origins at runtime.

```mermaid
graph LR
App["assets/js/app.js"] --> API1["https://api.alquran.cloud"]
App --> API2["https://raw.githubusercontent.com"]
App -.-> CSP["vercel.json CSP"]
```

**Diagram sources**
- [assets/js/app.js:3-14](file://assets/js/app.js#L3-L14)
- [vercel.json:2-27](file://vercel.json#L2-L27)

**Section sources**
- [assets/js/app.js:3-14](file://assets/js/app.js#L3-L14)
- [vercel.json:2-27](file://vercel.json#L2-L27)

## Performance Considerations
- Asset minification and bundling:
  - Not configured in this project; consider adding a build step (e.g., Terser, CSS minifier) to reduce payload size.
- Caching strategies:
  - Leverage Vercel’s edge caching for static assets.
  - Use cache-control headers for long-lived assets (e.g., hashed filenames) to improve repeat visits.
- Network efficiency:
  - Requests set no-store to avoid caching API responses where appropriate.
  - Timeouts prevent hanging requests.
- Rendering:
  - DOM updates use text nodes to minimize overhead and ensure safety.

[No sources needed since this section provides general guidance]

## Troubleshooting Guide
Common deployment issues and resolutions:
- Build fails due to tests:
  - Inspect test output; ensure DOM mocking and assertions align with current code.
  - Verify test setup file is present and correct.
- Build fails due to security audits:
  - Review npm audit results and update dependencies to resolve vulnerabilities.
  - Ensure production-only audits pass.
- Unexpected 404s for sensitive paths:
  - Confirm rewrite rules in vercel.json are active and not conflicting with legitimate routes.
- CSP blocking resources:
  - Update CSP to explicitly allow necessary third-party domains (e.g., fonts, APIs).
  - Avoid unsafe-inline and ensure all scripts/styles are loaded from trusted sources.
- API errors or timeouts:
  - Check allowlisted origins and network connectivity.
  - Increase timeout if needed and handle AbortError gracefully.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [vercel.json:2-37](file://vercel.json#L2-L37)
- [assets/js/app.js:103-129](file://assets/js/app.js#L103-L129)
- [tests/test-setup.js:1-32](file://tests/test-setup.js#L1-L32)

## Conclusion
This static application deploys cleanly to Vercel with strong security posture: strict CSP, hardened headers, protected sensitive paths, and automated testing and auditing in the build pipeline. By following the recommended configurations and best practices—especially around dependency hygiene, input validation, and safe network access—you can maintain a reliable and secure production environment. For further performance gains, consider integrating asset minification and optimized caching strategies.

[No sources needed since this section summarizes without analyzing specific files]

## Appendices

### Vercel Configuration Checklist
- Set Build Command to the custom vercel-build script.
- Ensure environment variables are not required; if needed, manage them via Vercel’s environment settings.
- Keep ignore files up to date to exclude sensitive and non-essential artifacts.
- Monitor CSP and adjust allowlists as new integrations are added.

**Section sources**
- [package.json:5-10](file://package.json#L5-L10)
- [.vercelignore:1-15](file://.vercelignore#L1-L15)
- [vercel.json:2-37](file://vercel.json#L2-L37)

### Version Management and Rollback Procedures
- Versioning:
  - Use semantic version tags in Git to mark releases.
  - Enable Vercel previews for each branch to validate changes before merging.
- Rollback:
  - Re-deploy a previous tag or commit to revert to a known-good state.
  - If secrets were rotated, ensure updated values are propagated across environments.

[No sources needed since this section provides general guidance]