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
npm run dev
```

Stripe checkout/webhook and non-KJV scripture lookups need their respective
env vars filled in (`.env.example`); everything else works with just a
Postgres `DATABASE_URL`.

## What's deliberately not built yet (v2, per spec section 8)

- OAuth + auto-posting/scheduling to Instagram/Facebook/TikTok/X
- Multi-site/multi-campus support
- Team roles/permissions beyond a single admin
- Video content generation
- Full drag-and-drop template customization (v1 ships 4 built-in styles)
