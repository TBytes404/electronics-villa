# 06 — Integrations and Operations

## Pine Labs (selected payment provider)
Official portal: https://www.pinelabs.com/docs/online-payments/overview
Current docs describe hosted/custom checkout, cards/UPI/net banking/wallets/EMI, payment lifecycle, refunds, transaction enquiry, settlement and webhooks.

Decision: **Pine Labs only** (D-04). Paytm is not part of the current checkout scope. Confirm exact product and merchant account; obtain UAT credentials; confirm enabled methods and EMI programmes (D-05 remains open on EMI types/issuers); implement server-side payment creation; verify callback/webhook/status; implement idempotency/reconciliation; test success/failure/pending/refund in UAT before production.

References:
- https://www.pinelabs.com/docs/online-payments/accept-payments
- https://www.pinelabs.com/docs/online-payments/payment-lifecycle
- https://www.pinelabs.com/docs/online-payments/affordability-suite/accept-emi-payments
- https://www.pinelabs.com/docs/online-payments/checkout-options

## Paytm (not selected)
Paytm is out of scope for the current payment decision. The prototype in `../ElectronicsVilla` uses Razorpay, not Pine Labs, so its payment code is not reusable. Keep the provider abstraction so another provider could be added later without changing checkout rules.

## Provider architecture
Use a server-side boundary: `Checkout service → Payment provider interface → Pine Labs adapter`.
Interface should cover create payment, status lookup, callback/webhook verification, EMI discovery/validation where supported, refund initiation and refund status. Map provider-specific states into internal states. Do not store card credentials or treat browser redirects as payment proof.

## Reference prototype — `../ElectronicsVilla`
Reviewed as a functional/design reference; see `07-open-questions-and-decisions.md` for the full gap table. Key integration implications:
- Replace its Razorpay checkout flow with the Pine Labs adapter; keep its shopper drawer/checkout UX pattern.
- It has a pincode allowlist plus optional GPS radius; D-03 requires pincode list only, so disable GPS radius and manage the allowlist. It is not true geofencing.
- Its admin report shows daily visits, unique browser count and product views keyed by anonymous browser ID for one selected day. Our daily traffic and daily per-customer viewed-products requirements need a proper dashboard, date range, customer identity/consent rules and retention policy.
- The prototype's Excel support uses ExcelJS with full-workbook download/re-import and fixed columns/IDs; Phase 1 instead uses CSV with preview, row-level validation/errors and safer SKU-based updates (see Bulk import below).
- Cashback is only a per-product amount plus offer text/expiry; outcome still needs Pine Labs cashback API integration/verification (D-06) and approved programme terms.
- Product data, specs and images are illustrative seed data with no Samsung live feed. Showing Samsung product details on-site without redirecting requires an approved admin-managed source/sync and image rights.
- Warranty is an enquiry checkbox only; D-07 selects Samsung, but plan terms, opt-in, accepted-terms storage and activation confirmation still need definition.
- AI is a minimal read-only catalogue chat (OpenAI or local fallback) with no retrieval governance, transcript retention or lead handoff; keep D-10 minimal and add consent/handoff.
- Google Business Profile link/map exists, but customer Google sign-in is not implemented; add Google login/auth separately from GBP.
- No automatic customer-details popup exists; add configurable trigger/frequency.
- Its Node/SQLite server is self-hosted; AWS Lightsail is a candidate for D-12, pending runtime/database/backup/secrets confirmation.

## Samsung cashback
D-06 selects Pine Labs cashback API. Confirm exact programme/terms, eligible models/channels/dates, API/partner access, required invoice/serial/customer details, claim owner, payer, duplicate rules, disputes and retention. Until confirmed, build claim intake/manual review only. Submission is not a guarantee of payout.

## Warranty add-ons
D-07 selects Samsung as warranty provider. Confirm whether this is official Samsung warranty display or a paid extended-warranty add-on, eligible products, price/duration, coverage/exclusions, activation, certificate, claims, cancellation/refund terms and commercial responsibility. Do not sell before terms and activation process are approved.

## Analytics
Candidate: GA4 and Google Tag Manager, subject to access/privacy review. Suggested events: `view_item_list`, `view_item`, `select_item`, `search`, `check_serviceability`, `add_to_cart`, `remove_from_cart`, `begin_checkout`, `purchase` (only after verified payment), `generate_lead`, and refund where suitable. Avoid duplicate purchase events and sensitive data.

Daily traffic and daily product-view reporting must distinguish verified customers from anonymous sessions, define retention/consent, and avoid building visitor fingerprinting.

