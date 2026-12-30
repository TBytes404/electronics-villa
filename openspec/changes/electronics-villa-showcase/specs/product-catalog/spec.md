# Spec Delta

## Purpose

Presents Electronics Villa's supplied catalog data as a browsable, filterable, motion-polished product gallery whose cards open a single product detail view.

## ADDED Requirements

### Requirement: Catalog source coverage
The Products section SHALL render every entry from `src/lib/product-links.json` with its provided name, local image, INR-formatted price, and description, and SHALL display an MRP alongside the price whenever an entry defines one. Catalog data MUST NOT be invented, edited, or replaced by generated content.

#### Scenario: Viewing the default catalog
- **WHEN** the Products section loads with the default filter
- **THEN** all 19 catalog entries are present with their name, local image, formatted INR price, and description

#### Scenario: Entry with MRP
- **WHEN** the visitor views the catalog entry that defines an MRP
- **THEN** both its price and MRP are shown with INR formatting, with the MRP clearly labeled

### Requirement: Category filtering
The Products section SHALL provide an "All" control selected by default plus category controls covering every catalog entry exactly once. Activating a filter MUST immediately show only its mapped products, and the active filter MUST be exposed both visually and programmatically.

#### Scenario: Filtering the catalog
- **WHEN** the visitor selects a category filter
- **THEN** only products mapped to that category remain visible and that control indicates the active selection

#### Scenario: Restoring all products
- **WHEN** the visitor selects "All"
- **THEN** all 19 products are visible again and the "All" control is active

#### Scenario: Result count update
- **WHEN** any filter is selected
- **THEN** a visible result count updates immediately and is announced to assistive technology

### Requirement: Responsive product grid and media
Product cards SHALL show the matching local product image in a fixed aspect-ratio container with descriptive alternative text derived from the product name and responsive sizing that avoids layout shift. The grid MUST reflow across narrow mobile, tablet, and desktop widths without horizontal overflow.

#### Scenario: Grid at multiple widths
- **WHEN** the catalog is viewed at narrow mobile, tablet, and desktop widths
- **THEN** cards reflow into one, two, and three columns respectively without overflowing the viewport

### Requirement: Product card activation
Each product card SHALL contain a single full-card interactive control with a visible "View details" affordance and no nested interactive elements, and MUST open the matching product detail view by pointer, touch, Enter, or Space.

#### Scenario: Opening detail from a card
- **WHEN** the visitor activates a product card with pointer or keyboard
- **THEN** the detail view opens for that exact product

### Requirement: Catalog motion and feedback
Cards SHALL provide immediate, subtle hover and press feedback and a short once-only staggered entrance when first revealed; filter changes MUST update the product set immediately with only a brief card transition. Under reduced motion, card travel, stagger, and scale MUST be disabled.

#### Scenario: Hovering and pressing a card
- **WHEN** the visitor hovers or presses a product card with motion enabled
- **THEN** the card and image respond subtly without moving surrounding layout

#### Scenario: Filtering with motion enabled
- **WHEN** the visitor selects a different filter
- **THEN** the matching products become active in place immediately and any animation is brief rather than blocking
