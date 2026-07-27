# Church Content Engine

Turns a weekly scripture reference or sermon title into a full week of branded,
ready-to-post content: a suggested posting calendar, editable captions, and
graphics rendered in the church's own branding at all 4 major platform sizes.

This is the MVP scaffold described in the build spec — v1 only, per the
"MVP cut" section: single admin per church, 4 built-in templates, auto-render,
simple editable captions, watermark on free tier, Stripe checkout, zip
download. No auto-posting/scheduling to social platforms (that's v2).

## Stack & key decisions

- **Next.js 14 (App Router) + TypeScript** — one deployable for UI + API routes.
- **PostgreSQL + Prisma** — matches the data model in the spec (Church, User,
  ContentWeek, GeneratedPost, Template).
- **NextAuth (Credentials provider)** — single admin user per church for v1;
  multi-user is a v2 concern per spec section 8.
- **Rendering: Satori + resvg, not a headless browser.** Templates are React/JSX
  trees with inline styles, rendered to SVG by [Satori](https://github.com/vercel/satori)
  and rasterized to PNG by [@resvg/resvg-js](https://github.com/yisibl/resvg-js).
  This is the "SVG-to-raster library" option called out in the spec — no
  per-image AI generation, no Chromium process per render, so marginal cost per
  image stays near zero. See `src/lib/render/`.
- **Captions are rule-based, not AI-generated** — cheap, deterministic, and
  fully editable inline before approval, matching "Caption generation (simple,
  editable)" in the MVP cut.
- **Scripture text**: KJV (public domain) via the free `bible-api.com` lookup —
  no API key, no licensing concern. NIV/ESV are stubbed out in
  `src/lib/bible.ts` since those require a licensed API integration and
  attribution string per their terms (spec section 9); wiring a specific
  provider in is a follow-up, not a v1 blocker.
- **File storage**: local disk under `public/uploads` and `public/renders`,
  behind a small adapter (`src/lib/storage.ts`) so swapping in S3/R2 later is a
  one-file change, not a rewrite.
- **Stripe**: single paid tier, subscription-mode Checkout, webhook flips
  `Church.subscriptionTier`. No annual discount yet, per spec.

## Data model

Implemented in `prisma/schema.prisma`, matching spec section 6:
`Church`, `User`, `ContentWeek`, `GeneratedPost`, `Template`, plus a `Photo`
model for the church's stock photo library (church → many photos).

## Free vs. paid gating (spec section 2)

- **Free**: built-in templates only, watermark on every rendered image, no
  logo/photo upload (`POST /api/upload` returns 403), capped at one generated
  content week per rolling 7 days (`POST /api/content-weeks`).
- **Paid**: logo + photo uploads unlocked, watermark omitted, no weekly cap.

## Content generation flow

`src/lib/generate.ts` is the orchestrator: given a `ContentWeek`, it
1. builds 3 caption variants (announcement / verse graphic / behind-the-scenes)
   via `src/lib/captions.ts`,
2. suggests a posting day/time per variant via `src/lib/calendar.ts`,
3. renders each variant at all 4 platform sizes (`src/lib/render/sizes.ts`)
   through the Satori/resvg pipeline, and
4. writes one `GeneratedPost` row per (post type × platform) — 12 per week.

## Getting started

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL at minimum to run locally
npx prisma migrate dev    # creates tables
npm run prisma:seed       # seeds the 4 built-in templates
npm run seed:demo         # optional: seeds a ready-to-explore demo admin login
npm run dev
```

Stripe checkout/webhook and non-KJV scripture lookups need their respective
env vars filled in (`.env.example`); everything else works with just a
Postgres `DATABASE_URL`.

There is no publicly hosted instance of this app — it only runs where you
deploy it (locally, or on a host like Vercel/Railway/Render with a Postgres
add-on). Next.js apps deploy to Vercel with effectively zero config; Postgres
needs its own add-on there (Railway/Render/Supabase/Neon all work and are
simpler if you want app + database on one platform).

### Demo admin login

`npm run seed:demo` creates/resets the "Afresh Church" pilot account (see
spec section 2) fully set up on the **paid** tier — brand colors, logo, and
two sample congregation photos already in place (`public/demo-assets/`, `prisma/seed-demo.ts`):

- **URL**: whatever `/sign-in` resolves to wherever you're running it
  (`http://localhost:3000/sign-in` locally)
- **Email**: `admin@afresh.church`
- **Password**: `AfreshDemo!2026`

This is a seeded demo account for exploring the product, not a hardened
production credential — change the password (or drop the seed) before using
this codebase for a real paying church.

## Tutorials

`/tutorials` (linked from the landing page and the dashboard nav) embeds four
short screen-recorded walkthroughs of the real app — no slides, no voiceover,
captured end-to-end against a running instance with Playwright:

- **Free plan**: sign up + generate your first week (watermarked, built-in
  styles), and a tour of what's gated (no logo/photo upload, 7-day cap).
- **Paid plan**: brand setup (logo, photos, colors), and generating an
  unlimited, watermark-free week.

Videos are `.webm` (VP8) under `public/tutorials/` — the bundled headless
Chromium/Playwright toolchain here doesn't include an H.264 encoder, so
there's no MP4 fallback yet. That plays natively in Chrome, Firefox, and Edge;
Safari support is limited. Re-record any of them by running the scenarios in
the (uncommitted, scratch) Playwright script used to generate them, or your
own screen recorder, against a running `npm run dev` + `npm run seed:demo`.

## What's deliberately not built yet (v2, per spec section 8)

- OAuth + auto-posting/scheduling to Instagram/Facebook/TikTok/X
- Multi-site/multi-campus support
- Team roles/permissions beyond a single admin
- Video content generation
- Full drag-and-drop template customization (v1 ships 4 built-in styles)