## Google Business Profile/campaigns
Verify ownership; confirm name/address/phone/map pin/hours/category; ensure website business details match; assign review/post responsibilities; create campaign landing pages and tracking; report impressions/clicks/calls/directions/leads/sales where measurable. Never promise ranking or buy reviews.

## AI enquiry assistant
Phase one should be read-only against approved catalogue, current offers, delivery rules and FAQs. Use explicit uncertainty/human escalation, lead creation only after consent, rate limits, transcript retention controls and no payment/refund/order mutation tools.

## Bulk import (Phase 1 CSV)
Implemented at `/admin/imports` with a UTF-8 RFC 4180 CSV template and current-catalogue export using columns: `sku, product_slug, product_name, category, variant_name, colour, capacity, model_number, mrp, selling_price, stock_status, stock_quantity, image_reference, status`. Prices are entered in rupees and stored as paise; blank selling price means "Price on request". Uploads are limited to `.csv` files up to 1 MB and 5000 rows. The server validates headers, fields, allowed categories/statuses, duplicate SKUs, SKU ownership and consistent product fields per slug before showing a create/update/no-change preview keyed by SKU. No catalogue write happens until explicit confirmation, which applies all changes in one SQLite transaction, leaves omitted SKUs untouched, is idempotent on re-import and cannot duplicate products/variants. Every attempt (previewed, rejected or applied) records filename, SHA-256 file hash, row counts, summary and timestamps in `import_jobs`; preview tokens expire after 30 minutes. Stock quantity is authoritative when edited in the admin UI/CSV; stock status and quantity are not auto-derived from each other.

## Hosting/deployment
D-12 is open with **AWS Lightsail** as a candidate. Confirm domain/DNS, hosting, backend runtime, database, image storage, email/SMS/WhatsApp provider, secrets management, environment separation, backups, monitoring and staff access. GitLab Pages can host static frontend files but not the trusted backend required for payments, persistent orders and admin operations. The `../ElectronicsVilla` prototype uses a Node server with SQLite and persistent storage; that is a reference option, not a final hosting/database decision.

## Phase 1 operations — Node server and SQLite

The storefront and admin portal now run as a long-lived Node.js server (Next.js `next build` / `next start`), not a static export. Host on a persistent-disk Node host (for example AWS Lightsail, per D-12) and do not deploy to serverless platforms with ephemeral storage.

### Environment

- `DATA_DIR` — directory holding `electronics-villa.sqlite`; defaults to `./data` relative to the project root. Ensure the service user can read/write this directory.
- `ADMIN_PASSWORD_HASH` — scrypt hash produced by `npm run admin:hash -- "password"`. Required in production; the admin portal fails closed with a configuration error when missing.
- `ADMIN_PASSWORD` — development-only fallback, ignored when `NODE_ENV=production`.
- `SESSION_LIFETIME_HOURS` — admin session lifetime, default 12, maximum 72.
- `NEXT_PUBLIC_BASE_PATH` — optional base path, preserved from the static configuration.

Keep `.env.local` (and any environment secret) untracked; `.env.example` documents the placeholders.

### Migrations and startup

```bash
npm install
npm run db:migrate   # idempotent; creates schema and seeds 17 showroom products
npm run build
npm start
```

Migrations also run automatically on first database access if the server starts against a fresh `DATA_DIR`. The seed migration creates published products with unpriced, out-of-stock variants ("Price on request"); staff price and publish variants in `/admin` before customers can order. Optionally run `npm run db:seed:demo` to idempotently add demo prices/stock to untouched seeded variants, demo pincode rules and three sample unpaid order requests; it preserves existing admin edits and does not duplicate records on re-run.

### Backup and restore

The SQLite database uses WAL mode with foreign keys enabled.

- Online/consistent backup: `sqlite3 "$DATA_DIR/electronics-villa.sqlite" ".backup '$DATA_DIR/backup.sqlite'"` and copy the backup file offline. If copying the live files directly, include `electronics-villa.sqlite`, `-wal` and `-shm` together while writes are paused.
- Restore: stop the server, replace `$DATA_DIR/electronics-villa.sqlite` with the backup and remove stale `-wal`/`-shm` files, start the server and run `npm run db:migrate`.
- Backups contain customer contact and delivery details from unpaid order requests; restrict access and set a retention schedule before production orders are accepted.
- Rollback to the pre-commerce static site is possible because Phase 1 changes no payment credentials; no orders should be treated as paid until Phase 2 adds Pine Labs.
