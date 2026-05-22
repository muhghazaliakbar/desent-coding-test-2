# Design Audit — monis.rent Workspace Builder
**Auditor:** Claude (acting as UI/UX Lead)  
**Date:** 2026-05-21  
**Scope:** Full product audit — visual design, interaction design, information architecture, accessibility

---

## Executive Summary

The builder has a solid structural foundation: the two-column layout is correct, the slot metaphor is intuitive, and the room environment gives the canvas spatial context. However, several interaction design gaps make the experience feel incomplete rather than polished. The most damaging issue is **state blindness** — users repeatedly lose feedback about what they've done and what the system expects next. The second biggest issue is **visual weight distribution**: the workspace canvas doesn't feel like the hero it should be, because the sidebar competes equally for attention.

This document categorizes 22 specific issues across four severity levels and closes with a prioritized implementation roadmap.

---

## Severity Scale

| Level | Label | Definition |
|---|---|---|
| 🔴 | **Critical** | Breaks a core user task or creates confusion that prevents completion |
| 🟠 | **Major** | Measurably hurts the experience; user notices and is frustrated |
| 🟡 | **Minor** | Small friction; user works around it but experience suffers |
| 🔵 | **Enhancement** | No current failure, but would meaningfully raise quality |

---

## 1. Interaction Design

### 🔴 C-1 — Preset chips give zero feedback after selection

**What happens:** User clicks "Developer" — all slots fill with products. The chip looks identical before and after. There is no selected/active visual state, no confirmation animation, no indicator that anything happened.

**Why it matters:** Without feedback, users don't trust the system. They click again (toggling off), or worse, assume the click failed and leave.

**How to fix:**
- Track `activePresetId` in the Zustand store (set when `applyPreset()` is called, cleared when any slot is manually changed)
- Apply a filled state to the chip: `bg-accent text-white border-accent`
- Add a brief "swoosh" stagger animation across the stage slots on preset apply (the existing stagger infrastructure already supports this — just re-trigger `containerVariants`)

```tsx
// In preset-selector.tsx, read activePresetId from store
const activePresetId = useBuilderStore((s) => s.activePresetId);

// Chip className:
activePresetId === preset.id
  ? 'bg-accent text-white border-accent'
  : 'bg-paper text-ink-muted border-neutral-200 hover:border-accent ...'
```

---

### 🔴 C-2 — No item breakdown in the summary panel

**What happens:** Summary shows `$32 /week · 6 items`. The user cannot see *what* those 6 items are without scrolling back through the canvas to verify.

**Why it matters:** Before committing to "Rent this setup", users need to confirm what they're renting. Lack of a breakdown is a checkout-abandonment driver. This is the equivalent of an e-commerce cart with only a total and no line items.

**How to fix:**
Add a collapsible or always-visible item list above the CTA. Keep it compact:

```
Chair          Furradec Haru Plus         $13/wk
Desk           Electrical Adjustable      $11/wk
Monitor        27" 4K Multimedia          $7/wk
...
─────────────────────────────────────────────
Total                                     $32/wk
```

Each row should be a single line: slot label (left) + product name (center, truncated) + price (right). ~10px text, `text-ink-muted`. No need for thumbnails in this list.

---

### 🔴 C-3 — "Share my setup" is a broken button

**What happens:** The button exists in a prominent position, triggers a `console.log` and `alert()` placeholder. Clicking it in production (or in a demo review) reveals the feature doesn't work.

**Why it matters:** A broken feature in a submission is worse than no feature. It signals incomplete work. If you can't implement it before submission, it must be hidden.

**How to fix (option A — hide until implemented):**
Remove the button entirely. The user flow is complete without it.

