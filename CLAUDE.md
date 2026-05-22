# CLAUDE.md

This file is read automatically by Claude Code at the start of every session.
It provides the project context, conventions, and current state so Claude
doesn't need to be re-briefed each time.

## What this project is

A **workspace builder** for [monis.rent](https://www.monis.rent/) — a remote
work equipment rental service in Bali. The builder lets users design their
ideal setup visually (click slots for chair, desk, monitors, accessories) and
rent the whole thing in one go.

**Project owner**: Ghali (freelance contractor for monis.rent).
**Goal**: Build the production version of this feature, ready to integrate
into monis.rent's existing Next.js codebase.

## Commands

- `npm install` — install dependencies
- `npm run dev` — start dev server on http://localhost:3000 (redirects to /workspace-builder)
- `npm run build` — production build
- `npm run typecheck` — TypeScript validation (strict mode)
- `npm run lint` — Next.js ESLint

## Stack

- **Next.js 15** with App Router
- **React 19**
- **TypeScript** (strict mode, no `any` allowed)
- **Tailwind CSS 3.4** (custom color tokens for monis brand: `ink`, `paper`, `accent`)
- **Framer Motion** for slot animations and price bump
- **Zustand** with `persist` middleware for state
- **Lucide React** for icons

## Architecture

```
app/
├── layout.tsx                 # Root layout, Inter font, metadata
├── page.tsx                   # Redirects to /workspace-builder
├── globals.css                # Tailwind directives + scrollbar utilities
└── workspace-builder/
    ├── page.tsx               # Main page; composes sections; defines handleCheckout & handleShare
    ├── components/            # All UI components (client components)
    ├── hooks/
    │   └── use-builder-store.ts   # Zustand store — SINGLE SOURCE OF TRUTH
    ├── lib/
    │   ├── types.ts                # Product, SlotId, BuilderState
    │   └── slot-config.ts          # Slot definitions (required vs optional)
    └── data/
        ├── catalog.ts          # Static products (REPLACE with API in production)
        ├── presets.ts          # Quick-start preset definitions
        └── thumbnails.ts       # Inline SVG thumbnails (REPLACE with photos)
```

## State management

The Zustand store in `use-builder-store.ts` is the single source of truth.
Components subscribe via selector hooks. Never prop-drill state. Never
introduce another store.

Slot state is persisted to localStorage via `persist` middleware. Active
slot (UI state) is intentionally NOT persisted.

## Conventions

- **Server components by default**; use `'use client'` only when needed
  (event handlers, hooks, framer-motion). All workspace-builder components
  are client components because they're interactive.
- **TypeScript strict**; no `any`. Use `unknown` and narrow if needed.
- **No prop drilling.** Read from the store directly using selector hooks.
- **Tailwind utility classes only** for styling. Custom CSS only in `globals.css`.
- **`clsx`** for conditional className composition.
- **Color tokens** (from `tailwind.config.ts`): use `ink`, `paper`, `accent`,
  `success`, `danger` instead of raw colors. Add new shades to the config
  if a new color is needed.
- **Icons**: import from `lucide-react`. Stroke width 1.5 for visual consistency.
- **Animations**: prefer Framer Motion `<motion.div>` with spring transitions
  over CSS keyframes. Spring stiffness 500, damping 18 for "snap into place" feel.
- **Naming**: kebab-case for files (`product-picker.tsx`), PascalCase for
  components (`ProductPicker`), camelCase for everything else.
- **Commits**: imperative mood, max 72 chars.

## Integration points (when wiring to monis.rent)

Search the codebase for `INTEGRATION NOTE` and `INTEGRATION POINT` comments.
The main swaps needed:

1. **`data/catalog.ts`** — Replace static `CATALOG` array with API call.
   Add `useProductCatalog()` hook that fetches from monis.rent's product API
   and maps response to the `Product` type.

2. **`page.tsx` → `handleCheckout`** — Replace placeholder alert with
   monis.rent's `addItemsToCart()` action, then redirect to `/cart`.

3. **`data/thumbnails.ts`** — Replace inline SVG with product photo URLs
   from monis.rent's CDN (likely `/img/products/{slug}/thumbnail.webp`).
   The `Thumbnail` component already supports both SVG strings and image
   URLs — for URLs, switch to `<Image>` from `next/image`.

4. **`setup-summary.tsx` → `handleShare`** — Implement PNG export of the
   workspace using `html-to-image` or `@vercel/og`. Include monis branding
   and a referral code in the generated image.

5. **Variant handling** (not yet implemented) — Extend `Product` type with
   `variants: Variant[]` and add variant selection UI inside `ProductPicker`.

6. **Stock awareness** (not yet implemented) — Visibly disable out-of-stock
   items in the picker; tie to monis's inventory API + user's location.

## Required slots vs optional slots

Defined in `lib/slot-config.ts`. The required slots are:
- `chair`
- `desk`
- `monitor-1` (primary monitor)

The "Add setup to cart" button stays disabled until all required slots
are filled. Required-but-empty slots get the blue accent dashed border.

## Presets

Three personas, defined in `data/presets.ts`:
- **Digital Nomad** — minimal, budget-friendly, just-arrived essentials
- **Developer** — dual-monitor coding setup
- **Content Creator** — high-end displays + camera + lighting

When adding new presets, update the discriminator logic in
`presets.ts` only — UI auto-renders all defined presets.

## Things to avoid

- ❌ Don't add a router or new route without discussing with Ghali first;
  monis.rent's existing layout (header/footer) will wrap this page in production.
- ❌ Don't introduce new state libraries; Zustand handles everything we need.
- ❌ Don't replace Framer Motion with another animation library.
- ❌ Don't introduce design tokens outside the existing palette (`ink`,
  `paper`, `accent`, `success`, `danger`); ask first if needed.
- ❌ Don't hardcode product data in components; everything goes through
  the catalog data files.
- ❌ Don't add tests yet — we're still in prototype phase. Tests will come
  once we have API contracts locked in.

## Current open questions (need answers from monis.rent team)

These are blocking some design decisions; surface them when relevant:

1. **Variant handling** — Where to surface variant selection (desk sizes,
   monitor configs)?
2. **Bundle discount** — Is monis willing to give extra discount for
   completed essential setup (chair + desk + monitor)? Would be a strong USP.
3. **Stock & location awareness** — How is current product availability
   exposed via API? Per-location stock?
4. **Multi-location** — Will this feature ship for Bali only, or other
   locations too?
5. **Delivery date** — Should the summary show "delivered today" badge
   when items qualify for instant delivery?
6. **Analytics events** — Which events does monis want tracked (preset
   selection, item selection, drop-off, etc.)?

## Suggested next milestones

In rough order of value:

1. Wire up real product data from monis.rent API
2. Implement variant selection
3. Build "Share my setup" PNG export
4. Add bundle discount logic
5. Add stock-awareness and location-aware catalog
6. Mobile responsive layout
7. Analytics integration
