# 06 — Integrations and Operations

## Pine Labs
Official portal: https://www.pinelabs.com/docs/online-payments/overview
Current docs describe hosted/custom checkout, cards/UPI/net banking/wallets/EMI, payment lifecycle, refunds, transaction enquiry, settlement and webhooks.

Confirm exact product and merchant account; obtain UAT credentials; confirm enabled methods and EMI programmes; implement server-side payment creation; verify callback/status; implement idempotency/reconciliation; test success/failure/pending/refund in UAT before production.

References:
- https://www.pinelabs.com/docs/online-payments/accept-payments
- https://www.pinelabs.com/docs/online-payments/payment-lifecycle
- https://www.pinelabs.com/docs/online-payments/affordability-suite/accept-emi-payments
- https://www.pinelabs.com/docs/online-payments/checkout-options

## Paytm
References:
- https://business.paytm.com/payment-gateway
- https://business.paytm.com/docs/
- https://business.paytm.com/support/what-are-the-payment-solutions-offered-by-paytm-for-developers
- https://business.paytm.com/instant-refunds

Confirm active merchant account, enabled payment modes, EMI capability, and whether Paytm is a second selectable provider, fallback or alternative. Refunds must be associated with the original provider transaction.

## Provider architecture
Use a server-side boundary: `Checkout service → Payment provider interface → Pine Labs adapter / Paytm adapter`.
Interface should cover create payment, status lookup, callback verification, EMI discovery/validation where supported, refund initiation and refund status. Map provider-specific states into internal states; do not assume identical capabilities.

## Samsung cashback
Confirm exact programme/terms, eligible models/channels/dates, API or partner portal access, required invoice/serial/customer details, claim owner, payer, duplicate rules, disputes and retention. Until confirmed, build claim intake/manual review only. Submission is not a guarantee of payout.

## Warranty add-ons
Confirm provider, eligible products, price/duration, coverage/exclusions, activation, certificate, claims, cancellation/refund terms and commercial responsibility. Do not sell before terms and activation process are approved.

## Analytics
Candidate: GA4 and Google Tag Manager, subject to access/privacy review. Suggested events: `view_item_list`, `view_item`, `select_item`, `search`, `check_serviceability`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `purchase` (only after verified payment), `generate_lead`, and refund where suitable. Avoid duplicate purchase events and sensitive data.

## Google Business Profile/campaigns
Verify ownership; confirm name/address/phone/map pin/hours/category; ensure website business details match; assign review/post responsibilities; create campaign landing pages and tracking; report impressions/clicks/calls/directions/leads/sales where measurable. Never promise ranking or buy reviews.

## AI enquiry assistant
Phase one should be read-only against approved catalogue, current offers, delivery rules and FAQs. Use explicit uncertainty/human escalation, lead creation only after consent, rate limits, transcript retention controls and no payment/refund/order mutation tools.

## Bulk import
Proposed columns (finalise with client): `sku, product_name, brand, category, variant_name, colour, capacity, model_number, mrp, selling_price, stock_status, stock_quantity, image_url, status`. Decide whether stock quantity is authoritative or only availability is shown. Never silently overwrite price/stock.

## Hosting/deployment
Confirm domain/DNS, hosting, backend runtime, database, image storage, email/SMS/WhatsApp provider, secrets management, environment separation, backups, monitoring and staff access. GitLab Pages can host static frontend files but not the trusted backend required for payments, persistent orders and admin operations.
