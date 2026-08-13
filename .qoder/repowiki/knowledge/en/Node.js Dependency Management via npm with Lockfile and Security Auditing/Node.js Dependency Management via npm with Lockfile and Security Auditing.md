---
kind: dependency_management
name: Node.js Dependency Management via npm with Lockfile and Security Auditing
category: dependency_management
scope:
    - '**'
source_files:
    - package.json
    - package-lock.json
    - vercel.json
---

## What system/approach is used

This repository uses **npm** as the Node.js package manager for dependency management. The project is a static web application (no runtime server dependencies) that only declares development-time tooling through npm scripts. There are no production `dependencies` — all third-party libraries are loaded directly in the browser from CDN URLs inside `index.html`, so npm is used solely to run the test suite and security auditing.

## Key files and packages

- **`package.json`** — Declares the project metadata (`name: alquran-static-web`, `private: true`, `version: 1.0.0`) and defines four npm scripts:
  - `test`: runs `node --test`, invoking Node's built-in `node:test` runner against the `tests/` directory.
  - `security:audit`: runs `npm audit --audit-level=critical` to check for critical vulnerabilities.
  - `security:deps`: runs `npm audit --production --audit-level=high` to check production dependencies at high severity or above.
  - `vercel-build`: orchestrates the CI build by running tests, then both security audits before deployment.
- **`package-lock.json`** — Present with `lockfileVersion: 3` and `requires: true`, but currently empty of any resolved packages (the `packages` object contains only the root entry). This means no npm-managed dependencies have been installed yet; the lockfile exists as a placeholder for future dependency declarations.
- **`vercel.json`** — Deployment configuration for Vercel that triggers the `vercel-build` script during builds.
- **`tests/`** — Contains the Node.js test suite (`app.test.js`, `security.test.js`, `test-setup.js`) executed via `node --test`; these tests exercise the app's JavaScript logic without requiring any external npm packages.

## Architecture and conventions

- **No vendoring**: There is no `vendor/` directory or equivalent; third-party code is not bundled into the repo.
- **CDN-based frontend dependencies**: Frontend libraries are loaded at runtime from CDN links embedded in `index.html`, bypassing npm entirely. This keeps the npm dependency graph minimal.
- **Lockfile-first policy**: `package-lock.json` is committed to version control with `requires: true`, which enforces deterministic installs whenever npm resolves dependencies in the future.
- **Security gating in CI**: The `vercel-build` script chains testing and two levels of `npm audit` (critical for general deps, high for production-only), meaning deployments will fail if known vulnerabilities are detected. This is the primary enforcement mechanism for keeping dependencies secure.
- **Private project**: `"private": true` in `package.json` prevents accidental publishing to the npm registry.

## Conventions and constraints

- Dependencies should be declared in `package.json` under `devDependencies` (or `dependencies` if needed) and managed exclusively through npm; manual edits to `package-lock.json` are discouraged since it is auto-generated.
- All new dependencies must pass `npm audit --audit-level=critical` and `npm audit --production --audit-level=high` because the `vercel-build` script fails the build on audit findings.
- No private registries or scoped packages are configured; the default public npm registry is used.
- Since this is a static site, there is no transitive dependency tree to manage beyond what `npm audit` reports — the scope of dependency management is intentionally narrow.