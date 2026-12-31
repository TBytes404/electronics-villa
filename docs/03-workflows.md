# 03 — Business Workflows

## Product discovery to purchase
```mermaid
flowchart TD
 A[Browse/search] --> B[Open product]
 B --> C[Select variant and price]
 C --> D[Check pincode]
 D --> E{Serviceable?}
 E -->|No| F[Unavailable or enquiry]
 E -->|Manual check| G[Delivery enquiry]
 E -->|Yes| H[Cart]
 H --> I[Checkout]
 I --> J[Revalidate price stock offer pincode]
 J --> K[Create pending order/payment]
 K --> L[Provider checkout]
 L --> M[Verify server-side]
 M --> N{Verified status}
 N -->|Success| O[Confirm paid order]
 N -->|Pending| P[Reconcile; do not fulfil]
 N -->|Failure| Q[Show failure/retry]
```

## Payment state model
Suggested internal states: `created`, `pending`, `authorized` (if applicable), `captured`, `failed`, `cancelled`, `expired`, `partially_refunded`, `refunded`, `unknown_reconciliation_required`.

Rules: browser success URL is not proof; verify signed callbacks and/or provider status server-side; use idempotency; unknown status must not trigger fulfilment; reconcile long-pending transactions; never store sensitive card data.

## Refund lifecycle
`request submitted → pending review → eligibility checked → approved/rejected → provider refund initiated → pending provider status → succeeded/failed/reconciliation`

Do not initiate refund for an uncaptured payment. Prevent duplicate refunds and cumulative refunds above captured refundable amount.

## Monthly offer lifecycle
`draft → validated → scheduled → active → paused (optional) → expired/archived`.
At checkout re-evaluate date window, target, customer/order conditions, limits, stacking, price and stock. Browser-cached discounts are not authoritative.

## Bulk upload lifecycle
`template → upload → format validation → row validation → preview → admin confirmation → import job → row outcomes → audit/report`.
Require stable SKU; preview price/stock changes; define atomic vs partial import; never silently overwrite sensitive values.

## Enquiry and AI escalation
```mermaid
flowchart TD
 A[Visitor asks question] --> B[Retrieve approved catalogue/offers/policies]
 B --> C{Reliable answer?}
 C -->|Yes| D[Answer with qualification]
 C -->|No| E[Explain uncertainty]
 D --> F{Human follow-up requested?}
 E --> F
 F -->|Yes| G[Collect contact with consent]
 G --> H[Create lead and assign]
 F -->|No| I[End]
```
AI should be read-only in phase one. It may create a lead through a narrow validated backend action after consent, but cannot change prices, place orders, approve refunds or promise cashback.

## Cashback lifecycle
`not started → submitted → needs information / under review → submitted to programme → approved / rejected / paid (only when verified)`.
If no official API exists, staff review is manual.

## Warranty lifecycle
`eligible plan displayed → terms reviewed → explicit selection → order paid → provider activation/registration → certificate/reference stored → support/claim instructions`.
Do not mark active before provider activation is confirmed.
