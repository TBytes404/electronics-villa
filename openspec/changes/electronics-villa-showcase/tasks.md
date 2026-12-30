# Tasks

## 1. Foundation

- [x] 1.1 Review bundled Next.js 16 docs in `node_modules/next/dist/docs/` for server/client boundaries, `next/image`, metadata/viewport exports, and `cacheComponents`, and inspect the installed `@base-ui/react` 1.10 dialog types for `finalFocus` and transition state attributes; verify the static single-page approach needs no `next.config.ts` changes and record any constraints for implementation notes.
- [x] 1.2 Retheme `src/app/globals.css` to the forced dark editorial tokens (`#080B10`, `#111720`, `#19212D`, `#F5F7FA`, `#9BA6B5`, `#2F7DFF`, `#8AB4FF`, `#253041`), fix the `--font-sans` mapping to `var(--font-geist-sans)`, and add reduced-motion hooks; update `src/app/layout.tsx` metadata/viewport/dark `themeColor`, `<noscript>` visibility fallback, skip link, and `<main id="main-content">`, and update `src/app/manifest.json` to Electronics Villa with dark colors while preserving the staged "Electronics Villa" title; verify `npm run lint` and `npm run build` succeed and the rendered page exposes the title, dark background, and fallback style.
- [x] 1.3 Add `src/data/catalog.ts` importing `src/lib/product-links.json`: typed `CatalogKey`/`CatalogProduct`, the seven category groups mapped with `Record<CatalogKey, CategoryId>` covering all 21 keys exactly once, and an `en-IN` INR `formatPrice`; verify `npx tsc --noEmit` passes and a Node check confirms 21 products, every key assigned once, and `laptops` exposing both price and MRP.
- [x] 1.4 Add `src/lib/motion.ts` shared easing/duration/stagger constants plus small `Reveal` and stagger helpers with `MotionConfig reducedMotion="user"` support; verify `npx tsc --noEmit` and `npm run lint` pass and the built HTML includes the no-script/reduced-motion visibility rules.
- [x] 1.5 Add `src/components/ui/dialog.tsx` as a thin wrapper around the installed `@base-ui/react/dialog` primitives with dark surface styling, short open/close CSS transitions driven by Base UI state attributes, and reduced-motion transition disabling; verify `npx tsc --noEmit` and `npm run lint` pass, no new packages appear in `package.json`/`package-lock.json`, and transitions are inert when emulating reduced motion.

## 2. Editorial Shell and Hero

- [x] 2.1 Build the server-rendered shell in `src/app/page.tsx`: slim sticky header with Electronics Villa wordmark and Products anchor, hero region, Products section host, and footer with brand identity, Products link, server-supplied current year, and visible demo notice; verify header/hero/Products/footer DOM order, `#products` anchor navigation leaves the heading clear of the header, no cart/checkout controls exist, and no horizontal overflow at 390px and 1280px.
- [x] 2.2 Build the editorial hero at `#home`: oversized uppercase "SAMSUNG" display wordmark, Electronics Villa identity, "Powering Your Digital Life" tagline, outlined pill "Explore Products" CTA to `#products`, restrained blue atmosphere, hairline rule + dot accent, and layered square product render tiles using `next/image`; verify at 390×844 and 1280×900 that the wordmark and CTA are visible without clipping, hero images load, and the first viewport reads as the reference-inspired dark composition.
- [x] 2.3 Add the hero entrance choreography and shared hover/focus/press feedback; verify in a browser that the sequence settles within roughly two seconds, scrolling/CTA/filter controls remain responsive during it, reduced-motion emulation shows the final composition immediately, and no horizontal scroll appears while scrolling the hero.

## 3. Catalog and Product Detail

- [x] 3.1 Build the client catalog island receiving serializable products/categories props, with "All" plus seven category filter controls (`aria-pressed`), shared-layout active indicator, live result count, and a responsive 1/2/3-column grid; verify All shows all 21 products, every filter shows only its mapped subset and restores on All, the count updates and is announced, and the grid reflows at 390px, 768px, and 1280px without overflow.
- [x] 3.2 Build `ProductCard` with a fixed 1:1 `next/image` container and responsive `sizes`, name-derived alt text, name, formatted INR price, labeled MRP when present, clamped description, subtle "Demo" label, and "View details" cue inside a single full-card button with hover/press feedback; verify all 21 image requests succeed, no nested interactive elements exist, and pointer/Enter/Space activation opens the matching product.
- [x] 3.3 Build `ProductDetailDialog` using the shared dialog wrapper with a larger square image, name, formatted price, labeled MRP when present, description, demo orientation, and labeled close control; wire card activation to a single dialog instance with focus return to the exact opening card; verify focus moves inside and cycles, background scroll is locked, close/Escape/backdrop each dismiss without triggering background controls, and focus returns to the opening card.
- [x] 3.4 Add once-only staggered card/product reveals, immediate brief filter-change transitions, and dialog open/close polish; verify reveals do not replay on re-scroll, filtering updates products immediately without waiting on animation, reduced-motion disables travel/stagger/scale/layout sliding, and no console errors occur.

## 4. Integration Verification

- [x] 4.1 Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`; verify the build succeeds, the route is statically prerendered, no new packages were added, and the staged `layout.tsx` title fix is preserved.
- [x] 4.2 Run a production-build browser smoke at 390×844, 768×1024, and 1280×900 covering all filter groups, MRP display, card keyboard activation, all three dialog dismissal paths with focus return, hero/CTA anchor navigation, reduced-motion emulation, and JavaScript-disabled rendering; fix any failure, overflow, or clipping and re-check.
- [x] 4.3 Review `git status` and `git diff --stat` to confirm only intended source, metadata, and OpenSpec files changed, no starter remnants or stray assets remain, `src/lib/product-links.json` is untouched, and the stale `build-animated-electronics-storefront` change is untouched.

## Workflow follow-up

- Archive this change after implementation is reviewed and accepted.
- Drop or archive the stale `build-animated-electronics-storefront` change separately once this change is accepted.
- Replace or verify catalog prices, descriptions, and imagery before any public or commercial deployment.
