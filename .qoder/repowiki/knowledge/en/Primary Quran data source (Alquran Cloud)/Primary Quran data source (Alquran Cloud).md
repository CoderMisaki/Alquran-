---
kind: external_dependency
name: Primary Quran data source (Alquran Cloud)
slug: alquran-cloud-api
category: external_dependency
category_hints:
    - vendor_identity
    - client_constraint
scope:
    - '**'
---

- The app's primary data provider is the Alquran Cloud REST API at `https://api.alquran.cloud/v1`, used for surah listing (`/surah`), per-surayah detail endpoints (`/surah/{n}/quran-uthmani`, `/id.indonesian`, `/en.transliteration`) and juz browsing (`/juz/{n}/quran-uthmani`).
- All outbound requests go through `safeFetchJson`, which enforces an allowlist of origins (`ALLOWED_ORIGINS` set) so only `api.alquran.cloud` and `raw.githubusercontent.com` are permitted; any other origin throws immediately.
- Vercel CSP headers in `vercel.json` explicitly whitelist `connect-src 'self' https://api.alquran.cloud https://raw.githubusercontent.com`, so changing the base URL requires updating both the JS constant and the deployment header config.
- A GitHub-hosted JSON mirror (`rioastamal/quran-json`) is used as a fallback when the primary API fails, so the client must tolerate two different response shapes (API `data.ayahs` array vs. mirror `verses` array).