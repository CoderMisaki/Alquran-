---
kind: build_system
name: Vercel Static Deployment with Node Test and Security Audit Pipeline
category: build_system
scope:
    - '**'
source_files:
    - package.json
    - vercel.json
    - .vercelignore
    - tests/test-setup.js
    - tests/app.test.js
    - tests/security.test.js
    - 404.html
---

This repository is a static Al-Quran web app deployed to Vercel. There is no traditional build step (no bundler, compiler, or Makefile); the "build" is effectively a pre-deploy validation pipeline that runs tests and security audits before deployment.

**System/approach**
- Deployment target: Vercel static site hosting, configured via `vercel.json` and `.vercelignore`.
- Build/CI entry point: the `vercel-build` script in `package.json`, which chains three checks: run the Node.js test suite (`node --test`), then run critical-level npm audit, then run production-only high-level audit.
- No artifact generation: the project is pure static HTML/CSS/JS; nothing is compiled or bundled.

**Key files**
- `package.json` — defines `test`, `security:audit`, `security:deps`, and the composite `vercel-build` script that Vercel executes during deploy.
- `vercel.json` — configures HTTP security headers (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options) and rewrites that return `404.html` for sensitive paths (`.env*`, `.vercel/*`, `node_modules/*`, `coverage/*`, `playwright-report/*`, `test-results/*`).
- `.vercelignore` — excludes `node_modules`, `.env*`, `.vercel`, `coverage`, `playwright-report`, `test-results`, `.Jules`, `*.log`, `tests`, `*.test.js`, and `test-setup.js` from the deployed bundle.
- `tests/` — Node `node:test` suite executed by `npm test`; includes `app.test.js`, `security.test.js`, and `test-setup.js`.
- `404.html` — fallback page returned by rewrite rules for blocked paths.

**Architecture and conventions**
- The build pipeline is intentionally lightweight: Vercel's default static build runs `npm run vercel-build`, which validates correctness and security posture without producing artifacts.
- Tests are written as plain Node scripts using the built-in `node:test` runner (no external test framework dependency).
- Security hardening is applied at two layers: runtime HTTP headers declared in `vercel.json`, and pre-deploy dependency auditing via `npm audit`.
- Sensitive files and test artifacts are explicitly excluded from deployment via both `.vercelignore` and `vercel.json` rewrites, providing defense-in-depth against accidental exposure.

**Conventions and constraints**
- All pre-deploy validation must pass through `npm run vercel-build` (enforced by Vercel's build hook).
- Tests must be runnable via `npm test` (the `node --test` command defined in `package.json`).
- Dependency vulnerabilities at critical level block deployment (via `npm audit --audit-level=critical` in `security:audit`).
- Production dependencies are audited separately at high severity (via `security:deps`).
- No source files under `tests/` or `*.test.js` files should be shipped to production (enforced by `.vercelignore`).
- Requests to `.env*`, `.vercel/*`, `node_modules/*`, `coverage/*`, `playwright-report/*`, and `test-results/*` must be rejected with a 404 (enforced by `vercel.json` rewrites).