**How to fix (option B — implement MVP):**
Use `navigator.share` (native share sheet on mobile) with a text summary of the setup:
```ts
const handleShare = async () => {
  const lines = Object.entries(slots)
    .filter(([, p]) => p)
    .map(([id, p]) => `${id}: ${p!.name} ($${p!.pricePerWeek}/week)`);
  
  await navigator.share({
    title: 'My monis.rent setup',
    text: `My Bali workspace: ${lines.join(', ')}. Total: $${getTotalPrice()}/week`,
    url: window.location.href,
  });
};
```
Fall back to clipboard copy if `navigator.share` is unavailable (check `'share' in navigator`).

---

### 🟠 M-1 — CTA disabled state is a dead end, not a guide

**What happens:** When essentials aren't filled, the button reads "Add 2 more essentials" at 30% opacity. It's disabled. The user knows *how many* are missing but not *which ones*.

**Why it matters:** Disabled CTAs without direction create frustration. The user must scan the entire canvas to find the unfilled required slots. This kills flow.

**How to fix:**
Two changes:
1. Make the missing-slots message actionable — clicking the disabled CTA should `setActiveSlot` to the first unfilled required slot, opening the picker directly for it.
2. Add a visual pulse on the unfilled required slots when the user interacts with the disabled CTA (one-time pulse, not a continuous `animate-pulse` which violates the skill rules).

---

### 🟠 M-2 — No hover state on filled canvas slots

**What happens:** When a slot is filled with a product, hovering over it shows only the generic `scale(1.02) y(-1)` hover effect. There's no tooltip or label showing the product name + price.

**Why it matters:** The slot label strip (17px, 8px text) is too small to read quickly. Users hovering over their setup want to know what's there. Currently they must click to open the picker just to confirm.

**How to fix:**
On hover, show a small tooltip anchored above the slot:
```tsx
// Inside Slot, on the motion.button:
<div className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap
                rounded-md bg-ink px-2 py-1 text-[10px] text-paper
                opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20">
  {product.name} · ${product.pricePerWeek}/wk
</div>
```
Requires `group` class on the button (already there) and the tooltip inside.

---

### 🟠 M-3 — No way to remove a product directly from the canvas

**What happens:** To remove a product from a slot, the user must: (1) click the slot, (2) wait for the picker to open, (3) scroll to the "Remove from slot" button at the bottom of the picker, (4) click it.

**Why it matters:** 4 steps for a destructive action that should take 1. This makes iteration slow and discourages experimentation.

**How to fix:**
Show a small `×` button on the slot on hover (only when filled):
```tsx
{isFilled && (
  <button
    onClick={(e) => { e.stopPropagation(); removeFromSlot(slotId); }}
    className="absolute right-0.5 top-0.5 z-20 hidden h-4 w-4 items-center
               justify-center rounded-full bg-ink/70 text-paper group-hover:flex"
  >
    <X className="h-2.5 w-2.5" />
  </button>
)}
```
`e.stopPropagation()` prevents the slot click (which opens picker) from firing.

---

### 🟡 m-1 — Preset chips don't clear their "active" state when slots are manually changed

**Related to C-1.** When a user applies "Developer" then manually swaps the monitor, the preset chip still appears selected (once C-1 is fixed). The active preset becomes invalid the moment any slot diverges from it.

**How to fix:**
In `selectProduct()` and `removeFromSlot()` actions in the store, clear `activePresetId`. The preset only remains "active" if the current slots exactly match it.

---

### 🟡 m-2 — Outdoor Gear zone card activates "filled" state when only 1 of 2 slots is filled

**What happens:** The Outdoor Gear card switches from dashed border to solid white card when either `surfboard` OR `motorcycle` is filled — even if the other remains empty. This creates visual inconsistency inside the card (solid card, dashed inner slot).

**How to fix:**
Change the condition from `slots["surfboard"] || slots["motorcycle"]` to `slots["surfboard"] && slots["motorcycle"]`. Or change the card styling to always be partially "aware" — e.g., show a thin solid colored border when partially filled, full fill only when all slots inside are filled.

---

## 2. Visual Design

### 🟠 M-4 — The workspace canvas doesn't feel like the hero

