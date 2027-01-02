import type Database from "better-sqlite3";

const DEMO_VARIANT_PRICES_PAISE: Record<string, readonly number[]> = {
  "galaxy-s-series": [7999900],
  "galaxy-z-fold": [16499900],
  "galaxy-z-flip": [8999900],
  "neo-qled": [12999900, 19999900],
  "oled": [14999900],
  "galaxy-book-pro": [8999900],
  "galaxy-book-360": [9999900],
  "galaxy-tab": [4299900],
  "galaxy-buds": [999900],
  "q-series-soundbar": [4499900],
  "sound-tower": [2999900],
  "bespoke-4-door-flex-refrigerator": [12999900],
  "bespoke-french-door-refrigerator": [11999900],
  "bespoke-washer-dryer": [6499900],
  "windfree-wall-mount-air-conditioner": [3999900],
  "galaxy-watch": [2499900],
  "galaxy-watch-ultra": [4499900],
};

const DEMO_PINCODES: readonly {
  pincode: string;
  state: "serviceable" | "blocked" | "manual";
  note: string;
}[] = [
  {
    pincode: "110032",
    state: "serviceable",
    note: "Showroom locality — Shahdara, Delhi",
  },
  { pincode: "110001", state: "serviceable", note: "Central Delhi" },
  { pincode: "122001", state: "serviceable", note: "Gurugram" },
  { pincode: "201301", state: "serviceable", note: "Noida" },
  { pincode: "400001", state: "serviceable", note: "Mumbai" },
  { pincode: "560001", state: "serviceable", note: "Bengaluru" },
  {
    pincode: "302001",
    state: "manual",
    note: "Jaipur — call showroom to confirm delivery",
  },
  { pincode: "194101", state: "blocked", note: "Leh — not serviceable" },
];

const DEMO_ORDERS: readonly {
  reference: string;
  status: "new" | "contacted" | "confirmed";
  customerName: string;
  customerMobile: string;
  customerEmail: string | null;
  deliveryAddress: string;
  pincode: string;
  note: string | null;
  ageDays: number;
  items: readonly { slug: string; quantity: number }[];
}[] = [
  {
    reference: "EV-20270101-DEMO01",
    status: "new",
    customerName: "Aarav Sharma",
    customerMobile: "9810000101",
    customerEmail: "aarav.demo@example.com",
    deliveryAddress:
      "A-12, Kanti Nagar Extension, Seelampur, Shahdara, New Delhi 110032",
    pincode: "110032",
    note: "Call before delivery in the evening.",
    ageDays: 1,
    items: [
      { slug: "galaxy-s-series", quantity: 1 },
      { slug: "galaxy-buds", quantity: 1 },
    ],
  },
  {
    reference: "EV-20270101-DEMO02",
    status: "contacted",
    customerName: "Diya Verma",
    customerMobile: "9810000102",
    customerEmail: null,
    deliveryAddress: "B-204, Green Park, New Delhi 110016",
    pincode: "110001",
    note: "Interested in wall mounting and installation.",
    ageDays: 3,
    items: [{ slug: "neo-qled", quantity: 1 }],
  },
  {
    reference: "EV-20270101-DEMO03",
    status: "confirmed",
    customerName: "Kabir Singh",
    customerMobile: "9810000103",
    customerEmail: "kabir.demo@example.com",
    deliveryAddress: "DLF Phase 3, Sector 24, Gurugram 122002",
    pincode: "122001",
    note: "Delivery confirmed for Saturday morning.",
    ageDays: 5,
    items: [
      { slug: "bespoke-washer-dryer", quantity: 1 },
      { slug: "galaxy-watch", quantity: 1 },
    ],
  },
];

export interface DemoSeedResult {
  variantsUpdated: number;
  pincodesInserted: number;
  ordersInserted: number;
}

interface SeedVariant {
  id: number;
  slug: string;
  position: number;
}

interface PricedVariant {
  id: number;
  product_id: number;
  sku: string;
  variant_name: string;
  selling_price_paise: number;
  product_name: string;
  product_slug: string;
}

/**
 * Idempotent demo data seed. It only prices variants that are still in the
 * untouched seed state (blank price, out of stock, zero quantity), ignores
 * existing pincode rules and only inserts demo orders when their reference is
 * absent. Re-running it never overwrites admin edits.
 */
