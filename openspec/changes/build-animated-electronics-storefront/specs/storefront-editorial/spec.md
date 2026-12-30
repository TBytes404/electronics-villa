# Spec Delta

## Purpose

Carries the storefront's editorial and retailer story through promotional banners, About and Contact content, and a footer whose links and placeholder details remain honest and functional.

## ADDED Requirements

### Requirement: Promotional showcase composition
The page SHALL include an asymmetric editorial showcase with three large promotional banners: "Experience Galaxy AI", "Upgrade your home entertainment", and "Discover intelligent home appliances". Each banner MUST combine a large product or lifestyle image, readable text, and a call to action, and MUST stack cleanly on narrow viewports without horizontal overflow.

#### Scenario: Desktop promotional layout
- **WHEN** the visitor reaches the promotional showcase on a desktop viewport
- **THEN** three banners appear in an asymmetric arrangement with large imagery and text that does not overlap controls or overflow its panel

#### Scenario: Mobile promotional layout
- **WHEN** the visitor reaches the showcase on a 390px-wide viewport
- **THEN** the banners stack vertically at full available width with all text and calls to action visible

### Requirement: Promotional scroll reveals
As promotional banners enter the viewport, their imagery and text SHALL reveal with subtle scroll-linked or viewport-triggered motion. Reveals MUST NOT delay reading, hijack scrolling, or replay on every pass.

#### Scenario: First promotional reveal
- **WHEN** a promotional banner scrolls into view for the first time with motion enabled
- **THEN** its image and text reveal subtly and settle without blocking scroll or changing layout height

#### Scenario: Scrolling back over a revealed banner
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
The About section SHALL introduce Electronics Villa as a Samsung-focused electronics retailer using only demo-safe messaging, include the brand-focused value statement, and provide a call to action to browse products or contact the store. It MUST NOT state unverified years in business, awards, store counts, or customer numbers as fact.

#### Scenario: Reading the About section
- **WHEN** the visitor navigates to About
- **THEN** the section identifies Electronics Villa, gives a short retailer introduction and brand-focused message, and offers a working call to action to Products or Contact

### Requirement: Contact placeholders
The Contact section SHALL present contact channels as clearly labeled demo placeholders and provide an enquiry area that reflects any product and variant selected from a product detail view. Contact actions MUST either work with the placeholder values, such as opening an email draft, or be presented as non-link placeholder labels rather than dead links.

#### Scenario: Viewing contact details without a product reference
- **WHEN** the visitor opens the Contact section directly from the navigation
- **THEN** the placeholder contact details are visible and labeled as demo content, with a working email-draft action or clearly labeled non-link placeholders

#### Scenario: Replacing a product enquiry reference
- **WHEN** a visitor arrives with a product enquiry reference and then selects a different product from the catalog
- **THEN** the Contact section reflects the most recently selected product and variant rather than a stale reference

### Requirement: Footer content and actions
The footer SHALL include the Electronics Villa identity, primary navigation links, product category shortcuts, contact placeholders, social media entries, and copyright information. Primary and category links MUST move to their destinations, and social entries without a configured profile URL MUST be shown as labeled placeholders rather than dead links.

#### Scenario: Using a footer category shortcut
- **WHEN** the visitor selects the "Laptops" shortcut in the footer
- **THEN** the page moves to Products with the Laptops filter active and only laptop products shown

#### Scenario: Reviewing footer social entries
- **WHEN** no social profile URLs are configured
- **THEN** the footer shows clearly labeled social placeholders without anchor elements that navigate nowhere, and the copyright line identifies Electronics Villa and the current year

#### Scenario: Footer contact placeholders
- **WHEN** a visitor interacts with footer contact entries
- **THEN** each entry either performs a working placeholder action or is visibly marked as a demo placeholder, and no entry is an empty or `#` link
