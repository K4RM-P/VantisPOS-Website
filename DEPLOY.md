# Deploying Vantis marketing site to Vercel

This is a fully static Astro site (`output: "static"`, no server routes), so
no adapter is required — Vercel's built-in Astro framework preset builds
`dist/` and serves it directly.

## First-time setup (Vercel dashboard)

1. Push this repo to GitHub (already wired: `origin` → `https://github.com/K4RM-P/VantisPOS-Website.git`).
   ```bash
   git push -u origin main
   ```
2. Go to [vercel.com/new](https://vercel.com/new) and import the `VantisPOS-Website` repository.
3. Framework preset: **Astro** (auto-detected via `vercel.json` / `astro.config.mjs`).
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install` (default)
4. Click **Deploy**. Vercel gives you a `*.vercel.app` URL immediately after the first build finishes.

## Every subsequent deploy

Push to `main` — Vercel rebuilds and redeploys automatically on every push
(and creates a preview deployment for every other branch/PR).

## Environment

All optional. Set them in Vercel (Settings, Environment Variables), then redeploy.

| Variable | What it does |
|---|---|
| `PUBLIC_BOOKING_URL` | Booking page for "Book a call". Empty sends people to /contact. |
| `PUBLIC_SUPPORT_PHONE` | Phone number. Hidden when empty. |
| `PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare Turnstile on Get Vantis. Off when empty. |
| `PUBLIC_DEMO_URL` | Live demo address. Its page title must contain "VantisPOS" and it must allow cross-origin reads, or /demo shows the video. |
| `PUBLIC_PORTAL_URL` | Client portal address. |

Prices come from the portal's `/api/pricing` when the site is built, with a fallback in `src/lib/getvantis/pricing.ts`.
Redeploy the site after changing prices in the portal.

The compatibility rules in `src/lib/getvantis/compat.ts` mirror `docs/compatibility-rules.md` in the portal repo. Change both together.

## Checks

`npm run check`, `npm test`, then `npm run build` and `npm run test:e2e`.

## Attaching a custom domain later

1. In the Vercel project, go to **Settings → Domains**.
2. Enter the domain (e.g. `vantispos.com`) and add it.
3. If the domain's DNS is already on Vercel, it's configured automatically.
   Otherwise, add the A/CNAME records Vercel shows you at your current DNS host.
4. Wait for DNS propagation (usually minutes, up to 24h) — Vercel provisions
   a free TLS certificate automatically once the records resolve.
