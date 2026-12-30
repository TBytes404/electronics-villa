# Spec Delta

## Purpose

Defines the flagship full-bleed, unboxed interactive hero stage with bold architectural typography, seamless edge-to-edge product photography, a clean bottom category index bar, and zero generic AI design tropes.

## ADDED Requirements

### Requirement: Full-bleed unboxed photographic hero
The hero section SHALL occupy `100svh` on a matte obsidian canvas (`#070709`) with the active studio product render presented full-bleed and seamlessly integrated into the frame — with NO rounded card container boxing the hero image, NO secondary floating thumbnail cards, NO blurry purple/indigo background blobs, NO dot/grid decorative textures, and NO floating helper tooltips explaining how to interact.

#### Scenario: Desktop architectural hero
- **WHEN** the storefront loads on desktop (`1440px`) or laptop (`1280px`) viewports
- **THEN** full-bleed hardware photography, bold display typography, one concise grounded retail sentence, a sharp primary CTA, and the bottom category index bar render above the fold with zero horizontal overflow

#### Scenario: Mobile full-bleed hero
- **WHEN** the storefront loads on a 390px mobile viewport
- **THEN** the hardware photograph bleeds edge-to-edge across the viewport width, bold display typography sits cleanly over the bottom horizon fade, and the horizontal index bar remains thumb-accessible with zero clipping or overflow

### Requirement: Surgical accent color discipline
Electric blue (`#1B64F2`) and violet (`#6D28D9`) accents SHALL be applied surgically (active hairline progress bars, focus outlines, or intentional single-hue feature highlights) rather than diffused as ambient background gradients across the hero.

#### Scenario: Checking ambient background restraint
- **WHEN** the hero renders in any category state
- **THEN** the canvas remains crisp matte obsidian without blurred indigo/violet blobs behind the typography

### Requirement: Full-width category index switcher
The hero SHALL provide a clean bottom hairline index bar (`01 Mobile` … `06 Home`) with a `2px` animated active line (`layoutId`). Selecting a category, pressing `ArrowLeft`/`ArrowRight`, or swiping horizontally on the hero stage SHALL trigger a crisp `clip-path` curtain transition on the photograph and wordmark while updating the CTA and polite `aria-live` announcement.

#### Scenario: Switching hero categories
- **WHEN** a visitor clicks a category index item, uses arrow keys, or swipes the stage
- **THEN** the full-bleed image, display title, copy line, and CTA update together smoothly (or instantly under `prefers-reduced-motion: reduce`)

### Requirement: Authentic grounded retail copy
Hero headlines, captions, and CTAs SHALL use plain, direct electronics-showroom language specific to the product category and MUST NOT use generic SaaS filler phrases or invented performance claims.

#### Scenario: Inspecting hero copy
- **WHEN** any of the 6 hero categories is displayed
- **THEN** its caption describes the actual product category plainly and clearly states the path to explore or enquire
