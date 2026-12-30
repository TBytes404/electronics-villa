# Tasks — Revised Anti-AI-Slop Plan

> **Current status:** Phase 1 assets & catalog are complete and verified (`22.78 MB -> 0.97 MB` WebP, 16 products incl. Audio & Tablets, 0 console errors). **STOP before Phase 3** to complete the **Phase 2R Anti-AI-Slop Hero & Header Reset** and validate it visually.

## Phase 1 — Asset Pipeline & Catalog Expansion (Completed)

- [x] 1.1 Convert the 19 existing `public/*/screen.jpeg` PNG studio renders into optimized WebP assets under `public/images/products/` (95.7% reduction: `22.78 MB -> 0.97 MB`).
- [x] 1.2 Visually inspect studio renders and reject harsh alpha cutouts in favor of seamless photographic dark-ground masking.
- [x] 1.3 Wire verified product image slots into `src/data/media.ts` (`withBasePath()` safe).
- [x] 1.4 Add Audio (`Galaxy Buds`, `Q-Series Soundbar`, `Sound Tower`) and Tablet (`Galaxy Tab`) entries accurately to `src/data/categories.ts` and `src/data/products.ts` (16 total, `Price on request`).
- [x] 1.5 Add `src/data/stage.ts` defining hero stage slides.
- [x] 1.6 Verify catalog search, filtering (`All 16`, `Audio 3`, `Tablets 1`), detail dialog, and enquiry handoff.

## Phase 2R — Anti-AI-Slop Hero & Header Reset (Next Milestone)

- [x] 2R.1 Update `src/app/globals.css` tokens to matte obsidian (`#070709`), warm architectural stone (`#F5F4F1`), sharp rectilinear geometry (`0px–4px`), and surgical electric-blue (`#1B64F2`) / violet (`#6D28D9`) accent discipline. Remove glow-soup utilities.
- [x] 2R.2 Rewrite `src/data/stage.ts` copy to grounded, authentic retail showroom language (removing generic AI filler adjectives).
- [x] 2R.3 Replace the bubbly pill header with a **clean architectural top hairline bar** (`SiteHeader` / `FloatingPillHeader` v2): transparent over the hero, solid matte obsidian on scroll, adaptive stone/carbon over light rooms, crisp `1px` bottom rule.
- [x] 2R.4 Rebuild `StageHero.tsx` v2 as a **full-bleed unboxed photographic stage**: edge-to-edge studio render seamlessly masked into matte obsidian, bold tight-grotesk display typography cutting across the canvas, zero rounded card boxes, zero WebGL purple blobs, zero secondary floating cards, zero `"INTERACTIVE STAGE"` helper tooltips, and zero corner badges over the photo.
- [x] 2R.5 Replace the bubbly `StageDock` with an **architectural full-width bottom category index bar** (`01 Mobile` … `06 Home`) featuring a crisp `2px` animated `layoutId` accent line, keyboard arrow navigation, polite `aria-live` announcement, and smooth mobile touch swipe on the stage photo.
- [x] 2R.6 **Remove unused `AmbientField.tsx` purple blob shader** from the hero (keep code only if a real optical effect warrants it later).
- [x] 2R.7 **Phase 2R Validation Checkpoint:** Rebuild, verify **0 console errors / 0 overflow** across `1440px`, `1280px`, `768px`, and `390px`, inspect fresh screenshots explicitly against all 10 Noqode anti-AI-slop criteria, and **STOP for user review before Phase 3**.

## Phase 3 — Architectural Scroll-Driven Chapters (Blocked Until Phase 2R Approved)

- [x] 3.1 Build `src/components/engine/GsapRegistry.ts` (`ScrollTrigger`, `gsap.context()` cleanup, reduced-motion bypass).
- [x] 3.2 Build `HardwareSequence.tsx` — desktop pinned full-bleed `clip-path` wipe & scale choreography (`Smartphone → Foldable → Laptop → TV/Soundbar`) with sharp editorial captions; non-pinned vertical scroll-scrubbed plates on mobile/tablet and reduced motion.
- [x] 3.3 Build `HomeAtelierChapter.tsx` — hard full-bleed luminance cut from `#070709` matte obsidian to `#F5F4F1` warm architectural stone featuring `WindFree AC`, `Bespoke Refrigerators`, and home essentials with automatic header contrast flip.
- [x] 3.4 Build `ShowroomRunway.tsx` — desktop horizontal ScrollTrigger filmstrip (Audio, Tablets, Computing, Wearables) and native `scroll-snap` horizontal gallery on tablet/mobile and reduced motion.

## Phase 4 — Open Gallery Catalog & Editorial Reset

- [ ] 4.1 Redesign `CategoryShowcase`, `ProductShowcase`, and `ProductCard` from repetitive rounded bordered boxes into **open hairline gallery tiles / flush edge-to-edge thumbnails** while preserving all search, filtering, detail dialogs, and enquiry handoffs.
- [ ] 4.2 Refine `AboutSection`, `ContactSection`, and `SiteFooter` with bold architectural typography, sharp hairlines, and honest retail copy (zero invented metrics or filler slogans).

## Phase 5 — Final Verification & Production Audit

- [ ] 5.1 Run `npm run lint` and `npm run build` cleanly.
- [ ] 5.2 Audit real production build metrics (LCP, CLS, INP, image bytes, JS chunk weight) in browser DevTools/Lighthouse across desktop and simulated mobile.
- [ ] 5.3 Verify all 4 breakpoints (`1440px`, `1280px`, `768px`, `390px`), `prefers-reduced-motion: reduce`, `<noscript>`, keyboard flows, and touch swipe.
- [ ] 5.4 Run final 10-point Noqode anti-AI-slop visual review and update `public/images/README.md`.
