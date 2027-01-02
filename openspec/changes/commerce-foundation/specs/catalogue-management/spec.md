# Spec Delta

## Purpose

Lets staff manage the Samsung-only product catalogue and its variant-level SKUs, prices and availability so the storefront displays only approved published products and accurate variant pricing.

## ADDED Requirements

### Requirement: Product management
The administrator SHALL be able to create, edit, publish, unpublish and archive products with a unique slug, name, category, descriptions, media reference and status. Archived or unpublished products MUST NOT appear in public catalogue queries or search.

#### Scenario: Creating a draft product
- **WHEN** the administrator creates a product with required fields
- **THEN** the product is saved and can be published or edited later

#### Scenario: Unpublishing a product
- **WHEN** a published product is unpublished or archived
- **THEN** it disappears from the public storefront catalogue, search and product detail view

#### Scenario: Duplicate slug rejected
- **WHEN** the administrator tries to save a product slug that already belongs to another product
- **THEN** the save is rejected with a field-level error and no duplicate product is created

### Requirement: Variant and SKU management
Each product SHALL support one or more variants with a unique SKU, variant name, attributes such as colour, storage, capacity or model, MRP, selling price, availability and active status. Prices MUST be stored as non-negative numbers and SKUs MUST be unique across the catalogue.

#### Scenario: Adding variants to a product
- **WHEN** the administrator adds two variants with different SKUs, colours and selling prices
- **THEN** both variants are saved under the product and each can be shown and ordered separately

#### Scenario: Duplicate SKU rejected
- **WHEN** the administrator tries to save a variant whose SKU is already used by another variant
- **THEN** the save is rejected with a field-level error and no conflicting variant is stored

#### Scenario: Invalid price rejected
- **WHEN** the administrator enters a negative or non-numeric price
- **THEN** the save is rejected and the previous saved value remains unchanged

### Requirement: Variant price and availability presentation
The storefront SHALL display the selected variant's own selling price and availability. A variant without a positive selling price MUST show "Price on request" and MUST NOT be purchasable; an unavailable or inactive variant MUST NOT be added to cart or ordered.

#### Scenario: Priced variant selected
- **WHEN** a visitor opens a published product and selects a variant with a selling price and available stock status
- **THEN** the displayed price updates to that variant's selling price and the variant can be added to the cart

#### Scenario: Unpriced or unavailable variant
- **WHEN** a variant has no selling price or is marked unavailable
- **THEN** the storefront shows "Price on request" or unavailable status as applicable and does not allow that variant to be added to the cart

### Requirement: Published catalogue queries
Public catalogue, category filters and search SHALL read the server-managed published catalogue and expose only published products with their published variants. Changes saved by the administrator MUST become visible on the public storefront without a code deployment.

#### Scenario: Admin price update appears on storefront
- **WHEN** the administrator changes a published variant's selling price and saves
- **THEN** a subsequent storefront load shows the updated price for that variant

#### Scenario: Filtering and search use published data
- **WHEN** a visitor filters by category or searches for a product term
- **THEN** results contain only published matching products and expose the published result count

### Requirement: Admin catalogue validation and feedback
Catalogue saves SHALL validate required fields and relationships on the server. Invalid submissions MUST return actionable field errors and MUST NOT partially save a product or variant.

#### Scenario: Missing required product field
- **WHEN** the administrator submits a product without a name or category
- **THEN** the save is rejected with an error identifying the missing field and no product is created
