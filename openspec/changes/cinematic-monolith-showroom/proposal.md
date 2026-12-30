# Proposal

## Why

The initial Phase 1–2 hero implementation works technically (0 console errors, 95.7% smaller WebP assets, responsive across all 4 breakpoints), **but visually it fell straight into generic "AI slop" traps** documented in Noqode's critique ([design-ia-generique](https://www.noqode.fr/en/blog/design-ia-generique)):

1. **Indigo/violet glow soup on dark navy** — blurry ambient purple/blue orbs scream "AI-generated tech page" instead of a real electronics retailer.
2. **Cards & glass boxes everywhere** — the hero trapped the product inside a rounded square card, floated a second smaller rounded square card, added a rounded glass `"INTERACTIVE STAGE"` tooltip box, a pill header, and a pill dock (5 nested rounded boxes in one viewport).
3. **Gratuitous decoration** — dot/grid textures, glowing orbs, `01 / 06` floating badges, and instructional helper text that clutter the hardware instead of letting photography lead.
4. **Generic, interchangeable copy** — phrases like *"Sculpted glass, titanium presence, and pocket-scale precision"* could belong to any fictional brand and fail the **Logo Test**.
5. **Flat visual weight & repetitive card rhythm** — every lower section still repeats the same bordered rounded card wrapper.

This updated proposal pivots **`cinematic-monolith-showroom`** from "glowy glass cards on dark purple" to a **sharp, architectural, full-bleed electronics showroom** inspired by real flagship hardware houses (Bang & Olufsen, Leica, Sony flagship galleries, Samsung Bespoke Atelier) while keeping the **interactive stage mechanics** from the reference video (edge-to-edge typography interacting with full-bleed photography, instant category morphing, dynamic full-bleed mood shifts, and dramatic scroll-driven storytelling).

Planning update only — no application source files are modified until this revised direction is reviewed and approved.

## What Changes

- **Anti-AI-Slop Visual Reset ("Architectural Showroom"):**
  - Strip out blurry indigo/violet shader blobs, dot/grid overlays, nested rounded glass cards, and floating `"INTERACTIVE STAGE"` helper tooltips.
  - Switch to **full-bleed, unboxed hardware photography** with crisp architectural edges (`0px`–`4px` radii where appropriate, reserving pills strictly for compact interactive toggles).
  - Reserve Electronic Villa's **electric blue** and **purple** accents for **surgical moments** (active indicator ticks, razor-thin accent lines, or bold full-bleed single-hue editorial chapters) — never washed across dark backgrounds as ambient haze.
  - Alternate confidently between **true matte obsidian (`#070709`)** and **warm architectural stone/white (`#F5F4F1`)** so the site feels like a physical showroom with distinct rooms, not one endless dark template.
- **Re-architected Full-Bleed Hero (`StageHero`):**
  - The product image **owns the viewport edge-to-edge** (or fills an asymmetric architectural split/canvas) with **no rounded card frame trapping it**.
  - Oversized, tight-grotesk display typography (bold weight, crisp contrast — *not* thin hairline AI headings) cuts across the edge of the frame cleanly.
  - Minimal, honest showroom navigation at the top (clean full-width hairline bar or crisp unboxed anchors — no heavy bubbly glass pill if it competes with the photography) + a sharp bottom **category index strip** (`01 Mobile`, `02 TVs`, `03 Audio`, `04 Computing`, `05 Wearables`, `06 Home`) that instantly swaps the full-bleed photograph, monumental word, background hue, and direct link.
  - **Self-evident interaction** — zero tooltip boxes telling visitors to "swipe or click".
- **Authentic Brand Voice (Passes the Logo Test):**
  - Replace generic AI marketing adjectives with **direct, grounded, honest retail language** fitting a real Samsung showroom (Electronic Villa — clear product names, honest demo status, real category purpose, direct path to enquire).
  - Eliminate arbitrary fluff taglines repeated across every corner of the hero.
- **Scroll-Driven Storytelling (GSAP + ScrollTrigger):**
  - Pinned full-bleed visual chapters where **full-bleed photography, scale, crop, and sharp typography** evolve directly with scroll progress (desktop), paired with **intentional vertical scroll-scrubbed reveals & native snap galleries** on mobile.
  - Zero glowing-orb transitions; transitions happen through **hard architectural wipes, full-bleed color cuts, split-frame curtains, and scale shifts**.
- **Preserved Engineering Wins (Already Built in Phase 1):**
  - Keep the **95.7% optimized WebP pipeline** (`22.78 MB -> 0.97 MB` across 19 authentic studio renders in `public/images/products/`).
  - Keep the **expanded 16-product catalog** (including Audio: `Galaxy Buds`, `Q-Series Soundbar`, `Sound Tower`, and `Galaxy Tab`), search modal, category filtering, detail dialog, and `Contact / Enquire` mailto flow.
  - Keep `gsap` installed for Phase 3, `motion` for UI transitions, static export (`output: "export"`), `prefers-reduced-motion`, `<noscript>` safety, and zero React hydration errors.

## Capabilities

### Updated Capabilities

- `stage-hero`: Re-specified around full-bleed unboxed photography, bold architectural typography, surgical accent color, clean bottom index switcher, and zero nested cards/glass blobs/helper tooltips.
- `scroll-storytelling`: Updated to mandate full-bleed editorial cuts, sharp rectilinear framing, alternating matte-black & architectural-white chapters, and GSAP ScrollTrigger choreography without gratuitous glow effects.
- `pointer-interactions`: Restrained, physical micro-interactions (subtle image scale/pan, crisp magnetic primary button, hairline hover shifts) replacing gimmicky neon spotlights and cursor-chasing purple glows.
- `catalog-expansion`: Preserved 16-product catalog with Audio & Tablets; redesigned catalog presentation shifts away from repetitive bordered card grids toward open, unboxed gallery rows / flush architectural tiles.
- `visual-asset-pipeline`: Preserved optimized WebP pipeline and honest cutout gate; explicitly bans generic AI glow plates and prefers crisp full-bleed photographic framing.

## Impact

- **Planning Only:** This revision updates `openspec/changes/cinematic-monolith-showroom/{proposal,design,tasks}.md` and `specs/stage-hero/spec.md`. No source files are modified yet.
- **Rework Scope:** Phase 2 (`StageHero`, `StageDock`, `FloatingPillHeader`, `AmbientField`, `globals.css`) will be refined to strip all AI-slop tropes and validated again at a clean **Phase 2.8 v2 checkpoint** before starting Phase 3.
- **Out of Scope:** Backend APIs, payments, real pricing/inventory, fabricated Samsung specs/logos, and generic neon/glassmorphic templates.
