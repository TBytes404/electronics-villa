# Spec Delta

## Purpose

Establishes one coherent, performant motion language across the storefront and guarantees that animation never blocks use, hides content, or overrides a visitor's reduced-motion preference.

## ADDED Requirements

### Requirement: Shared motion vocabulary
Animated elements SHALL draw from a small shared set of durations, easing curves, and spring settings: quick feedback for controls, short entrance and reveal timing, and at most one spring for the hero identity card. Motion MUST NOT delay navigation, filtering, or dialog dismissal; those responses MUST begin immediately while visual transitions finish.

#### Scenario: Navigating while motion is enabled
- **WHEN** the visitor activates any navigation or category link
- **THEN** the destination becomes active immediately and no animation waits for an entrance sequence to finish before navigating

#### Scenario: Filtering with motion enabled
- **WHEN** the visitor selects a catalog filter
- **THEN** the matching products replace the previous set immediately and any card transition is brief rather than a sequential wait

### Requirement: Viewport-triggered reveals
Non-hero sections SHALL reveal their content with viewport-triggered transform and opacity transitions, playing once per element and using a short stagger for grouped cards. Content MUST remain readable if animation scripts fail to run or viewport observation is unavailable.

#### Scenario: Scrolling a section into view
- **WHEN** a section enters the viewport for the first time with motion enabled
- **THEN** its content transitions from a slightly offset, transparent state to its final visible state and does not animate again on later passes

#### Scenario: Scripts unavailable
- **WHEN** animation scripts do not run
- **THEN** all headings, copy, product cards, promotional content, and contact details remain visible rather than stuck at zero opacity

### Requirement: Interaction feedback
Primary buttons, navigation links, filter controls, category cards, product cards, and icon buttons SHALL provide visible hover, pressed, and keyboard-focus feedback. Feedback MUST be immediate, MUST NOT cause layout shift, and MUST remain visible when motion is reduced.

#### Scenario: Keyboard focus feedback
- **WHEN** the visitor moves focus to any interactive control using the keyboard
- **THEN** a clearly visible focus indicator appears that is not hidden by overflow clipping or sticky layers

#### Scenario: Pressed feedback
- **WHEN** the visitor presses a button or card with pointer, touch, or keyboard
- **THEN** the control shows a brief pressed state without moving surrounding content

### Requirement: Reduced-motion experience
When the visitor prefers reduced motion, the storefront SHALL disable non-essential motion: hero entrance and parallax, scroll reveals, card hover translation, stagger, spring, layout-position animation, and dialog or drawer travel. Opacity, color, and focus-indicator changes MAY remain, and all content and controls MUST be immediately available in their final positions.

#### Scenario: Reduced motion across the page
- **WHEN** reduced motion is enabled and the visitor loads and scrolls through the entire page
- **THEN** no element slides, springs, parallaxes, staggers, or scales in response to scroll or hover, and every section and control is usable in its final position

#### Scenario: Reduced-motion overlays
- **WHEN** reduced motion is enabled and the visitor opens or closes the mobile drawer, search dialog, or product detail view
- **THEN** the overlay appears or disappears without travel or spring motion and focus behavior still works

### Requirement: Animation containment
Motion MUST NOT cause horizontal scrolling, cumulative layout shift, or hidden controls. The page MUST NOT force smooth scrolling, hijack wheel or touch scrolling, or run continuously moving decorative backgrounds.

#### Scenario: Scrolling and resizing with motion enabled
- **WHEN** the visitor scrolls the full page and resizes between 320px and 1440px widths
- **THEN** no animation produces horizontal overflow, content overlap, or a shift in the position of already-rendered sections

#### Scenario: User-controlled scrolling
- **WHEN** the visitor scrolls with a wheel, trackpad, or touch gesture
- **THEN** the page follows the input directly without scroll hijacking, forced smooth scrolling, or pinned scroll sequences
