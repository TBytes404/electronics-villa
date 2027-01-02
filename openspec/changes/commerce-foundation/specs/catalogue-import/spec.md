# Spec Delta

## Purpose

Lets staff load and update the product catalogue safely from an Excel workbook through a documented template, row-level validation, create/update preview, explicit confirmation and import history.

## ADDED Requirements

### Requirement: Excel template and catalogue export
The admin portal SHALL provide a downloadable `.xlsx` template with documented column headings and an export of the current catalogue in the same format. Columns SHALL identify SKU, product slug, product name, category, variant name, colour, capacity, model number, MRP, selling price, stock status, stock quantity, image reference and status.

#### Scenario: Downloading template and export
- **WHEN** the administrator selects download template or download current catalogue
- **THEN** a valid `.xlsx` workbook downloads with the expected column headings and current catalogue rows respectively

### Requirement: Upload validation
The system SHALL accept only valid `.xlsx` files up to the configured size limit and validate headers, required fields, numeric prices, allowed categories and statuses, duplicate SKUs within the file, and consistent product details across rows sharing a product slug. An invalid file or row MUST NOT change catalogue data.

#### Scenario: Invalid workbook structure rejected
- **WHEN** the administrator uploads a file with missing or renamed columns or a non-`.xlsx` file
- **THEN** the upload is rejected without modifying any product or variant data

#### Scenario: Row errors reported
- **WHEN** the uploaded workbook contains rows with duplicate SKU, invalid price or unknown category
- **THEN** the preview reports each failing row and field, and no import is applied

### Requirement: Create and update preview
For a valid workbook the system SHALL show a preview of rows to be created, updated or left unchanged, keyed by SKU, including visible changes to product names, prices, availability and status. No data MAY be written before explicit administrator confirmation.

#### Scenario: Preview before save
- **WHEN** the administrator uploads a valid workbook
- **THEN** the preview lists proposed create/update changes with row counts and catalogue data remains unchanged until confirmation

### Requirement: Confirmed import application
On explicit confirmation, the system SHALL apply the workbook's valid changes atomically so that either all confirmed changes are saved or none are. Updates MUST match existing variants by SKU without creating duplicates, and existing catalogue items omitted from the workbook MUST remain unchanged.

#### Scenario: Confirming creates and updates
- **WHEN** the administrator confirms a valid import containing a new SKU and an existing SKU with a new selling price
- **THEN** the new variant is created, the existing variant is updated, and all other catalogue items remain intact

#### Scenario: Re-importing the same workbook
- **WHEN** the administrator imports the same valid workbook twice
- **THEN** no duplicate products or variants are created and unchanged values remain unchanged

### Requirement: Import history and audit
The system SHALL record each import attempt with uploader, original filename, file hash, timestamp, row counts and outcome, and the administrator SHALL be able to view recent import history.

#### Scenario: Viewing import history
- **WHEN** the administrator opens catalogue import history
- **THEN** recent attempted and applied imports are listed with filename, time, row counts and outcome