**What happens:** Both the canvas card (left) and the sidebar (right) have identical visual weight. Same border, same background, same shadow. The sidebar actively competes for first glance.

**Why it matters:** The canvas is the product's unique value proposition — the "wow" moment. It must dominate.

**How to fix:**
Increase the canvas's visual authority:
- Remove the `border` from the canvas card entirely, or make it invisible (`border-transparent`) — the canvas should feel like a stage, not a card
- Give the sidebar a slightly smaller visual footprint: `shadow-none border-neutral-100`
- Consider giving the canvas a `shadow-md` to lift it off the warm background

```tsx
// page.tsx — canvas section:
className="overflow-hidden rounded-2xl bg-paper shadow-md"  // no border

// page.tsx — sidebar aside:
className="flex flex-col gap-3"  // no container wrapper needed
```

---

### 🟠 M-5 — Product images inside slots fight with the white slot background

**What happens:** Slots use `bg-white` when filled. Product photos from monis.rent's CDN have their own white backgrounds. This creates a "white-on-white" effect with no separation — the product floats invisibly.

**Why it matters:** Users can't clearly see what product is in a slot. The slot loses its identity.

**How to fix:**
Two complementary changes:
1. Change filled slot background to match the room: `bg-[#F5F0E8]` (warm paper) instead of `bg-white`. This creates a subtle frame around the product image.
2. Remove the `border border-white/70` on filled slots — the product image IS the border.

For the Thumbnail component, add `object-contain` with a padded container so the product has breathing room:
```tsx
// In slot.tsx, image layer:
<Thumbnail
  src={product!.thumbnail}
  alt={product!.name}
  className="size-full object-contain p-1"  // add p-1 padding inside
/>
```

---

### 🟠 M-6 — Zone labels (9px, 30% opacity) fail WCAG AA contrast

**What happens:** Zone section titles like "COFFEE STATION" are rendered at `text-[9px]` with `color: rgba(0,0,0,0.30)`. On the warm floor background (`#D6CBBA`), this yields a contrast ratio of approximately **1.8:1**.

**WCAG AA requirement for small text (< 18px): 4.5:1.** This fails.

**How to fix:**
Increase to `rgba(0,0,0,0.55)` minimum, ideally `rgba(0,0,0,0.65)`:
```tsx
style={{ color: 'rgba(0,0,0,0.60)' }}
```
This brings contrast to approximately 4.2:1 against the floor background — close to AA compliance. For full compliance, increase to `rgba(0,0,0,0.70)`.

Also consider increasing font size to `text-[10px]` and reducing tracking from `widest` to `wider`.

---

### 🟡 m-3 — Lifestyle zones feel spatially disconnected from the main workspace

**What happens:** The workspace stage is a "room view" with depth and perspective. The zones at the bottom feel like a flat 2D product grid appended below. The transition from room → zones breaks the spatial metaphor.

**Why it matters:** The zones are meant to extend the workspace fantasy ("your whole Bali life"), but they currently feel like a second-thought appendix.

**How to fix:**
Two options:
- **Option A (minimal):** Add a contextual header above the zones like "Also available at your villa" and use icons or faint illustrations to suggest each zone is a *physical space*, not just a product category.
- **Option B (structural):** Move the zones outside the canvas card into their own row below, styled differently — more editorial, less "slot grid."

---

### 🟡 m-4 — Empty canvas has too much dead space at the top

**What happens:** The room environment sets the wall as the upper 68% and the floor as the lower 32%. The workspace content (monitors, desk, chair) is pushed to the bottom via `justify-end`. This means approximately 200-250px of solid warm wall color at the top of the canvas with nothing in it (except the floating plant/lamp slots in the corners).

**Why it matters:** On first load, the canvas looks empty and uninviting. Users may not immediately understand what the canvas is for.

