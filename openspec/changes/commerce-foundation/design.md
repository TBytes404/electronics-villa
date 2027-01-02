# Design

## Context

The current app is a Next.js 16 App Router frontend exported statically (`next.config.ts` sets `output: "export"`), with 17 products hardcoded in `src/data/products.ts`, variant labels without SKUs or prices, and enquiries that only build WhatsApp/email drafts (`src/lib/enquiry.ts`). There is no database, no server runtime, no authentication, and no test setup. The cinematic storefront, motion system and accessible dialogs must keep working.

The agreed direction (`docs/01`–`08`, decision log in `docs/07`) is Pine Labs only for later payments, pincode-list-only serviceability, a single admin, and an admin-managed catalogue as source of truth. Phase 1 deliberately stops before payments. Hosting (D-12) is still open with AWS Lightsail as a candidate; this design assumes a Node.js host with a persistent local disk, which any Lightsail-style option provides.

Design mockups (`../ElectronicsVilla`) show useful admin/drawer/bulk-import interaction patterns but its Razorpay payment code and GPS radius are out of scope.

## Goals / Non-Goals

**Goals:**
- Run a trusted server inside the existing Next.js app for admin, catalogue, pincode and order APIs.
- Keep the public storefront reading published catalogue data on the server so admin changes appear without redeploying.
- Preserve the existing visual identity, motion and enquiry flow while adding variant pricing, cart and checkout.
- Make money, snapshots and validation server-authoritative and testable.

**Non-Goals:**
- Payments, refunds, webhooks, offers, coupons, warranty, cashback, customer accounts, analytics, popups or AI.
- Image uploads or a CMS media pipeline; Phase 1 products reference existing media keys/design placeholders plus optional URL strings.
- Multi-admin roles, multi-store, multi-currency or true geofencing.
- Migrating to PostgreSQL or a managed cloud database.

## Decisions

### 1. Node server deployment with SQLite

Convert `next.config.ts` from `output: "export"` to a server build (keeping the optional `NEXT_PUBLIC_BASE_PATH` support and image config). Persist data in SQLite via `better-sqlite3`, opened from a single connection module with WAL mode, foreign keys enabled and a `DATA_DIR` environment variable (defaults to `./data`, never committed). Schema changes are applied by a small ordered migration runner on startup or via `npm run db:migrate`.

Rationale: single store, low write volume, transactional integrity and simple file-copy backups fit Phase 1 and a Lightsail-class host. Alternatives considered: PostgreSQL (operational overhead not justified yet), file-based JSON (no transactions/concurrent safety), static export with external BaaS (violates admin-is-source-of-truth and adds vendor lock-in). The data-access layer stays behind repository modules so a later Postgres move is contained.

### 2. Core data model

- `products`: id, slug (unique), name, category, short_description, description, media_key/image reference, badge, keywords, status (`draft` | `published` | `archived`), timestamps.
- `variants`: id, product_id, sku (unique), name, colour, capacity, model_number, mrp_paise, selling_price_paise (nullable/0 = Price on request), stock_status, stock_quantity, active, position, timestamps.
- `pincodes`: pincode (six digits, unique), state (`serviceable` | `blocked` | `manual`), note, timestamps.
- `orders`: id, reference (unique), status (`new` | `contacted` | `confirmed` | `cancelled` | `expired`), payment_status always `unpaid` in this phase, customer name/mobile/email, address, pincode, note, consent_at, subtotal_paise, total_paise, created_at.
- `order_items`: order_id, product_id/variant_id references plus immutable snapshots (product name, variant name, sku, unit_price_paise, quantity, line_total_paise).
- `admin_sessions`: token hash, created_at, expires_at, revoked_at.
- `audit_log`: id, at, action, entity_type, entity_ref, outcome, metadata JSON (no secrets or full customer details).
- `import_jobs`: id, filename, file_hash, status (`previewed` | `applied` | `rejected`), row counts, summary JSON, created_at, applied_at.
- `import_previews`: token, file_hash, payload JSON (validated rows), expires_at, consumed_at, so confirmation reuses the reviewed payload and cannot apply an unreviewed file.

