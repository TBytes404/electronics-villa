# Electronics Villa

Samsung Authorised Brand Showroom storefront and Phase 1 commerce foundation:
a Next.js App Router app backed by SQLite, with a single-administrator portal for
catalogue pricing, pincode serviceability and unpaid order requests.

## Requirements

- Node.js 22+
- npm 10+
- A persistent local disk for the SQLite database (`DATA_DIR`). This app must
  run as a long-lived Node server (`next start`); it is no longer a static export
  and is not suited to serverless hosting with ephemeral disks.

## Setup

```bash
npm install
cp .env.example .env.local
# Generate a password hash and paste it into ADMIN_PASSWORD_HASH
# (escape each "$" as "\$" so Next.js does not expand it as an env variable):
npm run admin:hash -- "your-strong-password"
npm run db:migrate
```

`npm run db:migrate` opens `$DATA_DIR/electronics-villa.sqlite` (default
`./data`), applies ordered migrations and seeds the 17 existing showroom
products with unpublished-variant pricing ("Price on request"). It is
idempotent and safe to re-run.

For a ready-to-explore demo database, run:

```bash
npm run db:seed:demo
```

This idempotent seed only fills untouched seeded variants with demo prices and
stock, adds serviceable/manual/blocked demo pincode rules and inserts three
sample unpaid order requests (references `EV-20270101-DEMO01`–`DEMO03`). It
never overwrites admin price edits or creates duplicate rules/orders when
re-run.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATA_DIR` | No (default `./data`) | Directory for the SQLite database file. Relative paths resolve from the project root. |
| `ADMIN_PASSWORD_HASH` | Production | scrypt hash printed by `npm run admin:hash -- "password"`. Required for admin sign-in in production. |
| `ADMIN_PASSWORD` | Development only | Plaintext dev fallback; ignored when `NODE_ENV=production`. |
| `SESSION_LIFETIME_HOURS` | No (default `12`) | Admin session lifetime in hours (capped at 72). |
| `NEXT_PUBLIC_BASE_PATH` | No | Optional URL base path (kept from the static deployment configuration). |

Missing admin credential configuration fails closed: `/admin` and admin APIs
show a configuration error and no admin data is exposed. `.env*` files other
than `.env.example` are git-ignored.

## Run locally

```bash
npm run dev
```

Visit `http://localhost:3000` for the storefront and
`http://localhost:3000/admin` for the admin portal.

## Production build

```bash
npm run build
npm start
```

`next start` serves the storefront and admin APIs from the same Node process.
Storefront pages read the published catalogue from SQLite on each request, so
admin price/catalogue changes appear without rebuilding.

## Admin workflow (Phase 1)

1. Sign in at `/admin` with the configured password (rate-limited; audit-logged).
2. Catalogue: create/edit a product, set at least one variant's SKU, selling
   price (₹), stock status, quantity and active flag, then set the product to
   `published`. Blank or zero selling prices show "Price on request" and cannot
   be added to the storefront cart.
3. Import (`/admin/imports`): download the CSV template or export the current
   catalogue, edit it in a spreadsheet and save as UTF-8 `.csv`, then upload it.
   Validation errors are listed by row/column; a valid file shows a create/
   update/no-change preview keyed by SKU. Nothing changes until you confirm,
   and the confirmed import applies atomically. Recent attempts, counts, status
   and file hashes appear in import history.
4. Pincodes: add a six-digit Indian pincode as `serviceable`, `blocked` or
   `manual confirmation`. Only serviceable pincodes can submit order requests.
5. Storefront: choose a priced in-stock variant, add to cart, enter contact and
   delivery details with explicit consent, and submit an unpaid order request.
6. Orders: view order requests newest first (search by reference/mobile, filter
   by status), open the order detail and update the follow-up status. Payment
   always remains unpaid in Phase 1; no payment gateway is called.

## Database backup and restore

SQLite runs in WAL mode at `$DATA_DIR/electronics-villa.sqlite`.

- **Backup (consistent copy):** stop the server or use SQLite's backup command,
  then copy all database files together:
  ```bash
  sqlite3 "$DATA_DIR/electronics-villa.sqlite" ".backup '$DATA_DIR/backup.sqlite'"
  ```
  Also copy `electronics-villa.sqlite-wal` and `electronics-villa.sqlite-shm`
  if copying files directly while the server is running.
- **Restore:** stop the server, replace `$DATA_DIR/electronics-villa.sqlite`
  (and remove stale `-wal`/`-shm` files) with the backup, then start the server
  and run `npm run db:migrate` to confirm the schema is current.

Backups contain customer order contact and delivery details — store them with
access restricted to showroom staff.

## Tests and checks

```bash
npm run lint
npm test
npm run build
```

`npm test` runs Vitest against temporary SQLite databases and covers
migrations/seed idempotency, catalogue validation, auth sessions/throttling,
CSV import validation/preview/apply/rollback, demo seed idempotency, pincode
rules, server cart pricing, order creation snapshots and an end-to-end Phase 1
flow.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [SQLite](https://www.sqlite.org/docs.html)