**How to fix:**
Two strategies:
1. Add a very subtle "window" rectangle on the back wall — just an outlined rectangle suggesting a window. This gives the eye something without adding noise:
   ```tsx
   <div className="pointer-events-none absolute" style={{
     top: 32, left: '50%', transform: 'translateX(-50%)',
     width: 120, height: 80,
     border: '1.5px solid rgba(255,255,255,0.25)',
     borderRadius: 4,
   }} />
   ```
2. Alternatively, reduce the empty wall height by increasing `pt-6` to `pt-4` and reducing monitor row's top margin.

---

### 🟡 m-5 — Discount presentation is misleading in the picker

**What happens:** The product picker shows `$8/week` with a `-20%` badge. This implies $8 IS the discounted price, but there's no strikethrough showing the original price. Users can't assess whether the discount is meaningful.

**Why it matters:** The savings calculation in SetupSummary ("You save $3/week") appears without context. If users don't understand the discount model, the savings message loses credibility.

**How to fix:**
Show the original price crossed out in the product card:
```tsx
{opt.discountPercent && (
  <p className="text-[9px] text-ink-light line-through">
    ${Math.round(opt.pricePerWeek / (1 - opt.discountPercent / 100))}/wk
  </p>
)}
<p className="text-[10px] font-medium text-ink">
  ${opt.pricePerWeek}<span className="font-normal text-ink-muted">/wk</span>
</p>
```

---

## 3. Information Architecture

### 🟠 M-7 — The page has no onboarding for first-time users

**What happens:** A user arriving for the first time sees a canvas with dashed boxes and a "Click a slot to browse" message. There's no explanation of the mental model: *you're building a workspace, click the slots to fill them, rent everything at once.*

**Why it matters:** The concept — "clickable slots on a canvas" — is not obvious to non-technical users. The Quick Start presets are the fastest path to understanding, but they're styled as small secondary chips that many users will miss.

**How to fix (minimal, low-effort):**
Make the Quick Start section more prominent. Instead of tiny chips in the canvas header, give them a card-style treatment as the first-run action:

```
╔══════════════════════════════════════════╗
║  Start from a template, or build your own ║
║  [✈ Digital Nomad] [💻 Developer] [🎬 Creator] ║
╚══════════════════════════════════════════╝
```

Show this above the canvas on first visit only (check localStorage for any existing slot data; if empty, show the onboarding prompt).

---

### 🟡 m-6 — "Essentials" terminology is unexplained

**What happens:** The progress bar reads "ESSENTIALS · 1/3" with no explanation of what "essentials" means or why 3/3 is required before checkout.

**Why it matters:** Users unfamiliar with the concept may not understand why the CTA is disabled.

**How to fix:**
Add a tooltip on hover over the "Essentials" label, or a one-line explanation below the progress bar:
```tsx
<p className="mt-1 text-[10px] text-ink-light">
  Chair, desk, and monitor are required to start.
</p>
```

---

## 4. Accessibility

### 🔴 C-4 — No keyboard navigation between slots

**What happens:** There is no way to Tab through slots on the canvas. All slots are `motion.button` elements, which are focusable, but there's no logical tab order and no visible focus ring beyond the hover state.

**WCAG 2.1 — 2.1.1 Keyboard (Level A):** All functionality must be operable via keyboard.

**How to fix:**
1. Add `tabIndex` ordering to slot buttons in workspace-stage.tsx (follow the visual reading order: plant → lamp → webcam → monitor-2 → monitor-1 → monitor-3 → hub → keyboard → mouse → desk → chair → zones)
2. Ensure focus styles are visible: the current `outline outline-2 outline-accent` is only shown when `isActive` (selected via click) — it should also show on `:focus-visible`
3. Add keyboard shortcut: `Enter` on a focused slot should open the picker

```tsx
// In slot.tsx, add to motion.button:
onKeyDown={(e) => {
  if (e.key === 'Enter' || e.key === ' ') onClick();
}}
// And ensure focus styles:
className={clsx(
  ...,
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent',
)}
```

---

### 🟠 M-8 — Missing ARIA live region for price updates