All prices are stored as integer paise to avoid floating-point errors. Variant prices must be nullable so "Price on request" remains representable. Seed/migration script imports the 17 existing products and their variant labels as published products with unpriced (`selling_price_paise = null`), unavailable variants so the storefront remains familiar and only becomes purchasable after staff set prices.

### 3. Admin authentication

Single admin credential configured via `ADMIN_PASSWORD_HASH` (preferred, scrypt hash produced by a CLI helper) with `ADMIN_PASSWORD` accepted only as a development fallback. Missing configuration disables admin routes with a configuration error. Sign-in verifies the password in constant time, creates a random 256-bit session token stored hashed in `admin_sessions`, and sets an `HttpOnly`, `Secure` (outside localhost), `SameSite=Lax` cookie with a bounded lifetime (default 12 hours). Every admin page/API checks the session server-side; middleware alone is not treated as the authorization boundary. Failed attempts are throttled in the DB keyed by source IP with a temporary lockout window. Sign-out deletes/revokes the session. Audit writes go through one helper called by admin mutations.

Rationale: no user table needed for one admin, DB-backed sessions are revocable and survive restart, and hashing the token limits damage from DB disclosure. Alternative considered: third-party auth provider (unnecessary external dependency for D-11 single admin) or signed stateless JWT (harder to revoke).

### 4. Admin UI and API organisation

Admin lives under `/admin` with a sign-in page and protected layout: catalogue list/edit, catalogue import, pincodes, orders and audit history. Server route handlers under `src/app/api/admin/*` implement mutations; storefront uses public read endpoints or server components. Forms use server validation and return field-level errors. The admin visual style reuses the project's existing tokens/typography but is optimised for dense tables rather than cinematic motion.

### 5. Catalogue read path and variants

Public storefront pages fetch published products with active published variants from the database at request time (dynamic rendering or short-lived revalidation; admin writes invalidate/revalidate). `src/data/products.ts` remains only as seed data and type/reference material, not runtime truth. Client-side category filter and search operate on the server-provided published list so behaviour matches today. Variant selection drives displayed price: positive selling price + active + in-stock/available shows price and add-to-cart; otherwise "Price on request" or unavailable and no cart action. Product detail dialog keeps its accessible focus management and WhatsApp/email enquiry handoff alongside cart controls.

### 6. CSV import

Use a small RFC 4180-compatible CSV parser/serializer (UTF-8, quoted fields, escaped quotes and embedded newlines) instead of ExcelJS to generate a `.csv` template/export and parse uploads server-side. Validation covers `.csv` extension, MIME type and a 1 MB/5000-row cap, exact required headers, row-level required fields, non-negative rupee prices converted to integer paise, allowed category/status/stock status, duplicate SKUs within the file, SKU ownership by product slug, and consistent product fields across rows sharing a slug. Unknown columns are rejected consistently against the template. Valid uploads produce a persisted preview (create/update/no-change diff keyed by SKU, including product name/price/availability/status changes) and an import token with a 30-minute expiry; confirmation re-checks token validity/expiry and applies all changes in one SQLite transaction. Existing items absent from the file are untouched. Each upload is recorded in `import_jobs` (previewed, rejected or applied); rejected previews are still logged with error counts.

Rationale: better than the reference prototype's full-workbook replace with fixed IDs/columns because it previews, reports row errors and preserves omitted items, without an Excel dependency.

### 7. Pincode serviceability

Admin manages six-digit pincode rules. Public lookup endpoint returns `serviceable` / `not_serviceable` / `manual_confirmation` with store contact guidance; malformed input is rejected before lookup. No geolocation API, coordinates or radius logic is included. Checkout calls the same server function inside order creation so a stale or spoofed client result cannot bypass it.