export function seedDemoData(
  db: Database.Database,
): DemoSeedResult {
  let variantsUpdated = 0;
  let pincodesInserted = 0;
  let ordersInserted = 0;

  const variantRows = db
    .prepare(
      `SELECT v.id, p.slug, v.position
         FROM variants v
         JOIN products p ON p.id = v.product_id
        ORDER BY p.id ASC, v.position ASC, v.id ASC`,
    )
    .all() as SeedVariant[];

  const updateVariant = db.prepare(
    `UPDATE variants
        SET mrp_paise = ?,
            selling_price_paise = ?,
            stock_status = 'in_stock',
            stock_quantity = ?,
            updated_at = datetime('now')
      WHERE id = ?
        AND selling_price_paise IS NULL
        AND mrp_paise IS NULL
        AND stock_status = 'out_of_stock'
        AND stock_quantity = 0
        AND active = 1`,
  );
  const insertPincode = db.prepare(
    `INSERT OR IGNORE INTO pincodes (pincode, state, note)
     VALUES (?, ?, ?)`,
  );
  const orderExists = db.prepare("SELECT 1 FROM orders WHERE reference = ?");
  const insertOrder = db.prepare(
    `INSERT INTO orders
       (reference, status, payment_status, customer_name, customer_mobile, customer_email,
        delivery_address, pincode, note, consent_at, subtotal_paise, total_paise, created_at, updated_at)
     VALUES (?, ?, 'unpaid', ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', ?), datetime('now', ?))`,
  );
  const insertOrderItem = db.prepare(
    `INSERT INTO order_items
       (order_id, product_id, variant_id, product_name, product_slug, variant_name, sku,
        unit_price_paise, quantity, line_total_paise)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const findDemoVariant = db.prepare(
    `SELECT v.id, v.product_id, v.sku, v.name AS variant_name,
            v.selling_price_paise, p.name AS product_name, p.slug AS product_slug
       FROM variants v
       JOIN products p ON p.id = v.product_id
      WHERE p.slug = ?
        AND v.selling_price_paise IS NOT NULL
        AND v.selling_price_paise > 0
        AND v.stock_status = 'in_stock'
        AND v.active = 1
      ORDER BY v.position ASC, v.id ASC
      LIMIT 1`,
  );

  const run = db.transaction(() => {
    const priceCounters = new Map<string, number>();
    for (const variant of variantRows) {
      const prices = DEMO_VARIANT_PRICES_PAISE[variant.slug];
      if (!prices || prices.length === 0) continue;
      const previousIndex = priceCounters.get(variant.slug) ?? 0;
      const sellingPrice =
        prices[Math.min(previousIndex, prices.length - 1)];
      priceCounters.set(variant.slug, previousIndex + 1);
      const mrpPaise = Math.round((sellingPrice * 1.12) / 100) * 100;
      const info = updateVariant.run(
        mrpPaise,
        sellingPrice,
        12,
        variant.id,
      );
      if (info.changes > 0) variantsUpdated += 1;
    }

    for (const rule of DEMO_PINCODES) {
      const info = insertPincode.run(rule.pincode, rule.state, rule.note);
      if (info.changes > 0) pincodesInserted += 1;
    }

    for (const draft of DEMO_ORDERS) {
      if (orderExists.get(draft.reference)) continue;
      const lines: { variant: PricedVariant; quantity: number; lineTotal: number }[] =
        [];
      let valid = true;
      for (const item of draft.items) {
        const variant = findDemoVariant.get(item.slug) as
          | PricedVariant
          | undefined;
        if (!variant) {
          valid = false;
          break;
        }
        lines.push({
          variant,
          quantity: item.quantity,
          lineTotal: variant.selling_price_paise * item.quantity,
        });
      }
      if (!valid || lines.length === 0) continue;
      const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
      const ageOffset = `-${draft.ageDays} days`;
      const info = insertOrder.run(
        draft.reference,
        draft.status,
        draft.customerName,
        draft.customerMobile,
        draft.customerEmail,
        draft.deliveryAddress,
        draft.pincode,
        draft.note,
        new Date().toISOString(),
        subtotal,
        subtotal,
        ageOffset,
        ageOffset,
      );
      const orderId = Number(info.lastInsertRowid);
      for (const line of lines) {
        insertOrderItem.run(
          orderId,
          line.variant.product_id,
          line.variant.id,
          line.variant.product_name,
          line.variant.product_slug,
          line.variant.variant_name,
          line.variant.sku,
          line.variant.selling_price_paise,
          line.quantity,
          line.lineTotal,
        );
      }
      ordersInserted += 1;
    }
  });

  run();
  return { variantsUpdated, pincodesInserted, ordersInserted };
}