**What happens:** When a product is added, the total price changes. Screen reader users have no way to know the price changed because there's no `aria-live` announcement.

**How to fix:**
```tsx
// In setup-summary.tsx, wrap the price in a live region:
<div aria-live="polite" aria-atomic="true">
  <span className="text-[38px] font-bold ...">
    ${total}
  </span>
  <span className="sr-only">per week</span>
</div>
```

---

### 🟡 m-7 — Product images lack meaningful alt text

**What happens:** The Thumbnail component receives `alt={product.name}` — e.g., `alt="27" 4K Multimedia"`. This is acceptable but minimal. Screen readers get the name but no context ("product image of" vs. "photo of" vs. "icon representing").

**How to fix:**
Update the Thumbnail to prefix the alt: `alt={`Photo of ${alt}`}` for URL-based images, and keep it as the product name for SVG icons.

---

## 5. Performance

### 🟡 m-8 — `<img>` tags should be replaced with `next/image`

**What happens:** The Thumbnail component uses a native `<img>` tag for URL-based thumbnails. All product photos from the Strapi CDN and Unsplash are loaded at full resolution without optimization.

**Why it matters:** Product images are the heaviest assets on the page. Un-optimized images inflate load time and Core Web Vitals (LCP).

**How to fix:**
```tsx
// In thumbnail.tsx:
import Image from 'next/image';

// Replace <img> with:
<Image
  src={src}
  alt={alt}
  fill
  className={clsx('object-contain', className)}
  sizes="(max-width: 768px) 100vw, 400px"
/>
// Wrap the parent in position:relative
```
For external domains (strapi.monis.rent, images.unsplash.com), add them to `next.config.js`:
```js
images: {
  remotePatterns: [
    { hostname: 'strapi.monis.rent' },
    { hostname: 'images.unsplash.com' },
  ],
}
```

---

## 6. Mobile

### 🔴 C-5 — No usable mobile layout

**What happens:** The workspace stage uses fixed pixel widths throughout:
- Desk: `w-[540px]`
- Monitor row items: `w-[116px]`, `w-[124px]`
- Keyboard: `w-[152px]`

On a 390px viewport (iPhone 15), these overflow horizontally. The entire canvas breaks.

**Why it matters:** A significant portion of monis.rent's traffic is mobile (digital nomads browsing from their phones). A broken mobile layout is a disqualifier for the challenge evaluation.

**How to fix — two-phase approach:**

**Phase 1 (minimal — prevents overflow):**
Wrap the workspace stage content in a `scale` transform that auto-fits to the container:
```tsx
// In workspace-stage.tsx, wrap the flex column:
<div
  className="w-full overflow-hidden"
  style={{ '--stage-scale': `min(1, calc((100vw - 48px) / 600))` } as React.CSSProperties}
>
  <div
    className="origin-top flex flex-col items-center"
    style={{ transform: 'scale(var(--stage-scale))' }}
  >
    {/* all existing content */}
  </div>
</div>
```

**Phase 2 (proper responsive layout):**
On mobile (`< lg`), stack the layout vertically:
- Canvas takes full width, reduced height (400px)
- Picker + Summary below, full width
- Bottom sheet or drawer pattern for the picker panel

---

## Summary: Issue Register

