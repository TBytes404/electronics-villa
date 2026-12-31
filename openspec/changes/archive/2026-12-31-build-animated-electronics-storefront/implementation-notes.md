# Implementation Notes — Animated Electronics Storefront

## Task 1.1 — Bundled Next.js 16 documentation review

Reviewed the installed docs under `node_modules/next/dist/docs/`:

- `app/getting-started/server-and-client-components.md`, `app/guides/server-and-client-boundary.md`, `app/api-reference/directives/use-client.md`
- `app/api-reference/components/image.md`
- `app/api-reference/config/next-config-js/basePath.md`
- `app/guides/static-exports.md`
- `app/api-reference/file-conventions/layout.md`
- `app/api-reference/functions/generate-viewport.md`, `app/api-reference/functions/generate-metadata.md`
- `app/api-reference/file-conventions/metadata/manifest.md`

Constraints recorded:

1. **App Router server/client boundary**
   - `layout.tsx` and `page.tsx` are Server Components by default. Static copy and page composition remain server-rendered; only interactive or motion-bearing leaves get `"use client"`.
   - `metadata` and `viewport` exports are only supported from Server Components. They cannot be exported from a `"use client"` file.
   - Server Components can be passed as `children` into client providers, keeping copy/SKU markup in the RSC payload.
   - No runtime dynamic APIs (`cookies`, `headers`, `searchParams`, route handlers, server actions, runtime fetches) are used, preserving static export.

2. **`next/image` + static export**
   - `images.unoptimized: true` is required for static export (and already configured); pass `unoptimized` on `Image` as well for explicitness.
   - `next/image` does **not** automatically prefix `src` with `basePath`. Every configured media URL must go through the single `withBasePath()` helper before reaching `Image`.
   - `priority` is deprecated in Next 16; use `preload` for the primary hero image (`preload` inserts a `<link>`), and `loading="lazy"` (default) for below-the-fold media. `sizes` should be provided for fill/responsive images.
   - `fill` requires a positioned parent; the `MediaFrame` wrapper supplies `relative` plus a locked aspect-ratio box.
   - No optimizer runs, so supplied assets must be pre-sized (documented in `public/images/README.md`).

3. **`basePath`**
   - `basePath` is read at build time and inlined into bundles; building with `NEXT_PUBLIC_BASE_PATH=/electronics-villa` must prefix all image/asset URLs explicitly through `withBasePath()`.
   - Existing `next.config.ts` already computes `basePath` from `NEXT_PUBLIC_BASE_PATH` and strips a trailing slash.

4. **Metadata / viewport / layout**
   - Root layout declares `<html lang="en">` and `<body>`; no manual `<head>`, `<title>` or viewport `<meta>` tags.
   - Static `metadata` (`title`, `description`, `applicationName`) and `viewport` (`themeColor`, `colorScheme: "dark"`) objects are valid in the Server Component layout.
   - `src/app/manifest.json` is a metadata file convention (auto-linked); its colors are dark (`#080B10`).
   - `<noscript><style>` in the layout provides visibility overrides without JS.

5. **Config check**
   - `next.config.ts` needs no change: `output: "export"`, `basePath`, `images.unoptimized`, `reactCompiler`, and Tailwind Turbopack loader are already present.

## Task 1.2 — Dependency / API baseline

- `npm ls motion @base-ui/react lucide-react --depth=0` confirms:
  - `motion@15.0.3`
  - `@base-ui/react@1.10.0`
  - `lucide-react@1.97.0`
- No packages were added; `package.json` / `package-lock.json` remain unchanged.
- `@base-ui/react/dialog` 1.10 type findings:
  - `Dialog.Root`: `open`, `defaultOpen`, `onOpenChange(open, eventDetails)`, `onOpenChangeComplete(open)`, `modal` (default `true`), `disablePointerDismissal`, `actionsRef`.
  - `Dialog.Popup` exposes `initialFocus?: boolean | RefObject<HTMLElement | null> | ((openType) => boolean | HTMLElement | null | void)` and `finalFocus?: boolean | RefObject<HTMLElement | null> | ((closeType) => boolean | HTMLElement | null | void)`.
  - `Dialog.Portal` has `keepMounted` (default `false`).
  - State attributes: `data-open`, `data-closed`, `data-starting-style`, `data-ending-style`, `data-nested`, `data-nested-dialog-open`.
  - Focus trap, scroll lock, Escape and outside-press dismissal are built in for modal dialogs.
  - Modal docs recommend rendering `Dialog.Close` inside the popup so touch screen readers can dismiss.
