# Spec Delta

## Purpose

Defines optimization of existing studio renders, quality verification of transparent product cutouts, guidelines for complementary generated atmospheric assets, and realistic production performance measurement.

## ADDED Requirements

### Requirement: Optimized WebP media pipeline
Existing `public/*/screen.jpeg` PNG payloads SHALL be converted into optimized WebP files under `public/images/products/` while preserving originals on disk, and wired through `src/data/media.ts` using `withBasePath()` for static-export compatibility.

#### Scenario: Static export media resolution
- **WHEN** the storefront is built with `output: "export"` and an optional `NEXT_PUBLIC_BASE_PATH`
- **THEN** all enabled product images load cleanly as WebP assets with locked aspect ratios and zero broken images or layout shift

### Requirement: Visual quality gate for transparent cutouts
Candidate transparent product cutouts SHALL be visually inspected against both `#05080F` dark and `#F3F5F9` light surfaces before adoption. Any cutout showing visible haloing, jagged edges, or missing metallic/glass reflections MUST NOT be shipped; its original studio render SHALL be used with refined vignette/surface masking instead.

#### Scenario: Cutout fails visual inspection
- **WHEN** an automated cutout exhibits visible edge artifacts against dark or light surfaces
- **THEN** it is rejected and replaced by a masked authentic dark-studio render

### Requirement: Accurate representation with complementary generated visuals
Generated visual assets SHALL be restricted to atmospheric backdrops, abstract glass refraction textures, and rim-light plates. Generated visuals MUST NOT depict fabricated Samsung hardware details, logos, camera arrays, or specifications.

#### Scenario: Pairing atmospheric visuals with hardware
- **WHEN** a generated atmospheric plate is used in a hero or story chapter
- **THEN** it sits behind an authentic product render without altering or misrepresenting the hardware itself

### Requirement: Production-measured performance verification
Performance targets (LCP, CLS, INP, scroll smoothness, and total transferred asset weight) SHALL be verified against a real `npm run build` production export audited in browser DevTools/Lighthouse across desktop and simulated mobile viewports.

#### Scenario: Production audit
- **WHEN** a phase or final build is validated
- **THEN** actual measured bundle sizes, image transfer weight, and Core Web Vitals are recorded rather than relying on theoretical estimates
