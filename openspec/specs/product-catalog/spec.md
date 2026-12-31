# product-catalog Specification

## Purpose

Presents Electronics Villa's fixed 12-product demo catalog through a six-card category showcase, a filterable animated product gallery, and placeholder-safe media slots that accept owner-supplied assets later.

## Requirements

### Requirement: Category showcase entries
The Brands section SHALL present exactly six image-led category cards labeled Smartphones, Televisions, Laptops, Air Conditioners, Refrigerators, and Wearables. Each card MUST use a declared product media slot or its labeled placeholder, a short descriptive cue, and a visible call to action, and all six MUST share one visual system.

#### Scenario: Viewing the category showcase
- **WHEN** the visitor reaches the Brands section
- **THEN** all six named category cards are visible, each with distinct media or placeholder content, a descriptive cue, and a call to action

#### Scenario: Viewing the showcase without supplied imagery
- **WHEN** the category media slots have no supplied asset paths
- **THEN** each of the six cards still renders a polished, clearly labeled placeholder at the intended aspect ratio without broken-image indicators

### Requirement: Category card interaction response
On pointer-capable devices, hovering a category card SHALL gently scale or shift its imagery, subtly change its surface or lighting, and emphasize its call to action without rotating the card, moving neighboring cards, or hiding labels. On touch devices, each card's call to action MUST remain visibly discoverable without hover.

#### Scenario: Hovering a category card
- **WHEN** a pointer hovers over a category card with motion enabled
- **THEN** the media shifts or scales slightly, the surface lighting responds, and the call to action becomes more prominent without layout movement

#### Scenario: Touch device category cards
- **WHEN** the showcase is viewed on a device with no hover capability
- **THEN** every card's call to action is visible without requiring hover

### Requirement: Category-to-catalog handoff
Activating a category card SHALL move the visitor to the Products section with the matching catalog filter applied. Smartphones maps to Smartphones, Televisions to TVs, Laptops to Laptops, Wearables to Wearables, and both Air Conditioners and Refrigerators map to Home Appliances.

#### Scenario: Selecting a television category
- **WHEN** the visitor activates the Televisions card
- **THEN** the page moves to Products, the TVs filter is active, and only television products are shown

#### Scenario: Selecting an appliance category
- **WHEN** the visitor activates the Air Conditioners or Refrigerators card
- **THEN** the page moves to Products, the Home Appliances filter is active, and only home appliance products are shown

### Requirement: Gallery heading and filter controls
The Products section SHALL display the heading "Explore Samsung Products", the supporting line "Discover technology designed around your life.", and filter controls labeled All, Smartphones, TVs, Laptops, Home Appliances, and Wearables. All MUST be selected initially, and the active filter MUST be exposed visually and programmatically.

#### Scenario: Initial gallery state
- **WHEN** the visitor first reaches the Products section
- **THEN** the heading, supporting line, and six filter controls are visible, All is active, and every demo product is shown

#### Scenario: Active filter semantics
- **WHEN** a filter becomes active
- **THEN** its visual treatment and programmed state both identify it as selected while the other controls are not

### Requirement: Filtering behavior
Selecting a filter SHALL update the product grid immediately without a page reload, show only products belonging to that filter, keep the visitor at the gallery, and expose the resulting count to assistive technology. Selecting All MUST restore the full catalog.

#### Scenario: Filtering to smartphones
- **WHEN** the visitor selects the Smartphones filter
- **THEN** only smartphone products remain in the grid, Smartphones becomes active, and the updated result count is announced

#### Scenario: Returning to all products
- **WHEN** the visitor selects All after viewing a category
- **THEN** all 12 demo products are shown again and All becomes active

#### Scenario: Filtering preserves context
- **WHEN** the visitor changes filters while scrolled to the gallery
- **THEN** the grid updates in place without reloading the page or jumping to the top of the document

### Requirement: Responsive product grid
The product grid SHALL show three columns on viewports at or above 1024px, two columns from 440px through 1023px, and one column below 440px. The grid, cards, and media placeholders MUST NOT cause horizontal page overflow at any supported width from 320px to 1440px.

#### Scenario: Desktop columns
- **WHEN** the gallery is viewed at 1280px width
- **THEN** product cards are arranged in three equal columns

#### Scenario: Tablet and mobile columns
- **WHEN** the gallery is viewed at 768px, 480px, and 390px widths
- **THEN** it renders two columns, two columns, and one column respectively without horizontal scrolling

### Requirement: Product card content
Each product card SHALL present a product media slot or labeled placeholder with descriptive alternative text, product name, category, an optional promotional label, a clearly demo "Price on request" placeholder, and a "View details" action. Cards MUST open the matching product detail view by pointer, touch, Enter, or Space without containing nested interactive controls.

#### Scenario: Inspecting a product card
- **WHEN** a product card is rendered
- **THEN** it shows media or placeholder, name, category, "Price on request", and View details, plus a promotional label only when the product data defines one

#### Scenario: Opening details from the keyboard
- **WHEN** a product card has keyboard focus and the visitor presses Enter or Space
- **THEN** the detail view opens for that specific product and focus moves into the detail view

### Requirement: Product card hover and focus treatment
On pointer hover or keyboard focus, a product card SHALL elevate slightly, gently scale its media, shift its lighting or surface treatment, and emphasize its detail action. The treatment MUST NOT rotate the card, move neighboring cards, or hide the product name or price placeholder.

#### Scenario: Hovering a product card
- **WHEN** a pointer hovers over a product card with motion enabled
- **THEN** the card and media respond subtly while the grid layout and neighboring cards remain stationary

### Requirement: Staggered gallery reveal and filter update
When the gallery first enters the viewport, product cards SHALL reveal with a short staggered sequence. Changing filters MUST update cards promptly without replaying the full scroll-entrance delay or waiting on the previous set's animation.

#### Scenario: First gallery reveal
- **WHEN** the visitor scrolls the gallery into view for the first time with motion enabled
- **THEN** product cards appear in a quick stagger from first to last rather than all at once

#### Scenario: Updating a filter
- **WHEN** the visitor switches between category filters after the initial reveal
- **THEN** the matching cards appear promptly without waiting for a new scroll-triggered sequence

### Requirement: Demo catalog integrity
The catalog SHALL contain exactly 12 local demo products mapped across the five filter categories with at least two products per category, and product content MUST be clearly labeled as demo. Product content MUST NOT show numeric prices, discounts, specifications, availability, or retailer claims that have not been supplied.

#### Scenario: Reviewing catalog content
- **WHEN** every demo product is opened or inspected
- **THEN** each shows a demo label and a "Price on request" placeholder instead of an invented price, discount, or specification claim

#### Scenario: Category coverage
- **WHEN** each of the five category filters is selected
- **THEN** at least two matching products are available, the total across all categories is 12, and every product media slot has descriptive alternative text

### Requirement: Product media placeholder contract
Every product and category media slot SHALL render a supplied local image when configured or a polished, clearly labeled placeholder in the same locked 4:3 frame otherwise, with no broken-image UI and no layout shift. Configuring a valid local path in the shared media module MUST replace the placeholder without component changes, and image URLs MUST work under the configured static-export base path.

#### Scenario: Placeholder to supplied image swap
- **WHEN** a product slot's configured path changes from empty to a valid local image
- **THEN** the image replaces the placeholder within the same aspect-ratio frame without changing card layout or other content

#### Scenario: Static export with a base path
- **WHEN** the site is built with a non-empty `NEXT_PUBLIC_BASE_PATH`
- **THEN** every configured product and category image URL resolves beneath that base path in the exported output
