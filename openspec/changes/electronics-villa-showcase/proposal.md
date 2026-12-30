# Proposal

## Why

Electronics Villa still ships the Create Next App starter, while the repository now contains a complete 21-entry catalog (`src/lib/product-links.json`), matching dark-studio product imagery in `public/`, and two visual reference screenshots in `docs/assets/`. This change turns that material into a presentation-ready single-page storefront demo that is functionally small — browse, filter, inspect a product — but visually and interactively polished, matching the references' clean, light editorial storefront direction with smooth, restrained motion.

## What Changes

- Replace the starter `src/app/page.tsx`, starter metadata/styles, and default manifest with a light, editorial single-page storefront for Electronics Villa built on the existing Next.js 16 App Router, React 19, TypeScript, Tailwind CSS v4, `motion`, and the installed shadcn/Base UI setup.
- Apply the `docs/assets` visual direction: near-black canvas, oversized condensed uppercase display typography, hairline rules and dots, generous negative space, large square product imagery, minimal card chrome, and small restrained price/name metadata.
- Build the catalog from `src/lib/product-links.json` as the single source of truth: all 21 entries render with their provided name, description, INR price (`en-IN` formatting) and optional MRP, and local 1:1 image from `public/<key>/screen.jpeg`.
- Add a hand-curated category grouping over the 21 keys so visitors can filter the grid, with an "All" control selected by default and filters that immediately update the visible set.
- Add a server-rendered page shell: slim header with Electronics Villa identity and Products anchor, an oversized typographic hero with "SAMSUNG" wordmark, Electronics Villa name, "Powering Your Digital Life" tagline, and "Explore Products" action, plus a minimal footer with brand identity, demo notice, and current year.
- Open a product detail dialog from any card using the installed `@base-ui/react/dialog` wrapper, showing the larger 1:1 image, name, formatted price, optional MRP, description, and close control, with accessible modal behavior and focus return.
- Introduce a small shared motion layer using the installed `motion` package: hero entrance choreography, staggered card reveals, subtle card and control hover/press feedback, layout-animated active filter indicator, and smooth dialog transitions. Motion never blocks navigation or filtering and has reduced-motion and no-JavaScript visible fallbacks.
- Keep the feature surface intentionally simple: no search, mobile navigation drawer, category showcase cards, promotional banners, About/Contact sections, enquiry or mailto workflow, variants, cart, checkout, auth, API, database, URL state, or analytics.
- Treat prices, descriptions, images, and contact availability as demo content sourced from the supplied catalog file, flagged by a visible demo notice; do not edit `product-links.json` or invent specifications.
- Record that this change supersedes the stale `build-animated-electronics-storefront` plan (left physically untouched); no new npm dependencies are added.

## Capabilities

### New Capabilities

- `storefront-shell`: Dark editorial single-page shell — header, oversized hero, footer, demo notice, responsive composition, and reduced-motion-safe entrance/reveal behavior.
- `product-catalog`: 21-entry catalog adapter over `product-links.json`, category filters, responsive product grid/cards, local square imagery, and card interaction affordances.
- `product-detail`: Accessible Base UI product detail dialog with catalog content, dismissal paths, focus containment/return, and reduced-motion-aware transitions.

### Modified Capabilities

None. No main specs exist yet; the existing `build-animated-electronics-storefront` change is left untouched.

## Impact

- **Code:** Replaces starter content in `src/app/page.tsx`, updates `src/app/layout.tsx`, `src/app/globals.css`, and `src/app/manifest.json`, and adds catalog data/helpers under `src/data` and components under `src/components` (including a thin `src/components/ui/dialog.tsx` wrapper and motion helpers). Reuses `src/components/ui/button.tsx`.
- **Data & media:** Reads `src/lib/product-links.json` and references the 21 local product images under `public/<key>/screen.jpeg`; adds two product entries and images for the Galaxy Watch8 Classic and Sound Tower MX-T70.
- **Dependencies:** None added; uses existing Next.js, React, Tailwind, `motion`, `@base-ui/react`, `lucide-react`, and shadcn `base-nova` scaffolding.
- **Out of scope:** Search, mobile drawer, category showcase cards, promotional banners, About/Contact, enquiry workflow, variants, cart/checkout, backend/API, auth, database, analytics, public-launch content verification.
- **Stale plan:** `build-animated-electronics-storefront` remains on disk unchanged for now; it should be dropped or archived without implementation separately since its assumptions (no imagery/screenshots, 12 invented products, "Price on request") no longer match the repository.