- Existing `src/components/ui/dialog.tsx` already wraps Base UI Dialog primitives; it will be upgraded with reusable CSS transition classes in `globals.css` and verified with `npx tsc --noEmit`.
- `npx tsc --noEmit` baseline passed before implementation edits.

## Task 1.3–6.6 — Implementation and verification results

Verified with final production build in `out/`. Browser checks used headless Chrome over the Chrome DevTools Protocol against the exported static output served by `python3 -m http.server`; no test dependencies were added to the repository.

### Data, content, and unit checks

- Temporary Node assertions (outside the repository, transpiling the local TS modules with the installed `typescript` package) passed for:
  - exactly 12 products with category counts 3/2/2/3/2 across Smartphones/TVs/Laptops/Home Appliances/Wearables;
  - 6 filter controls, 6 category cards, and the required category-to-filter mappings (including both appliance cards → Home Appliances);
  - 3 promotions with titles and Smartphones/TVs/Home Appliances targets;
  - 12 product media slots, 3 promotional media slots (1600×1000, 16:10), and 3 optional brand/hero slots, all starting with `src: null`;
  - constant `"Price on request"`, demo-only variant labels, products omitting variants where appropriate, and no numeric price/spec fields;
  - `normalizeSearchText`/`searchProducts` for empty query (12), case-insensitive `GALAXY` (7), diacritic `BESPÓKÉ` (2), category/keyword/description matches, multi-token AND matching, and no-match empty state;
  - `buildEnquiryMailto` subject/body encoding, product/variant inclusion, general draft fallback, and explicit no-transmission wording;
  - `public/images/README.md` paths/dimensions/budgets matching `src/data/media.ts`;
  - `public/images/` contains only `README.md` (no generated imagery), and `src/lib/product-links.json` is untouched and unreferenced.
- `ratioLabel` was corrected during verification to present canonical design ratios (`16:10` for 1600×1000, `4:3` for 1200×900, etc.); placeholder labels now show the expected ratios.

### Responsive and interaction browser checks

- Page overflow audit at 320, 390, 440, 480, 768, 1024, 1280, and 1440 px: `scrollWidth === innerWidth` at every width; product grid was 1 column below 440 px, 2 columns from 440–1023 px, and 3 columns at ≥1024 px.
- Overlay fit audit at the same eight widths (28/28 checks): search dialog, product detail dialog, and mobile drawer (below 768 px) stay within the viewport, keep `body` scroll locked while open, and produce no horizontal overflow.
- Functional pass at 1280×900 (41/41 checks): header scroll state, active navigation, every filter count and `aria-pressed`, category/promo/footer filter handoffs, card keyboard activation (Enter/Space), variant single-select, focus trap, inquiry handoff/replace/remove, Escape/backdrop dismissal and focus restoration, search normalized/diacritic/no-match cases, search-to-detail handoff, and never more than one dialog mounted.
- Mobile pass at 390×844 (12/12 checks): header controls, drawer links/search entry and focus trap, Escape/outside/link dismissal and focus return, drawer-to-search handoff, mobile bottom-sheet detail scrolling, close button focus return, and minimum tap-target sizes.
- Acceptance smoke at 390×844, 768×1024, and 1280×900 (147/147 checks): all primary header/footer/drawer links, all six filters, all six category handoffs, all three promo handoffs, all five footer category shortcuts, placeholder labels and counts, card keyboard open/Escape, search open/query/empty/select, no HTTP ≥400 responses, no missing-image requests, and no console/hydration errors.
- Additional check confirmed backdrop dismissal of product detail also returns focus to the opening card.

