# storefront-navigation Specification

## Purpose

Provides persistent, animated wayfinding across the single-page storefront: anchored desktop navigation, scroll-reactive header styling, current-section feedback, an accessible mobile drawer, and instant product search.

## Requirements

### Requirement: Primary navigation destinations
The header SHALL present the Electronics Villa identity and links labeled Home, Brands, Products, About, and Contact. Activating a link MUST move the viewport to the matching in-page section, update the URL fragment, and leave the section heading unobscured by the fixed or sticky header.

#### Scenario: Desktop anchor navigation
- **WHEN** a visitor activates the "Products" link in the desktop header
- **THEN** the viewport moves to the Products section, the URL fragment identifies `#products`, and the section heading is fully visible below the header

#### Scenario: Mobile anchor navigation
- **WHEN** a visitor selects "About" from the mobile navigation
- **THEN** the mobile navigation closes and the viewport moves to the About section with `#about` reflected in the URL

### Requirement: Header appearance on scroll
The header SHALL appear transparent or near-transparent over the top of the hero and transition to a defined dark glass surface with a subtle boundary once the page is scrolled away from the top. The transition MUST NOT change the header height or shift page content, and returning to the top MUST restore the initial appearance.

#### Scenario: Scrolled header background
- **WHEN** the visitor scrolls down past the top of the page
- **THEN** the header background transitions to its dark surface and remains fixed in place without resizing page content

#### Scenario: Returning to the top
- **WHEN** the visitor scrolls back to the top of the page
- **THEN** the header returns to its initial transparent or near-transparent appearance without layout shift

### Requirement: Active navigation indicator
The header SHALL visually indicate which of the five primary sections is currently dominating the reading area, and the active link MUST expose its current state programmatically. The indicator MUST move to the newly active item without delaying or blocking navigation, and no primary item may be active while a non-primary section such as Promotions is in view.

#### Scenario: Hero is active
- **WHEN** the Home section occupies the primary reading area of the viewport
- **THEN** Home is marked active visually and programmatically

#### Scenario: Indicator moves with scroll
- **WHEN** the visitor scrolls from Home into Products
- **THEN** the active marker moves from Home to Products and the current-state attribute is removed from Home and applied to Products

#### Scenario: No primary section is active
- **WHEN** a non-navigation section is the primary section in view
- **THEN** no primary navigation item is marked active

### Requirement: Mobile navigation drawer
Below the desktop breakpoint, the header SHALL replace the primary link row with a menu control that opens a mobile navigation drawer containing all primary links and the search entry. The drawer MUST keep keyboard focus within its content while open, close on Escape, outside interaction, or link selection, and return focus to the menu control after dismissal.

#### Scenario: Opening the mobile drawer
- **WHEN** a visitor activates the menu control on a narrow viewport
- **THEN** the drawer opens with the primary links and search entry visible and focus moved into the drawer

#### Scenario: Dismissing with Escape
- **WHEN** the mobile drawer is open and the visitor presses Escape
- **THEN** the drawer closes and focus returns to the menu control

#### Scenario: Selecting a link from the drawer
- **WHEN** the visitor selects a primary link inside the open drawer
- **THEN** the drawer closes and the page moves to the selected section

#### Scenario: Outside interaction on mobile
- **WHEN** the drawer is open and the visitor activates content outside the drawer
- **THEN** the drawer closes without activating the obscured page content

### Requirement: Product search matching
The header SHALL provide a search control that opens a search dialog for the demo catalog. Typing MUST filter products by name, category, or keyword without a page reload, announce the result count, and show a clearable empty state when nothing matches. The search dialog MUST be identified as searching demo data.

#### Scenario: Searching for a product
- **WHEN** a visitor opens search and types a query that matches a product name, category, or keyword
- **THEN** the dialog lists the matching products and announces the result count

#### Scenario: No matching products
- **WHEN** the visitor's search query matches no product
- **THEN** the dialog shows a clear no-results message and offers a working way to clear the query

### Requirement: Search result handoff and dismissal
The search dialog MUST close on Escape or outside interaction and restore focus to the header search control. Selecting a search result MUST close search and open the product detail view for that exact product, with no two dialogs stacked at any point.

#### Scenario: Opening a search result
- **WHEN** the visitor selects a product from the search results
- **THEN** the search dialog closes and the product detail view opens for the selected product without two dialogs being open together

#### Scenario: Dismissing search
- **WHEN** the search dialog is open and the visitor presses Escape or interacts outside it
- **THEN** the dialog closes and focus returns to the header search control
