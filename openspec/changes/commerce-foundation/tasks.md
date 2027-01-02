# Tasks

## 1. Server runtime and data layer

- [x] 1.1 Add dependencies for SQLite access, CSV handling, schema input validation and testing; verify `npm install` and `npm run lint` complete successfully.
- [x] 1.2 Convert `next.config.ts` from static export to a Node server build while keeping basePath/image settings; verify `npm run build` and `npm start` serve the existing home page.
- [x] 1.3 Add environment configuration for `DATA_DIR` and admin credential placeholders with `.env.example`; verify missing values fail safely and `.env*` secrets remain untracked.
- [x] 1.4 Implement the SQLite connection singleton with WAL/foreign keys and the ordered migration runner covering products, variants, pincodes, orders, order_items, admin_sessions, audit_log, import_jobs and import_previews; verify `npm run db:migrate` creates the schema on a fresh temp file and is idempotent on re-run.
- [x] 1.5 Implement repository modules for products/variants, pincodes, orders, admin sessions, audit log and import jobs with integer-paise price handling; verify unit tests cover CRUD, uniqueness constraints and published-only queries.
- [x] 1.6 Add the idempotent seed migration from `src/data/products.ts` creating published products with unpriced/unavailable variant rows; verify running it twice creates no duplicates and tests confirm all 17 source products are seeded with "Price on request" variants.
- [x] 1.7 Document Node deployment requirements, `DATA_DIR` persistence, migrations, environment variables and SQLite backup/restore in `docs/06-integrations-and-operations.md` and `README.md`; verify the documented setup commands run as written.

## 2. Admin authentication and audit trail

- [x] 2.1 Add admin password hash generation helper and constant-time credential verification supporting `ADMIN_PASSWORD_HASH` with a dev-only `ADMIN_PASSWORD` fallback; verify tests cover valid, invalid and missing configuration.
- [x] 2.2 Implement DB-backed sessions with random tokens stored hashed, HttpOnly/SameSite cookies, bounded expiry, revocation and server-side session guard utilities; verify tests cover session creation, expiry, sign-out and rejected token reuse.
- [x] 2.3 Implement sign-in throttling keyed by source with temporary lockout; verify tests confirm repeated failures are throttled and valid sign-in works after the window.
- [x] 2.4 Build `/admin` sign-in page, protected admin layout, sign-out action and generic error states; verify unauthenticated `/admin` requests redirect to sign-in and valid credentials reach the admin area.
- [x] 2.5 Implement shared audit-log helper and audit-history page/API, wiring sign-in successes/failures and future admin mutation hooks; verify tests confirm audit entries store actor/action/entity/outcome without secrets and history renders newest first.

## 3. Catalogue management and storefront integration

- [x] 3.1 Implement admin catalogue APIs and validation for product create/edit/publish/unpublish/archive with unique slug and required fields; verify integration tests cover valid saves, duplicate slugs and unpublishing removal from public queries.
- [x] 3.2 Implement admin variant APIs with unique SKU, non-negative price validation, nullable selling price, availability and active status; verify tests cover variant creation, duplicate SKU rejection, invalid price rejection and atomic failure on invalid product+variant payload.
- [x] 3.3 Build admin catalogue list, product edit and variant management UI using existing visual tokens; verify an admin can create, price, publish and unpublish a product through the UI.
- [x] 3.4 Switch public catalogue, category filters and search to server-provided published products and active variants; verify filtered/search results contain only published items and matches the server result count.
- [x] 3.5 Update product cards and the product detail dialog to show selected variant price/availability, "Price on request" for unpriced variants and disabled cart actions for unavailable/unpriced variants while preserving enquiry and accessible dialog behaviour; verify priced and unpriced/unavailable scenarios in the UI.
- [x] 3.6 Add catalogue API/domain tests for published-only reads, variant price presentation logic and admin save error responses; verify tests pass and admin price change appears on a fresh storefront load without rebuild.

## 4. CSV catalogue import

