# Spec Delta

## Purpose

Determines delivery serviceability from an administrator-managed pincode allowlist/blocklist so customers only submit orders for approved delivery pincodes without GPS or map geofencing.

## ADDED Requirements

### Requirement: Pincode list management
The administrator SHALL be able to add, edit and remove six-digit Indian pincodes with a state of serviceable, blocked or manual confirmation, and notes. Invalid pincode formats MUST be rejected, and duplicate pincodes MUST update the existing rule rather than create duplicates.

#### Scenario: Adding and editing a pincode
- **WHEN** the administrator adds a valid six-digit pincode as serviceable and later changes it to blocked
- **THEN** the pincode rule is stored with the latest state and a change audit record is created

#### Scenario: Invalid pincode rejected
- **WHEN** the administrator submits a value that is not a six-digit Indian pincode
- **THEN** the save is rejected with a validation error and no rule is created

### Requirement: Pincode-only serviceability
Serviceability SHALL be determined solely from the configured pincode list. The system MUST NOT require, collect or evaluate device GPS coordinates, map polygons or radius geofences during lookup or checkout.

#### Scenario: Pincode check without coordinates
- **WHEN** a visitor checks a pincode from any device without granting location permission
- **THEN** the result is based only on the pincode list and no location permission or coordinates are requested

### Requirement: Public pincode lookup
The storefront SHALL accept a six-digit pincode and return serviceable, not serviceable or manual confirmation according to the configured rule. Unknown pincodes MUST NOT be assumed serviceable; malformed pincodes MUST be rejected with guidance.

#### Scenario: Serviceable pincode
- **WHEN** a visitor submits a pincode whose configured state is serviceable
- **THEN** the system reports that delivery is serviceable for that pincode

#### Scenario: Blocked or unknown pincode
- **WHEN** a visitor submits a blocked or unknown six-digit pincode
- **THEN** the system reports that online ordering cannot proceed for that pincode and offers showroom contact guidance

#### Scenario: Invalid pincode format
- **WHEN** a visitor submits a value that is not six digits
- **THEN** the system rejects it with a format message and does not perform a serviceability lookup

#### Scenario: Manual confirmation pincode
- **WHEN** a visitor submits a pincode whose configured state is manual confirmation
- **THEN** the system reports that showroom confirmation is required instead of claiming automatic serviceability

### Requirement: Checkout serviceability revalidation
Order creation SHALL revalidate the submitted pincode against the current server-side pincode rules. Only serviceable pincodes MAY create an order request; blocked, unknown or manual-confirmation pincodes MUST be refused with an explanatory message and no order.

#### Scenario: Client bypass rejected
- **WHEN** a checkout request submits a blocked or unknown pincode even if the browser previously showed it as serviceable
- **THEN** the server rejects order creation and stores no order

#### Scenario: Serviceable pincode accepted
- **WHEN** a checkout request submits a currently serviceable pincode
- **THEN** the server accepts serviceability for that order request
