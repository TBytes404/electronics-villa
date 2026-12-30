# Spec Delta

## Purpose

Extends the Electronics Villa catalog to incorporate the repository's existing Audio and Tablet studio renders accurately while preserving all search, filtering, detail dialog, and enquiry workflows.

## ADDED Requirements

### Requirement: Audio and Tablet catalog coverage
The catalog SHALL include verified entries for Audio (`Galaxy Buds`, `Soundbar`, `Sound Tower`) and Tablets (`Galaxy Tab`) mapped to their authentic existing renders in `public/`, using `PRICE_LABEL = "Price on request"` and honest demonstration copy without fabricated technical specifications.

#### Scenario: Filtering to Audio or Tablets
- **WHEN** the visitor selects the Audio or Tablets category filter
- **THEN** only matching products render in the gallery and the `aria-live` count updates accurately

### Requirement: Preservation of existing storefront workflows
All existing catalog products, search matching, category filters, product detail dialogs (with optional demo variants and focus restoration), and pre-filled mailto enquiry handoffs SHALL continue functioning identically after the visual redesign.

#### Scenario: Searching and enquiring on an expanded product
- **WHEN** a visitor searches for an Audio or Tablet product, opens its detail dialog, and clicks `Contact / Enquire`
- **THEN** the dialog opens cleanly, returns focus on dismissal, and hands off the selected product slug to the Contact enquiry form
