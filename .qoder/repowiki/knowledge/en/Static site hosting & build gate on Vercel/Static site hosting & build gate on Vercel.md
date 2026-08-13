---
kind: external_dependency
name: Static site hosting & build gate on Vercel
slug: vercel
category: external_dependency
category_hints:
    - framework_behavior
scope:
    - '**'
---

- Deployed as a static site via `vercel.json`; the `vercel-build` npm script runs tests, then `npm audit --audit-level=critical` and `--production --audit-level=high`, meaning the build pipeline blocks on critical/high vulnerabilities.
- Security headers (CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, X-Frame-Options) are declared in `vercel.json` and apply to all routes; adding new external domains requires updating the CSP `connect-src` / `script-src` / `style-src` directives.
- Sensitive paths (`.env*`, `.vercel/*`, `node_modules/*`, coverage/report dirs) are rewritten to `404.html` to prevent accidental exposure.