### Motion, pointer, reduced-motion, and no-JS checks

- Motion/reduced-motion/no-JS audit (15/15 checks):
  - reduced-motion emulation makes hero/reveals/promos/drawer links immediately visible in final positions with transition durations `0s`, disables parallax, hides spotlight, ignores pointer depth, and opens/closes dialogs without travel;
  - coarse/touch emulation sets no pointer-depth custom properties;
  - JavaScript-disabled load leaves hero, all 29 reveals, 12 cards, 24 placeholders, contact, footer, and the Products CTA visible and usable, with anchor navigation working.
- Extended motion audit (11/11 checks):
  - hero reveals in order: background → wordmark → identity → eyebrow/tagline → CTA, with all elements settled by ~2.04 s;
  - no running animations at idle after settle;
  - parallax translations stayed bounded between −28% and +4% of element height across the full page scroll with no horizontal overflow;
  - promotional reveals did not replay on scroll return;
  - computed `scroll-behavior` remained `auto`;
  - hover feedback on a product card changed transform/spotlight only, keeping card dimensions stable.
- Reduced-motion/no-JS CSS hooks are also present for `[data-motion-parallax]` and overlay transitions; `MotionConfig reducedMotion="user"` wraps the storefront.

### Accessibility checks

- Accessibility audit passed 20/20 checks: heading hierarchy (single `h1` "SAMSUNG"), landmarks, accessible names on all controls, labeled `role="img"` placeholders, no missing image `alt` attributes, no empty/`#` anchors, visible in-view keyboard focus traversal, dialog labels/descriptions, live-region counts, variant radio legend, background inert/scroll-locked while modal open, search outside-click focus restoration, fine-pointer spotlight, and contact placeholder labels.
- Token contrast on the dark background: foreground 18.36:1, muted 7.99:1, accent-soft 9.43:1, primary 5.16:1.
- Optional axe/Lighthouse automation was not run because neither tool is installed and no packages were added; findings above come from the temporary CDP assertions.

### Media contract and base-path verification

- Default build renders 24 labeled placeholders (hero 3 + category 6 + product grid 12 + promos 3), zero `<img>` tags, and zero image/404 network requests.
- Temporary media swap: set `productMedia["galaxy-s-series"].src = "/web-app-manifest-192x192.png"` (no component edits) and built with `NEXT_PUBLIC_BASE_PATH=/electronics-villa`, served under `/electronics-villa/` via a temporary symlinked static server:
  - 3 swapped images (hero, category, product card) rendered at `/electronics-villa/web-app-manifest-192x192.png`, with 21 remaining placeholders;
  - only the primary hero image was preloaded; below-fold images kept `loading="lazy"` and loaded on scroll;
  - locked 4:3 frame dimensions were unchanged and detail view reused the swapped base-pathed image;
  - stylesheet, script, font, manifest, and image URLs all resolved with 200s under `/electronics-villa/`.
- Restored `src/data/media.ts` (`src: null`) and rebuilt without `NEXT_PUBLIC_BASE_PATH`: `out/index.html` returned to 24 placeholders, zero `<img>` tags, unprefixed `/_next/` assets, `/manifest.json`, expected section IDs/copy, theme color `#080B10`, title "Electronics Villa", and `<noscript>` fallback.

### Final checks and known limitations

- Final `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass; `/` is statically prerendered in `out/`.
- `package.json`, `package-lock.json`, `next.config.ts`, legacy `src/lib/product-links.json`, and legacy `public/<key>/screen.jpeg` files were not modified. No temporary test scripts or test assets were left in the repository.
- All product, promotional, and optional brand media slots intentionally remain `src: null` placeholders until licensed owner-supplied files are added and enabled in `src/data/media.ts`.
- Demo labels, placeholder contact details, and demonstration catalog copy must be replaced with authorized business information before public deployment.
- `out/` was regenerated by the final build and is the artifact inspected for static export.
- Headless browser audits used temporary scripts outside the repository; optional axe/Lighthouse checks remain available for a later pass if those tools are introduced.