### 8. Cart and checkout

Cart is client state persisted to `localStorage` (variant id, quantity and last-seen unit price), with UI in the existing dialog/drawer system. Adding validates against server-provided variant state. At cart review and checkout, the server recalculates prices from current published variants; if a stored price differs, the response returns updated pricing and the visitor must review before submitting. Checkout collects name, ten-digit Indian mobile, address, six-digit pincode, optional email/note and explicit consent. Submission sends the current cart; server revalidates variants, prices and pincode, then creates the order and snapshots in one transaction with a random reference such as `EV-YYYYMMDD-XXXXXX`. Failure leaves cart intact. No payment controls are rendered in Phase 1. The confirmation state clearly says unpaid/pending showroom confirmation and clears the cart only after success.

### 9. Orders and audit

Admin order list returns summary fields only; order detail returns snapshots and contact/address. Status updates are validated against allowed values and written with an audit entry via the shared helper. Order mutations never set payment to paid. Search by reference or mobile and filter by status; customer data is never logged in audit metadata.

### 10. Testing and verification

Add a lightweight test setup (Vitest) to run unit/integration tests for DB migrations/repositories, auth/session/rate-limit logic, CSV validation/preview/apply idempotency, pincode validation, cart pricing revalidation and order creation/snapshots, plus route-handler access checks. Use a temporary SQLite file per test. Storefront UI checks are done via `npm run lint` and `npm run build` plus manual scenarios in the specs; no new browser test framework is required for Phase 1.

## Risks / Trade-offs

- [Static-hosting expectations break] → Document Node deployment requirement; keep `next build` output runnable with `next start`; make DATA_DIR explicit and back up the SQLite file.
- [SQLite connection growth under Next dev/serverless] → Use a singleton connection and a single long-lived Node server; do not deploy to serverless platforms with ephemeral disks. Revisit DB if traffic or multiple instances appear.
- [Admin lockout if env password misconfigured] → Provide a CLI helper to generate the hash and document environment setup; fail closed with a clear configuration message.
- [Existing storefront tests/specs assume 17 static products] → Replace demo count requirement in `product-catalog`; verify filtered/search rendering against published DB data and keep seed migration idempotent.
- [CSV imports overwrite good data via type/format mistakes] → Reject invalid rows/file before any write, show explicit preview and apply atomically; preserve omitted SKUs.
- [Price drift between cart and checkout] → Store expected unit price in cart, recalculate server-side and require re-review on mismatch.
- [Cart stored only in one browser] → Acceptable for guest Phase 1; document behaviour. Customer accounts are a later phase.
- [Sensitive customer data exposure] → Protect all admin APIs/pages with session checks, limit list payload fields, avoid logging personal data in audit/import records, and document backup handling.
- [Open D-12 hosting choice] → Design works on any persistent Node host; SQLite file path/backups documented so Lightsail or equivalent can be configured later.

## Migration Plan

1. Stop publishing static export; configure environment (`DATA_DIR`, admin credential) and run database migrations on deploy.
2. Run idempotent seed migration from `src/data/products.ts` creating published products with unpriced/unavailable default variants (one per existing variant label where present, otherwise one base variant). For demonstrations, run the optional idempotent `npm run db:seed:demo` script to price and stock untouched variants, add demo pincode rules and create sample unpaid order requests without overwriting admin edits.
3. Deploy Node server; verify storefront still renders products with "Price on request" and enquiry handoff, then admin can sign in and price variants to enable cart ordering.
4. Rollback: keep the previous static deployment available; no orders are taken until staff prices variants and Phase 2 payments exist.

## Open Questions

- Final production host and backup schedule (D-12) — candidate AWS Lightsail assumed; does not alter Phase 1 tasks.
- Whether staff want a configurable session lifetime shorter than 12 hours — default is safe and configurable via environment.
