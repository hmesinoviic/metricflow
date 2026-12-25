# Verification

The project was tested locally in the private development mode, using the optimized Next.js production build.

| Check | Result |
| --- | --- |
| TypeScript typecheck | Passed |
| Unit tests | 6 passed |
| Next.js production build | Passed |
| Playwright end-to-end tests | 3 passed |
| SQL migration in local PGlite (PostgreSQL engine), with mocked Supabase roles/Auth schema | Passed |
| Dashboard desktop and mobile screenshot checks | Passed |
| Browser page errors during screenshot pass | None observed |

The browser tests verified actual cross-origin pageview collection from a separate website, SPA pathname navigation, stripping query strings, deduplication, wrong-origin rejection, persistence on reload, deleting a site and its analytics, a responsive mobile layout, the light theme, and tracking the built-in test page. These tests do not just inspect fabricated chart data.

SQL verification confirmed migration execution, service-role recording, the duplicate-event constraint/function, denial of direct anonymous and authenticated table access, and cascading event deletion. This does not verify actual Supabase Auth, its hosted REST API, or Vercel deployment.

## Limitations

- Cloud deployment requires the user's real Supabase project and environment variables. Live cloud integration is not yet tested.
- Local persistence is for private development; no multi-user account security in local mode. Vercel uses cloud setup or read-only sample mode.
- Metrics count tab sessions rather than unique people; data may be affected by privacy settings or blocking.
- Cloud reports are limited to 30,000 recent events and need more scalable aggregation for high volumes.
- No production privacy, compliance or security certification. Origin checks alone do not prevent forged traffic.