- [x] 4.1 Implement `.csv` template download and current-catalogue export with documented headers using a built-in RFC 4180 CSV parser/serializer; verify tests generate both files with expected columns and current rows.
- [x] 4.2 Implement upload validation for extension/MIME/size limit, required headers, required fields, allowed categories/statuses, numeric prices, duplicate SKUs, SKU ownership and consistent product fields per slug; verify tests reject malformed files/rows without changing catalogue data.
- [x] 4.3 Implement preview generation keyed by SKU (create/update/no-change with price/availability/status diffs) and persisted preview token with expiry; verify tests show previews produce no writes and unchanged/re-imported rows are no-ops.
- [x] 4.4 Implement atomic confirmed import applying valid creates/updates by SKU while leaving omitted catalogue items intact, and record import job outcomes; verify tests confirm single transaction application, idempotent re-import and rollback on failure.
- [x] 4.5 Build admin import UI for template/export download, upload, row-error display, preview confirmation and import history; verify the UI flow creates/updates products and lists recent imports with counts and outcome.

## 5. Pincode serviceability

- [x] 5.1 Implement pincode rule APIs with six-digit format validation, serviceable/blocked/manual states, duplicate upsert and audit logging; verify tests cover add/edit/remove, invalid format rejection and duplicate handling.
- [x] 5.2 Implement public pincode lookup API and storefront lookup UI using only configured pincode rules with no GPS/coordinate calls; verify response scenarios for serviceable, blocked, unknown, manual and malformed pincodes.
- [x] 5.3 Build admin pincode management UI; verify staff can add, change and remove rules and the public lookup reflects the changes.

## 6. Guest cart and checkout

- [x] 6.1 Implement guest cart client state persisted to `localStorage` with add/update/remove, quantity limits and cart drawer/dialog UI using existing dialog patterns; verify cart survives reload and rejects unavailable/unpriced variants.
- [x] 6.2 Implement server cart-pricing endpoint that recalculates lines/subtotal from current published variants and compares expected prices; verify tests detect price drift, return updated pricing and do not trust client prices.
- [x] 6.3 Build checkout form for name, ten-digit mobile, address, six-digit pincode, optional email/note and explicit consent with field-level validation; verify invalid/missing inputs are rejected client- and server-side.
- [x] 6.4 Implement server order creation transaction revalidating pincode, variants, prices and totals, generating a unique reference and storing immutable snapshots; verify tests cover successful order, blocked/unknown/manual pincode rejection, server failure leaving cart intact and no gateway calls or paid status.
- [x] 6.5 Build checkout confirmation UI showing reference, summary and unpaid/pending-confirmation status, clearing the cart only after server success, and confirm no payment controls or gateway scripts exist; verify UI flow and confirmation copy in tests/manual check.

## 7. Order management admin

- [x] 7.1 Implement protected admin order list API/page with newest-first summary fields, status filter and search by reference/mobile; verify tests confirm only summary fields are returned and unauthenticated access is denied.
- [x] 7.2 Implement protected order detail page/API showing snapshot lines, totals, contact, address, pincode, consent and note; verify details retain historical prices after catalogue price changes.
- [x] 7.3 Implement follow-up status transitions (new/contacted/confirmed/cancelled/expired) with validation, audit logging and unpaid payment status preserved; verify tests cover valid updates, unknown status rejection and audit entries without full customer data.

## 8. Integration verification

- [x] 8.1 Run `npm run lint`, `npm run build` and the full automated test suite; verify all pass with zero errors.
- [x] 8.2 Exercise the end-to-end Phase 1 flow on a migrated temp database: admin sign-in, price/publish variant, import CSV, add pincode, guest add-to-cart, checkout, admin view/update order; verify storefront shows updated data and order snapshots remain unchanged after later price edits.
- [x] 8.3 Verify unauthenticated access to every admin page/API and confirm no order, customer, audit, draft-catalogue or pincode-rule data leaks; verify production `next start` serves the storefront with DB-backed catalogue.
- [x] 8.4 Add optional idempotent demo seed (`npm run db:seed:demo`) pricing/stocking untouched seeded variants, adding demo pincode rules and sample unpaid orders; verify re-running preserves admin edits and creates no duplicates.

## Workflow follow-up

- Archive the change after review and verification are complete.
- Validate archived specs with `openspec validate --specs --strict`.
