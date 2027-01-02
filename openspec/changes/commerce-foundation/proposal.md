# Proposal

## Why

Electronics Villa is currently a static, demo-only Samsung showroom: product data lives in source files, prices are shown as "Price on request", variants are labels without prices, and enquiries open WhatsApp/email drafts instead of reaching a store system. Phase 1 of the agreed delivery plan establishes the trusted backend and admin foundation needed for transactional commerce — staff-managed catalogue and variants with real prices, CSV import, pincode-only serviceability, cart/checkout data capture, and staff order visibility — without adding live payments yet.

## What Changes

- Convert the Next.js app from static export to a Node server deployment with persistent storage so admin, catalogue, pincode and order APIs can run server-side.
- Add single-admin authentication and protected admin routes (`/admin`) with server-side sessions, rate-limited sign-in and audit records for privileged actions.
- Replace the hardcoded demo catalogue and "Price on request" model with a database-backed, admin-managed catalogue: products, variants (colour/storage/capacity/model), SKU, MRP, selling price, availability and publish status. Only published products appear on the storefront; unpriced products remain "Price on request" and cannot be ordered.
- Add CSV (`.csv`) catalogue import with template download, row-level validation, create/update preview, explicit confirmation and import history.
- Add pincode allowlist/blocklist configuration (D-03: pincode list only, no GPS/map geofencing), public serviceability check and checkout revalidation. Unknown pincodes are never assumed serviceable.
- Add guest cart and checkout data capture: variant-aware line items, server-recalculated totals, contact/address/pincode capture and server-created pending orders, clearly labelled as unpaid order requests pending showroom confirmation.
- Add staff order list and detail view with immutable line/price snapshots, customer contact, address and pincode.
- Update storefront product cards/detail dialog to display live published products, variant pricing/availability, and cart actions while preserving the current cinematic visual design, motion, accessibility and reduced-motion behaviour.
- **BREAKING**: Static export/GitLab Pages deployment can no longer serve the full commerce and admin experience; Phase 1 requires a Node host with persistent storage (AWS Lightsail is the current candidate, D-12).

Out of scope for this change: Pine Labs payments/refunds, offers/coupons, warranty add-ons, cashback, customer accounts/Google sign-in, popups, AI agent, analytics dashboards, Samsung product sync, order emails/WhatsApp notifications and GPS geofencing.

## Capabilities

### New Capabilities

- `admin-auth`: single-admin sign-in, session protection of admin routes and APIs, sign-out, rate limiting and audit logging of privileged actions.
- `catalogue-management`: admin CRUD for products and SKUs/variants, pricing, availability and publish status; storefront reads only published catalogue data.
- `catalogue-import`: CSV template download, upload validation, create/update preview, explicit confirmation and import job history.
- `pincode-serviceability`: admin-managed serviceable/blocked pincode list with public pincode check and checkout revalidation.
- `cart-checkout`: guest cart for variants, authoritative server totals, checkout contact/address capture and pending unpaid order creation.
- `order-management`: authenticated staff order list and order detail view with immutable snapshots and customer/delivery context.

### Modified Capabilities

- `product-catalog`: product cards and gallery use the published admin-managed catalogue, variant-derived pricing/availability and no longer require exactly 12 demo products.
- `product-detail`: detail dialog shows live variant prices/availability and cart actions while keeping enquiry handoff and accessible modal behaviour.

## Impact

- Replaces static product data (`src/data/products.ts`) as runtime source with database-backed catalogue; existing 17 seed entries migrate as published products with unpriced/unavailable variants so the storefront keeps showing "Price on request" and enquiry handoff, while cart ordering requires the administrator to price and enable variants. Note existing `product-catalog` spec says 12 demo products while source currently has 17; this change replaces the fixed-count demo rule with published-catalogue behaviour.
- Converts `next.config.ts` from `output: "export"` to server mode; changes build/run/deploy expectations.
- Adds server routes, database schema/migrations, environment configuration for admin password and storage path, plus dependencies for database access, CSV parsing and validation.
- Updates storefront components (`ProductCard`, `ProductGrid`, `ProductDetailDialog`, `StorefrontProvider`, search/filter data sources) and adds cart/checkout UI.
- Adds `/admin` screens for sign-in, catalogue, CSV import, pincode list and orders using current brand tokens.
- Adds an optional idempotent demo seed (`npm run db:seed:demo`) that prices/stocks the seeded variants, adds demo pincode rules and sample order requests for demonstration.
- Does not add any payment gateway integration or payment collection behavior; Pine Labs payments are a later phase.
