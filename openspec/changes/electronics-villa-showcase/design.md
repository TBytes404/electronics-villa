# Design

## Context

See `proposal.md` for motivation and `specs/` for the behavior contracts.

- Repository: Next.js 16.5.3 (App Router, `cacheComponents`, `partialPrefetching`, React Compiler), React 19.3.1, TypeScript strict, Tailwind CSS 4.3.3 through `@tailwindcss/turbopack`, Motion 15.0.3, shadcn `base-nova` config (`components.json`), `@base-ui/react` 1.10.0, `class-variance-authority`, `cn` (with `src/lib/utils.ts` re-exporting it), `tw-animate-css`, `lucide-react`, and Geist fonts via `next/font/google` (`--font-geist-sans`, `--font-geist-mono`).
- `src/app/page.tsx` is still the Create Next App starter. `src/app/layout.tsx` has a staged title fix ("Electronics Villa") and metadata description "Powering Your Digital Life". `src/app/globals.css` is the default light shadcn token scaffold and has a latent bug: `@theme inline` maps `--font-sans: var(--font-sans)` (self-reference) while the layout defines `--font-geist-sans`. `src/app/manifest.json` still says `MyWebSite`/`MySite` with white colors.
- `src/lib/product-links.json` is the catalog source of truth: 21 entries keyed by snake_case slugs, each with `image` (`/<key>/screen.jpeg`), `name`, numeric `price`, `currency: "INR"`, and `description`; `laptops` also has `mrp`. The 21 product images in `public/<key>/screen.*` include 19 original 1024×1024 dark-studio renders plus two added product images, ~0.9–1.5 MB each (~23 MB total).
- `docs/assets/` holds two visual references: a near-black Samsung promo page with huge condensed white uppercase type, thin vertical hairline/dot accents, and floating device renders; and a dark storefront with a thin top bar, sparse wordmark, editorial hero with an outlined pill CTA, and a clean multi-column grid of large square product photos with tiny name + price metadata and no card borders.
- No test runner exists. `AGENTS.md` requires consulting `node_modules/next/dist/docs/` before writing framework code. No main specs exist under `openspec/specs/`; `build-animated-electronics-storefront` is stale and out of scope here.

## Goals / Non-Goals

**Goals:**

- A statically prerenderable single page with a confident editorial dark identity derived from the `docs/assets` references, not a generic card grid.
- A small functional surface: shell + 21-entry filterable catalog + one product detail dialog, all reusing installed dependencies.
- Motion that feels deliberately choreographed (hero sequence, staggered reveals, shared-layout active filter indicator, smooth dialog transitions) yet is quick, non-blocking, and fully reduced-motion/no-JS safe.
- Minimal code: one catalog adapter, one client catalog island, one Base UI dialog wrapper.

**Non-Goals:**

- Search, mobile navigation drawer, category showcase section, promotional banners, About/Contact sections, enquiry/mailto flow, product variants, cart, checkout, auth, API, database, analytics, URL state for filters or dialog.
- Editing `product-links.json`, generating new imagery, or converting the existing JPEGs as part of this change.
- Launch-ready business content; catalog values stay demo content under a visible demo notice.

## Decisions

### 1. Catalog adapter over the JSON source of truth

Create `src/data/catalog.ts` importing `product-links.json` and exporting:

- `type CatalogKey = keyof typeof catalogJson`.
- `CatalogProduct`: `slug`, `name`, `image`, `price`, `mrp?`, `currency`, `description`, `categoryId`, plus derived `alt` (e.g., `"${name}"` product image alt). Keep `price`/`mrp` numeric and format at render time.
- `categories`: ordered list of seven filter groups; `categoryId` union.
- `CATEGORY_BY_KEY: Record<CatalogKey, CategoryId>` typed so TypeScript fails if a JSON key lacks a group; the 21 keys map exactly once:

| Group label | Catalog keys |
| --- | --- |
| Phones & Tablets | `mobile_phones`, `foldable_flip_phone`, `tablets` |
| TVs & Audio | `television`, `sound_bars`, `sound_towers`, `wireless_earbuds_buds` |
| Laptops | `laptops`, `convertible_360_laptop` |
| Air Care | `air_conditioners`, `split_ac_complete_set`, `air_purifiers` |
| Refrigerators | `refrigerators`, `double_door_refrigerator` |
| Laundry & Kitchen | `washing_machines`, `top_load_washing_machine`, `microwaves` |
| Wearables | `smart_watches`, `ultra_smartwatch` |

- `products`: array in JSON key order; `formatPrice(amount, currency)` using `Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 })`.

Overlapping entries within a group (e.g., `mobile_phones` / `foldable_flip_phone`, `laptops` / `convertible_360_laptop`) are intentionally kept as separate products because the JSON defines them separately; the demo notice and unchanged descriptions frame them honestly. No deduplication or price rewriting.

- **Alternative considered:** one filter per JSON key (21 pills). Rejected as noisy for a simple demo.
- **Alternative considered:** hardcoding products in a component. Rejected; JSON stays the single source.

### 2. Server page with one client catalog island

`src/app/page.tsx` stays a Server Component importing `products`/`categories` and rendering the static shell (header, hero, footer) around a single `"use client"` catalog component receiving serializable props plus a serializable `currentYear` (computed on the server to avoid hydration drift).

The island owns only `activeCategory: CategoryId | "all"` and `selectedProductId: string | null`. It renders the filter bar, result count, grid, and the single detail dialog at its root. No context provider, URL params, `useSearchParams`, or shared store, keeping the route statically prerenderable under `cacheComponents`.

### 3. Editorial visual system

Retheme the existing shadcn token scaffold in `src/app/globals.css` to a forced dark palette (no `.dark` toggle, no light default):

| Token | Value | Use |
| --- | --- | --- |
| `--background` | `#080B10` | Page canvas |
| `--card`, `--popover` | `#111720` | Raised panels, dialog |
| `--secondary`, `--muted`, `--accent` | `#19212D` | Hover/elevated surfaces |
| `--foreground` | `#F5F7FA` | Primary text |
| `--muted-foreground` | `#9BA6B5` | Secondary text, captions |
| `--primary`, `--ring` | `#2F7DFF` | Primary accent, focus ring |
| `--primary-foreground` | `#FFFFFF` | Text on primary |
| `--border`, `--input` | `#253041` | Hairlines, dividers |
| `--radius` | `0.25rem` | Restrained rounding |
| `--accent-soft` | `#8AB4FF` | Subtle highlight, dot markers |

- Fix the font token mapping (`--font-sans: var(--font-geist-sans)`, `--font-mono: var(--font-geist-mono)`). No new font download; the editorial voice comes from uppercase display sizing (`clamp()` up to ~`11vw`/10rem), tight tracking (`-0.03em` to `-0.05em`), bold weight for the hero wordmark, small uppercase tracked eyebrows, and Geist Mono for prices/meta. Reference typography is condensed; Geist at tight tracking and heavy weight is the closest available without adding a font dependency.
- Layout shell: `max-w-[1320px]` centered content with responsive gutters (`1.25rem` mobile, `2rem` tablet, `3rem` desktop), generous vertical spacing (`clamp(4rem, 10vw, 9rem)` between sections), hairline borders (`1px solid var(--border)`), dot markers, and restrained blue radial glow behind the hero. Avoid purple gradients, glassmorphism, glowing borders, and heavy shadows.
- **Header:** slim fixed/sticky bar; tiny tracked "ELECTRONICS VILLA" wordmark left, "Products" anchor right (with a small count or index label). Transparent over the hero, then gains near-black translucent surface + bottom hairline after scroll; height fixed so content never shifts. In-page anchors use `scroll-mt-28`; no global smooth scrolling, so hash jumps remain immediate.
- **Hero (`#home`):** desktop editorial split with oversized uppercase "SAMSUNG" wordmark (accessible label), Electronics Villa eyebrow/name, tagline "Powering Your Digital Life", and an outlined pill "Explore Products" CTA (reference-inspired: thin 1px border, uppercase tracked text, subtle hover fill). Right side layers 2–3 existing dark-studio renders (e.g., `mobile_phones`, `laptops`, `ultra_smartwatch`) as floating square tiles with soft blue rim light and a thin vertical hairline + dot scroll cue matching the Samsung reference. Mobile stacks the wordmark, tagline, CTA, and one featured render without clipping; hero uses `overflow-hidden`. The main render may use `priority`; remaining hero tiles are lazy.
- **Catalog (`#products`):** section header with a small index/eyebrow (e.g., "01 — Catalog"), large heading "Explore Samsung Products", short subline, live result count, then a filter row of quiet uppercase text pills with a shared-layout underline/pill highlight rather than loud filled chips. Grid: 1 column (`<640px`), 2 columns (`640–1023px`), 3 columns (`≥1024px`) with moderate gutters and no card borders; each card is an image-first square, followed by a compact meta block (name, formatted price, MRP when present, 2-line clamped description, "View details" with arrow cue) and a small "Demo" tag. Hover gently elevates the image (scale 1.03–1.05), reveals a subtle surface/hairline treatment and shifts the arrow, all without moving layout.
- **Footer:** hairline top border, brand identity, compact mineral "Products" anchor, demo notice clearly stating product data and imagery are for demonstration and not a live store, current year from server.
- Update metadata/viewport: title "Electronics Villa" (preserved), description "Powering Your Digital Life", dark `themeColor` `#080B10`, `manifest.json` name/short_name "Electronics Villa", dark colors, existing icons unchanged. Add skip link, `<main id="main-content">`, and `lang="en"`.