| ID | Severity | Area | Issue |
|---|---|---|---|
| C-1 | 🔴 Critical | Interaction | No feedback after preset selection |
| C-2 | 🔴 Critical | IA | No item breakdown in summary |
| C-3 | 🔴 Critical | Interaction | "Share my setup" is broken |
| C-4 | 🔴 Critical | Accessibility | No keyboard navigation |
| C-5 | 🔴 Critical | Mobile | Canvas breaks on mobile viewports |
| M-1 | 🟠 Major | Interaction | Disabled CTA is a dead end |
| M-2 | 🟠 Major | Interaction | No hover state on filled canvas slots |
| M-3 | 🟠 Major | Interaction | Remove action requires 4 steps |
| M-4 | 🟠 Major | Visual | Canvas doesn't feel like the hero |
| M-5 | 🟠 Major | Visual | Product images fight white slot backgrounds |
| M-6 | 🟠 Major | Visual | Zone labels fail WCAG contrast |
| M-7 | 🟠 Major | IA | No onboarding for first-time users |
| M-8 | 🟠 Major | Accessibility | Missing ARIA live region for price |
| m-1 | 🟡 Minor | Interaction | Preset active state not cleared on manual edit |
| m-2 | 🟡 Minor | Interaction | Zone card activates prematurely |
| m-3 | 🟡 Minor | Visual | Zones feel disconnected from room metaphor |
| m-4 | 🟡 Minor | Visual | Too much dead wall space on empty canvas |
| m-5 | 🟡 Minor | Visual | Discount pricing lacks original price |
| m-6 | 🟡 Minor | IA | "Essentials" label is unexplained |
| m-7 | 🟡 Minor | Accessibility | Product image alt text is minimal |
| m-8 | 🟡 Minor | Performance | Native `<img>` instead of `next/image` |

---

## Implementation Roadmap

### Sprint 1 — Before any demo/submission (🔴 Criticals only)
**Estimated effort: 4–6 hours**

1. **C-3** Fix Share button — implement `navigator.share` MVP or hide the button (30 min)
2. **C-5** Mobile canvas — add scale-to-fit wrapper on the workspace stage (1 hour)
3. **C-1** Preset active state — add `activePresetId` to store, apply filled chip style (1 hour)
4. **C-2** Item breakdown in summary — add collapsible line-item list above CTA (1.5 hours)
5. **C-4** Keyboard navigation — add `tabIndex` and `:focus-visible` styles (1 hour)

### Sprint 2 — Polish pass (🟠 Majors)
**Estimated effort: 6–8 hours**

1. **M-4** Canvas visual dominance — remove border, add shadow-md (15 min)
2. **M-5** Slot background warmth — change `bg-white` to `bg-[#F5F0E8]` on filled slots (15 min)
3. **M-6** Zone label contrast — increase opacity to 0.65 (5 min)
4. **M-1** CTA disabled state — clicking it jumps to first empty required slot (30 min)
5. **M-2** Hover tooltip on canvas slots (45 min)
6. **M-3** Quick-remove `×` button on hover (30 min)
7. **M-7** First-run onboarding prompt above canvas (1.5 hours)
8. **M-8** Add `aria-live` to price (10 min)
9. **m-8** Migrate to `next/image` + configure `remotePatterns` (1 hour)

### Sprint 3 — Quality (🟡 Minors)
**Estimated effort: 3–4 hours**

1. **m-5** Show crossed-out original price in product cards (30 min)
2. **m-4** Add subtle window shape to the back wall (15 min)
3. **m-6** Add "Chair, desk, and monitor required" subtitle under progress bar (10 min)
4. **m-1** Clear activePresetId on manual slot changes (15 min)
5. **m-2** Fix zone card border condition for multi-slot zones (15 min)
6. **m-3** Improve zones spatial framing (1 hour)

---

## One Decision I'd Make Differently

If I were designing this from scratch, the **product picker would be a bottom sheet / drawer** rather than a fixed right sidebar.

Currently the sidebar is always visible, which means it's always consuming 340px of horizontal space. That space is wasted whenever no slot is active (it shows just the "click a slot" empty state). The canvas — the most important thing — gets less space than it deserves as a result.

A bottom sheet pattern would let the canvas take the full page width. When a slot is clicked, a smooth sheet slides up from the bottom with product options. This is also the natural mobile pattern, making responsive design free.

The tradeoff: this is a bigger refactor than the current two-column layout allows. For V1, the sidebar is the right call. But this should be the post-launch architecture direction.

---

*End of audit. Total issues: 5 Critical · 8 Major · 7 Minor.*
