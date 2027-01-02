# Spec Delta

## Purpose

Gives the administrator an authenticated order list and detail view of unpaid order requests with immutable line snapshots, customer contact and delivery context so showroom staff can follow up and confirm orders.

## ADDED Requirements

### Requirement: Order list
The admin portal SHALL list order requests newest first with order reference, creation time, customer name, mobile number, pincode, item count, order total and unpaid pending-confirmation status. The list MUST support filtering by status and searching by order reference or customer mobile number, and MUST only be available to an authenticated administrator.

#### Scenario: Viewing recent orders
- **WHEN** the authenticated administrator opens the orders screen
- **THEN** recent order requests are listed newest first with reference, date, customer, total and unpaid status

#### Scenario: Searching orders
- **WHEN** the administrator searches for an order reference or customer mobile number
- **THEN** the list shows matching orders only

#### Scenario: Unauthenticated order access
- **WHEN** a visitor without a valid admin session requests the order list or order data
- **THEN** the request is denied without exposing any customer contact or order details

### Requirement: Order detail
The administrator SHALL be able to open an order detail view showing order reference, creation time, status, all order line snapshots (product name, variant, SKU, unit price, quantity and line total), order subtotal/total, customer name, mobile number, optional email, delivery address, pincode, consent timestamp and any customer note. Order line snapshots MUST display the values captured at creation even if the catalogue later changes.

#### Scenario: Viewing order details after a price change
- **WHEN** the administrator opens an order created before a variant price changed
- **THEN** the order detail shows the unit price and total captured when the order was created

#### Scenario: Order with missing optional fields
- **WHEN** the administrator opens an order without an email or customer note
- **THEN** the detail view renders the stored fields without errors and indicates optional fields as not provided

### Requirement: Order follow-up status
The administrator SHALL be able to move an unpaid order request through staff follow-up statuses such as new, contacted, confirmed, cancelled or expired, and the change MUST be recorded without changing payment status to paid. Transitions MUST be persisted and reflected in the order list.

#### Scenario: Marking an order contacted
- **WHEN** the administrator changes a new order request to contacted
- **THEN** the order status updates in the detail view and list, and the payment status remains unpaid

#### Scenario: Invalid status update rejected
- **WHEN** a client submits an unknown order status
- **THEN** the server rejects the update and the stored status remains unchanged

### Requirement: Order data protection and audit
Order details and status updates SHALL be protected by the admin session and recorded in the admin audit trail with action, order reference and timestamp, without logging full customer contact details in audit entries.

#### Scenario: Status change audited
- **WHEN** the administrator changes an order's follow-up status
- **THEN** an audit record is stored with the actor, order reference, new status and timestamp without exposing unnecessary customer details

#### Scenario: List response excludes full address
- **WHEN** the order list API returns results
- **THEN** it includes only summary fields and does not return full delivery addresses or sensitive customer data beyond what the list requires
