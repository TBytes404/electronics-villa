# Spec Delta

## Purpose

Defines fine-pointer interactive craft (magnetic controls, depth parallax, specular lighting, and optional stage cursor cues) alongside touch-safe equivalents with zero hover-only dependencies.

## ADDED Requirements

### Requirement: Fine-pointer depth and magnetic interactions
On fine-pointer devices (`(hover: hover) and (pointer: fine)`) with motion enabled, interactive primary controls SHALL exhibit subtle bounded magnetic pull and hero/showroom frames SHALL exhibit subtle pointer-responsive depth and specular lighting.

#### Scenario: Hovering interactive hero and CTAs
- **WHEN** a desktop visitor moves the cursor across the hero or primary CTA buttons
- **THEN** lighting highlights, depth layers, and button positions respond smoothly without shifting document layout or intercepting clicks

### Requirement: Touch-first parity and zero hover-only UI
On coarse-pointer devices, pointer-tracking effects SHALL be disabled and replaced by tactile active/pressed feedback and swipe interactions. Essential labels, navigation, and product actions MUST remain visible without hovering.

#### Scenario: Interacting on a phone or tablet
- **WHEN** a visitor uses a touch device
- **THEN** all labels and actions are visible at rest, buttons provide crisp tap feedback, and no pointer-only spotlight or custom cursor renders

### Requirement: Reduced-motion pointer guard
When `prefers-reduced-motion: reduce` is enabled, magnetic pulls, pointer depth parallax, spotlight overlays, and optional stage cursor indicators SHALL be disabled.

#### Scenario: Pointer movement under reduced motion
- **WHEN** reduced motion is enabled on desktop
- **THEN** moving the cursor causes zero transform, magnetic, or lighting animations
