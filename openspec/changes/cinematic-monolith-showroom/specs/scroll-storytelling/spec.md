# Spec Delta

## Purpose

Defines GSAP ScrollTrigger-powered storytelling chapters — including a pinned metamorphosis theater, a dark-to-light atmospheric shift for Bespoke Home, and a horizontal ecosystem showroom rail — each with an intentional mobile/touch equivalent.

## ADDED Requirements

### Requirement: Pinned desktop metamorphosis chapter
On desktop viewports (`>= 1024px`) with motion enabled, a pinned scroll chapter powered by GSAP ScrollTrigger SHALL coordinate split typography, volumetric light sweeps, and cross-transforming hardware visuals (`Smartphone → Foldable → Laptop → Ecosystem`) tied directly to scroll progress.

#### Scenario: Scrubbing through the metamorphosis theater
- **WHEN** a desktop visitor scrolls through the metamorphosis chapter
- **THEN** typography, product layers, perspective depth, and ambient lighting evolve smoothly with scroll progress and unpin cleanly into the following chapter

### Requirement: Intentional mobile scroll storytelling
On tablet and mobile viewports (`< 1024px`), the metamorphosis and ecosystem experiences SHALL NOT trap scrolling with heavy desktop pins, and SHALL NOT degrade into plain static boxes; they SHALL provide scroll-linked vertical story beats and a native `scroll-snap` horizontal gallery with scroll progress feedback.

#### Scenario: Scrolling on touch devices
- **WHEN** a mobile visitor scrolls through the storytelling chapters
- **THEN** vertical momentum scrolling remains fluid while media and typography animate smoothly into view and the horizontal ecosystem rail snaps cleanly on swipe

### Requirement: Darkroom-to-daylight atmospheric transition
Entering the Bespoke Home & Appliances chapter SHALL smoothly transition the page atmosphere from obsidian navy (`#05080F`) to architectural alabaster (`#F3F5F9`) and adapt the floating pill header contrast to preserve WCAG AA legibility.

#### Scenario: Crossing into the light chapter
- **WHEN** the visitor scrolls into the Bespoke Home chapter
- **THEN** the background transitions smoothly to light neutral and the header switches to a light-chapter glass/ink treatment with readable contrast

### Requirement: Scroll engine hygiene and cleanup
All ScrollTrigger instances SHALL be registered safely on the client, scoped with `gsap.context()`, reverted on unmount, and bypassed gracefully under `prefers-reduced-motion: reduce`. Ancestors of pinned elements MUST use `overflow-x: clip` rather than `overflow: hidden`.

#### Scenario: Reduced-motion storytelling chapters
- **WHEN** `prefers-reduced-motion: reduce` is active
- **THEN** no ScrollTrigger pinning or scrubbing executes and every chapter displays its final readable composition in normal document flow
