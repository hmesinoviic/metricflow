# MetricFlow

A privacy-minded web analytics application that records **actual pageviews** from websites using a lightweight JavaScript tracker and displays them in an interactive analytics dashboard.

Built with Next.js, TypeScript, React, Recharts, and optional Supabase/PostgreSQL.

## Features

- Pageviews, tab sessions, views per session and recent active sessions
- Daily traffic chart with selectable 7, 14, 30 and 90-day ranges (UTC)
- Popular page paths, referring domains, device types and recent activity
- Multiple websites, separate tracking keys, domain validation, copyable HTML and Next.js snippets
- Full-page and client-side navigation tracking
- Polling every 30 seconds and manual refresh
- Responsive dark/light interface
- Real local persistence and optional multi-user Supabase authentication/database
- A clearly labeled sample workspace to explore before connecting a website

## Run locally (Windows / VS Code)

Requires Node.js 22+.

Open the extracted `metricflow` folder (the folder containing package.json).

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. This starts the app on loopback only. No database account is required in local mode. Actual events are saved to `.metricflow/data.json` in this project; this folder is gitignored. The local mode is single-process and intended for private development, not a public multi-user deployment.

### Try live tracking immediately

1. Click **Add website**.
2. Click **Use this app's origin for a local test** to register the exact dashboard origin.
3. Create the website. Open **Install tracking → Open tracked test page**.
4. Visit the test page, then reload it a few times.
5. Return to the dashboard and click the refresh icon. Actual event counts and paths will appear.

The built-in Studio North workspace contains sample data, not collected data.

### Track your portfolio locally

Start your portfolio on a different port (e.g. 3001) and register its exact origin in MetricFlow, including the port. Copy the install snippet into the portfolio root layout, then reload the portfolio. The tracker uses the MetricFlow server's origin, so MetricFlow must keep running locally. Do not attempt to track a public HTTPS website with a localhost collector.

## Cloud setup (required to collect from a public website)

1. Create a Supabase project.
2. Open its SQL editor and run the included `supabase/001_metricflow.sql` once. It creates the schema, indexes, restricted database access and transactional per-site rate limiter.
3. Copy `.env.example` to `.env.local`, fill in your project URL, public anon key (or compatible publishable key), and server-side service role key.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
```

**Never commit or put the service role key in a NEXT_PUBLIC variable, tracker script or other client code.** The application validates user tokens on the server and scopes site ownership before analytics reads and deletion. The tables and collector function are not directly available to anon/authenticated clients.

4. Configure Supabase Auth's site URL and additional redirect URLs for your local and future deployed application. Create a test account and confirm email if enabled.
5. Restart the dev server or redeploy. Sign in and add your first real website.

Without these variables, a Vercel deployment displays the example dashboard but disables real collection and site management. Local persistence is never used as a Vercel fallback. The live cloud integration has not been verified against an actual Supabase project in this delivery.

## GitHub and Vercel

Create an empty repository called `metricflow`, then:

```powershell
git init
git add .
git commit -m "Initial commit - MetricFlow"
git branch -M main
git remote add origin https://github.com/hmesinoviic/metricflow.git
git push -u origin main
```

Import the GitHub repository in Vercel as a Next.js project. Configure the three Supabase environment variables in Vercel BEFORE deploying to enable tracking. Use Node.js 22 or later. Add the deployment origin to Supabase Auth settings. Redeploy after environment changes.

## Integrate with your real portfolio

Once MetricFlow is deployed, sign in and click **Add website**. Enter the exact publicly deployed portfolio origin (scheme + hostname + optional port, without path), e.g. `https://your-portfolio.vercel.app`.

Copy the generated snippet from **Install tracking**.

### Static HTML / GitHub Pages

Add the snippet before the closing body tag of every tracked page (replace the illustrative origin and key with the generated values).

```html
<script defer
  src="https://YOUR-METRICFLOW.vercel.app/metricflow.js"
  data-site="mf_YOUR_GENERATED_KEY"></script>
```

### Next.js portfolio

In `app/layout.tsx`, import Script and add the generated script inside the body:

```tsx
import Script from 'next/script'

// Inside your existing <body>:
<Script
  src="https://YOUR-METRICFLOW.vercel.app/metricflow.js"
  data-site="mf_YOUR_GENERATED_KEY"
  strategy="afterInteractive"
/>
```

If your website has a Content Security Policy, allow the MetricFlow origin in script-src and connect-src. Push the updated portfolio to GitHub and redeploy it. Visit it, then refresh MetricFlow.

## What is measured?

- **Pageviews:** accepted navigation events; the query string and fragment are removed.
- **Sessions:** unique random tab IDs, held in sessionStorage if available, until the tab is closed. Tabs cloned from another tab may share a session ID. These are not unique people, logged-in users, or industry-standard 30-minute sessions.
- **Active sessions:** tab IDs that recorded at least one pageview in the last five minutes (not a precise count of people currently online).
- **Views per session:** pageviews divided by unique tab IDs during the selected reporting range.
- **Sources:** referring domain of the entry page, or Direct if absent/same-site; not a full marketing attribution model.
- **Devices:** approximate classification from browser user-agent on the client; raw user-agent is not stored.
- All time series use UTC calendar days. Previous-period comparisons use the corresponding preceding number of calendar days (today's partial day can affect comparison).
- Cloud report reads are capped at 30,000 recent events across the current and comparison windows; a warning appears when capped. This is a low-volume portfolio architecture, not a high-scale analytics warehouse.

## Privacy and security boundaries

- No cookies, persistent cross-site visitor IDs, URL query parameters, raw IP addresses, or raw user agents are deliberately stored in the application analytics database. Hosting infrastructure can still log request metadata.
- The tracker honors Do Not Track and Global Privacy Control signals and does not collect form input. It skips same-path history changes.
- Page paths and referrer hostnames can still contain identifying information. Install only on appropriate public pages. Add `data-exclude="/account,/checkout"` to exclude paths and their descendants. Configure any applicable consent and privacy notices before collecting real visitors.
- Origin checks, event IDs, payload validation, and per-site collection rate limits (300 pageviews/minute) reduce accidental abuse. A public tracking key is not a secret; requests from a determined non-browser client can be forged. Use additional anti-abuse protection for public production use.
- Local events are pruned to roughly 180 days on new writes. Cloud retention is not scheduled automatically; the migration includes a suggested deletion query to schedule or run deliberately.
- Deleting a website deletes its collected events.
- This is a portfolio implementation, not a compliance or security certification. Authentication and database policies need live integration and security testing before a public production rollout.

## Tests

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The browser tests launch the production dashboard and a separate website on a second port, and use an isolated temporary local data directory. Use a blank Supabase environment during tests. See TESTING.md for verified results.

## Screenshots

![MetricFlow dashboard](screenshots/dashboard.png)

[Light dashboard](screenshots/light.png) · [Mobile dashboard](screenshots/mobile.png) · [Tracking installation](screenshots/install.png)

## Author

Hasan Mesinovic — [GitHub](https://github.com/hmesinoviic)
