# storefront-editorial Specification

## Purpose

Carries the storefront's editorial and retailer story through animated promotional banners, an honest About and Contact experience with usable enquiry references, and a complete footer whose links and placeholders always have real behavior.

## Requirements

### Requirement: Promotional showcase composition
The page SHALL include an asymmetric editorial showcase with three large promotional banners titled "Experience Galaxy AI", "Upgrade your home entertainment", and "Discover intelligent home appliances". Each banner MUST combine a large declared media slot or labeled placeholder, readable text, and a call to action, and MUST stack cleanly at narrow widths without horizontal overflow.

#### Scenario: Desktop promotional layout
- **WHEN** the visitor reaches the promotional showcase on a desktop viewport
- **THEN** three banners appear in an asymmetric arrangement with imagery or placeholders and text that does not overlap controls or overflow its panel

#### Scenario: Mobile promotional layout
- **WHEN** the visitor reaches the showcase on a 390px-wide viewport
- **THEN** the banners stack vertically at full available width with all text, media or placeholders, and calls to action visible

### Requirement: Promotional media slots
Each promotional banner SHALL use a declared 16:10 media slot that renders a supplied local image when configured or a polished, clearly labeled placeholder otherwise, with no broken-image UI and no layout shift. Any text shown in the banner MUST be rendered as page content rather than required to exist inside the image.

#### Scenario: Promotional slots without supplied imagery
- **WHEN** the promotional media slots have no supplied asset paths
- **THEN** all three banners render intentional labeled placeholders at their locked 16:10 proportions with readable overlaid or adjacent copy and no broken-image indicators

#### Scenario: Promotional slot with supplied image
- **WHEN** a promotional slot is configured with a valid local image path
- **THEN** the image fills the locked media frame while the banner title, copy, and call to action remain readable

### Requirement: Promotional scroll reveals
As promotional banners enter the viewport, their media and text SHALL reveal with subtle viewport-triggered or bounded scroll-linked motion and may use limited image parallax inside clipped frames. Reveals MUST NOT delay reading, hijack scrolling, or replay on every pass, and MUST be disabled under reduced motion.

#### Scenario: First promotional reveal
- **WHEN** a promotional banner scrolls into view for the first time with motion enabled
- **THEN** its media and text reveal subtly and settle without blocking scroll or changing layout height

#### Scenario: Revisiting a revealed banner
- **WHEN** the visitor scrolls away and returns to an already revealed banner
- **THEN** the banner remains visible and does not replay its full entrance sequence

### Requirement: Promotional calls to action
Each promotional banner SHALL provide a working call to action that moves the visitor to the relevant filtered products: Galaxy AI to Smartphones, home entertainment to TVs, and intelligent home appliances to Home Appliances.

#### Scenario: Following the Galaxy AI banner
- **WHEN** the visitor activates the Galaxy AI banner's call to action
- **THEN** the page moves to Products with the Smartphones filter active and only smartphone products shown

#### Scenario: Following the home appliances banner
- **WHEN** the visitor activates the intelligent home appliances banner's call to action
- **THEN** the page moves to Products with the Home Appliances filter active and only home appliance products shown

### Requirement: About Electronics Villa
The About section SHALL introduce Electronics Villa as a Samsung-focused electronics retailer using only demo-safe messaging, include a brand-focused value statement, and provide a working call to action to browse products or contact the store. It MUST NOT state unverified years in business, awards, store counts, or customer numbers as fact.

#### Scenario: Reading the About section
- **WHEN** the visitor navigates to About
- **THEN** the section identifies Electronics Villa, gives a short retailer introduction and brand-focused message, and offers a working call to action to Products or Contact

### Requirement: Contact placeholders
The Contact section SHALL present contact channels as clearly labeled demo placeholders and provide an enquiry area that reflects any product and variant selected from the detail view. Contact actions MUST either work with placeholder values, such as opening an email draft, or be presented as non-link placeholder labels rather than dead links.

#### Scenario: Viewing contact details without a product reference
- **WHEN** the visitor opens the Contact section directly from the navigation
- **THEN** the placeholder contact details are visible and labeled as demo content, with a working email-draft action or clearly labeled non-link placeholders

### Requirement: Enquiry reference management
When a visitor arrives at Contact from a product enquiry, the section SHALL display the most recently selected product and optional variant. Selecting a different product MUST replace the previous reference, and a visible remove action MUST clear the reference without reloading the page.

#### Scenario: Replacing a product enquiry reference
- **WHEN** a visitor arrives with a product enquiry reference and then selects a different product from the catalog
- **THEN** the Contact section reflects the most recently selected product and variant rather than a stale reference

#### Scenario: Removing an enquiry reference
- **WHEN** the visitor activates the remove-reference action in the Contact section
- **THEN** the enquiry reference is cleared and the section returns to its default demo-placeholder state

### Requirement: Footer content and actions
The footer SHALL include the Electronics Villa identity, primary navigation links, product category shortcuts, contact placeholders, social media entries, a demo notice, and copyright information with the current year. Primary and category links MUST move to their destinations, social entries without a configured profile URL MUST be labeled non-link placeholders, and no footer entry may be an empty or `#`-only link.

#### Scenario: Using a footer category shortcut
- **WHEN** the visitor selects the "Laptops" shortcut in the footer
- **THEN** the page moves to Products with the Laptops filter active and only laptop products shown

#### Scenario: Reviewing footer social and demo content
- **WHEN** no social profile URLs are configured
- **THEN** the footer shows clearly labeled social placeholders without anchors that navigate nowhere, a visible demo notice, and a copyright line identifying Electronics Villa and the current year with no empty or `#` links
