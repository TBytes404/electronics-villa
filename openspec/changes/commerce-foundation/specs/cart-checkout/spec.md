# Spec Delta

## Purpose

Lets visitors assemble a cart of purchasable variants, capture customer and delivery details, and submit an unpaid order request whose prices, availability and pincode are validated server-side.

## ADDED Requirements

### Requirement: Guest cart operations
Visitors SHALL be able to add an available variant to a cart, change its quantity and remove it without creating an account. Cart contents MUST persist across page reloads in the same browser, and quantities MUST be positive whole numbers within the configured per-line limit.

#### Scenario: Adding and updating a cart item
- **WHEN** a visitor adds an available variant and later changes its quantity
- **THEN** the cart shows that variant with the updated quantity and recalculated line total

#### Scenario: Removing a cart item
- **WHEN** a visitor removes a variant from the cart
- **THEN** the line disappears and the subtotal is recalculated

#### Scenario: Cart survives reload
- **WHEN** a visitor reloads the page after adding an available variant
- **THEN** the cart still contains that variant and quantity

#### Scenario: Unavailable variant rejected
- **WHEN** a visitor attempts to add or increase a variant that is unpublished, inactive, unavailable or unpriced
- **THEN** the cart action is rejected with an explanatory message and the quantity is unchanged

### Requirement: Server-authoritative cart totals
Cart lines SHALL display product name, variant description, SKU, unit selling price, quantity and line total, and the cart SHALL display an order subtotal. The server MUST recalculate prices and availability from published catalogue data during cart review and checkout; browser-cached prices MUST NOT be trusted.

#### Scenario: Totals recalculated by server
- **WHEN** a visitor opens the cart with items whose variant prices are known
- **THEN** displayed line totals and subtotal match the server-calculated values

#### Scenario: Price changes before checkout
- **WHEN** a variant's selling price changes between adding to cart and checkout submission
- **THEN** the server rejects stale totals, returns the updated cart pricing, and the visitor must review the updated total before submitting again

### Requirement: Checkout contact and delivery capture
Checkout SHALL collect required customer name, ten-digit mobile number, delivery address including six-digit pincode, optional email and explicit consent to store the details for the order request. Invalid or missing required fields MUST be rejected with field-level errors and MUST NOT be transmitted as payment credentials.

#### Scenario: Valid contact and address submitted
- **WHEN** a visitor enters a valid name, ten-digit mobile, address, serviceable pincode and consent
- **THEN** the order request can proceed to server validation

#### Scenario: Missing or invalid details
- **WHEN** a visitor submits with an empty name, invalid mobile number, missing address or missing consent
- **THEN** checkout shows field-level errors and no order is created

### Requirement: Pending unpaid order creation
On valid checkout the server SHALL create an order request with a unique order reference and store immutable snapshots of each line's product, variant, SKU, unit price, quantity and line total, plus customer contact, delivery address, pincode and order total. The order MUST remain unpaid and pending showroom confirmation; no payment gateway may be called and no paid state may be set in this phase.

#### Scenario: Successful order request
- **WHEN** a visitor submits a valid cart, contact, address and serviceable pincode
- **THEN** the server creates a pending unpaid order with a unique reference and the confirmation shows that payment has not been collected

#### Scenario: Order snapshots remain historical
- **WHEN** the catalogue price or product name changes after an order is created
- **THEN** the stored order lines and total retain the values captured at order creation

#### Scenario: Checkout blocked for non-serviceable pincode
- **WHEN** checkout is submitted with a blocked, unknown or manual-confirmation pincode
- **THEN** no order is created and the visitor sees the pincode outcome with showroom guidance

#### Scenario: Server failure preserves cart
- **WHEN** order creation fails because of a server or validation error
- **THEN** the cart remains intact, no order is recorded for that failed attempt, and the visitor can correct details and retry

### Requirement: Order confirmation and cart clearing
After successful order creation the storefront SHALL show a confirmation with the order reference, summary and a clear statement that the order is unpaid and pending confirmation, and MUST clear the cart only after the server confirms success.

#### Scenario: Confirmation after success
- **WHEN** the server successfully creates the order request
- **THEN** the confirmation displays the order reference and unpaid pending-confirmation status, and the cart is empty

### Requirement: No payment claims in Phase 1
The storefront MUST NOT display online payment controls, gateway scripts, paid status or claims that money was collected. Visitors SHALL only be able to submit an unpaid order request for showroom confirmation.

#### Scenario: No payment options shown
- **WHEN** a visitor reaches cart and checkout in this phase
- **THEN** no payment gateway or payment-method selector is presented and the final action describes submitting an order request, not paying