### 4. Base UI dialog wrapper and detail dialog

Add `src/components/ui/dialog.tsx` wrapping `@base-ui/react/dialog` (`Root`, `Portal`, `Backdrop`, `Popup`, `Title`, `Description`, `Close`) following `base-nova` conventions; no new packages.

- Controlled single instance: `open={selectedProductId !== null}`, `onOpenChange` clears selection. Each product card is the opener; pass Base UI's `finalFocus` (or equivalent) with a ref to the card button that opened it so focus returns to that exact card on close, Escape, or backdrop dismissal. Verify the installed Base UI 1.10 prop/attribute names before wiring.
- Styling and transitions use Base UI's state attributes (`data-starting-style` / `data-ending-style` / open state) with CSS transitions (opacity + subtle scale/translate) via Tailwind utilities; no `AnimatePresence` layer. Backdrop `bg-black/70` with slight blur; popup on `#111720` with hairline border and `rounded-md`.
- Layout: desktop two-column (large square image left, right column: "Demo product" eyebrow, title, price + MRP, description, close button); mobile stacked scrollable panel with the close control always reachable and no horizontal overflow. Close icon button has an accessible label; dialog has `Title` and `Description`.
- Under `prefers-reduced-motion`, transition durations are disabled so the dialog appears/disappears without scale or travel while Base UI's focus trap, scroll lock, inert background, Escape, and backdrop dismissal continue to work.

- **Alternative considered:** custom native `<dialog>` + `showModal()`. Rejected because Base UI Dialog is already installed and handles focus trapping/restoration, scroll locking, and inertness.
- **Alternative considered:** one dialog per card. Rejected to keep DOM small and markup simple; a single controlled dialog with explicit focus return covers all cards.

### 5. Motion language

Use the installed `motion` package (`motion/react`) with a small shared config in `src/lib/motion.ts`:

- Easing `[0.22, 1, 0.36, 1]`; durations: fast `0.16s` (feedback), base `0.45s` (reveals), hero `0.7–0.8s`; stagger `0.06s` general, `0.035s` grid/filter.
- Wrap the client island in `<MotionConfig reducedMotion="user">`.
- **Hero choreography:** variant-orchestrated sequence — wordmark clip/translate reveal, eyebrow/tagline fade-up, CTA fade-up, and hero tiles settling with short offsets; total settle ≤ ~2s. The sequence never blocks pointer events, scrolling, or anchor activation.
- **Catalog reveals:** a small `Reveal` helper (`whileInView`, `viewport={{ once: true, amount: 0.2 }}`, `y` 18–24px + opacity) and staggered cards; filter changes use a `LayoutGroup`/keyed grid with a brief 0.03–0.04s per-item fade/rise that runs immediately, not gated on viewport entry. Active filter highlight uses a shared `layoutId` indicator that snaps under reduced motion through `MotionConfig`.
- **Interaction feedback:** CSS transitions for image scale, link/element color and hairline intensity, plus Motion `whileTap` scale (`~0.99`) on cards/buttons; `motion-reduce` variants disable transform motion. No layout-triggering properties, no parallax, no scroll hijacking, no continuous ambient background animation.
- **Fallbacks:** CSS `@media (prefers-reduced-motion: reduce)` forces `[data-motion-reveal]` and hero animated elements to `opacity: 1 !important; transform: none !important; clip-path: none !important`; a `<noscript><style>` block in `layout.tsx` applies the same visibility override so server-rendered content is never stuck hidden. Verify SSR output/hydration to ensure no flash or hidden content without JS.

### 6. Media and performance

- Render each product image with `next/image` (`fill` or fixed intrinsic dims) inside an `aspect-square` container with `sizes` matching the grid: `(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw`; rely on Next's default optimizer to downscale and serve AVIF/WebP from the 1024px JPEGs. No source conversion in this change.
- First grid images lazy-load below the fold; only the primary hero image uses `priority`. Reserve space via aspect ratios to avoid layout shift.
- Avoid unnecessary client boundaries: only the catalog island, the dialog wrapper, and motion helpers are client modules; shell text stays server-rendered.

### 7. Verification approach

No test runner is committed. Verify with:

1. Static checks: `npm run lint`, `npx tsc --noEmit`, `npm run build` (confirms static prerender under the experimental flags and no new packages).
2. Browser smoke against a production build at 390×844, 768×1024, and 1280×900: all 21 cards and image requests, every filter subset and "All" restore, result-count announcement, MRP on `laptops`, pointer/Enter/Space card activation, dialog focus trap/scroll lock/close/Escape/backdrop/focus return, no horizontal overflow, no console or hydration errors.
3. Motion review: hero sequence settles promptly and doesn't block interaction; reveals play once; filter update immediate; hover/press feedback subtle; reduced-motion emulation disables travel/stagger/scale; JavaScript-disabled load keeps hero, grid, and footer visible.
4. Optional ephemeral Playwright/axe check (not committed) for accessibility landmarks, names, focus visibility, and contrast.

## Risks / Trade-offs

- **Base UI 1.10 transition attributes and `finalFocus` details may differ from memory** → Inspect the installed package types/examples during implementation; centralize behavior in `src/components/ui/dialog.tsx` and verify focus return to the exact opening card for all three dismissal paths.
- **Large source JPEGs (~23 MB total)** → Rely on `next/image` responsive optimization and fixed aspect containers; if build/browser checks reveal slow loading, note it as a follow-up optimization rather than converting assets inside this change.
- **Catalog has overlapping, range-derived, and placeholder prices (e.g., `wireless_earbuds_buds`, range-min entries)** → Render the supplied values unchanged with a visible demo notice; never infer discounts or specifications.
- **Editorial styling could hurt readability/usability** → Keep body copy and controls in accessible contrast, cap display sizes with fluid `clamp()`, and verify keyboard focus, wrapping, and overflow at 320–1440px.
- **Motion could hide content or cause jank** → Limit to transform/opacity/clip-path, cap hero sequence under ~2s, use immediate filter updates, and enforce reduced-motion + `<noscript>` overrides.
- **Existing `globals.css` font token self-reference and default light manifest** → Fix within the styling/layout task and verify computed font family and dark theme in the browser.
- **`cn` package vs shadcn's usual `clsx` + `tailwind-merge`** → Follow the repo's existing `cn` import convention already used by `src/components/ui/button.tsx` and `src/lib/utils.ts`.

## Migration Plan

No data migration. Replace starter `page.tsx`/`globals.css`/metadata and add new modules; rolling back the implementation commit restores the starter page. The stale `build-animated-electronics-storefront` change is not modified by this plan and should be discarded or archived separately.

## Open Questions

None blocking. Real catalog verification and replacement of demo prices/imagery remain follow-ups outside this change.
