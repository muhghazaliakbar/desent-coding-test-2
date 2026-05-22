# monis.rent — Workspace Builder

An interactive workspace configurator for [monis.rent](https://www.monis.rent/), a remote-work equipment rental service in Bali. Users visually design their ideal setup — chair, desk, monitors, plant, accessories — and rent the whole thing in one click.

**Live demo:** _[add Vercel URL after deploy]_

---

## Approach

The core idea is to make rental feel like *design*, not *shopping*. Instead of a product list, users see a front-elevation view of a real desk inside a warm room. Every item has a slot on the canvas; clicking a slot opens a picker on the right. The setup total updates live as items are added.

**Key UX decisions:**
- Room environment (warm sand wall, cooler floor, baseboard line) gives the canvas spatial context so products feel grounded, not floating
- "Essentials" progress bar (chair + desk + monitor) keeps the user moving toward checkout without blocking exploration
- Quick-start presets (Digital Nomad, Developer, Content Creator) let users start from a curated baseline
- Lifestyle zones (Coffee Station, Outdoor Gear, Relax Zone, Garage Space) extend the builder beyond the desk — renting in Bali is about your whole life, not just your monitor

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router) |
| Styling | Tailwind CSS 3.4 with custom `ink`/`paper`/`accent` tokens |
| State | Zustand + `persist` middleware (survives page refresh) |
| Animations | Framer Motion — spring physics for slot pop-in and price bumps |
| Icons | Lucide React |
| Deployment | Vercel |

---

## Running locally

```bash
npm install
npm run dev        # → http://localhost:3000 (redirects to /workspace-builder)
npm run typecheck  # TypeScript strict validation
npm run build      # Production build
```

---

## Project structure

```
app/workspace-builder/
├── page.tsx                  # Layout, checkout/share callbacks
├── components/
│   ├── workspace-stage.tsx   # Visual canvas — room, desk, monitors, zones
│   ├── slot.tsx              # Reusable slot (empty / filled states)
│   ├── product-picker.tsx    # Right-side product browser
│   ├── setup-summary.tsx     # Price total + "Rent this setup" CTA
│   ├── preset-selector.tsx   # Quick-start persona chips
│   └── thumbnail.tsx         # Handles both SVG strings and image URLs
├── hooks/
│   └── use-builder-store.ts  # Zustand store — single source of truth
├── lib/
│   ├── types.ts              # Product, SlotId, BuilderState types
│   └── slot-config.ts        # Slot definitions (required vs optional)
└── data/
    ├── catalog.ts            # Static products (swap with API in production)
    ├── presets.ts            # Quick-start preset definitions
    └── thumbnails.ts         # Product photo URLs (monis.rent Strapi CDN + Unsplash)
```

---

## How it works

```
User clicks slot → setActiveSlot(id)
  → ProductPicker shows that category's options
    → User selects a product → selectProduct(slotId, product)
      → Slot animates the thumbnail in
      → SetupSummary bumps total price
```

Required slots (chair, desk, monitor-1) use the blue accent border when empty. The "Rent this setup" CTA stays disabled until all three are filled.

---

## Integration notes (for monis.rent team)

Search for `INTEGRATION NOTE` and `INTEGRATION POINT` comments — these mark the exact swap points:

1. **`data/catalog.ts`** → replace static array with `useProductCatalog()` hook calling `https://strapi.monis.rent/api/products`
2. **`page.tsx` → `handleCheckout`** → call `addItemsToCart()` then redirect to `/cart`
3. **`data/thumbnails.ts`** → all existing products already use Strapi CDN URLs; Unsplash fallbacks (plant, surfboard, motorcycle, bean bag, shelf) should be replaced when monis.rent adds those SKUs
4. **`page.tsx` → `handleShare`** → implement PNG export with `html-to-image`

---

## What I'd build next

1. Wire up live product data from Strapi API (endpoint already confirmed + public)
2. "Share my setup" PNG export with monis.rent branding + referral code
3. Variant selection — desk sizes, monitor configs
4. Bundle discount when all 3 essentials are filled
5. Stock awareness + location-aware catalog (Canggu vs Seminyak availability)
6. Mobile responsive layout
7. Analytics events (preset selection, drop-off point, AOV)
