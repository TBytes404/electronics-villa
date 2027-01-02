import { closeDb, getDb } from "@/lib/commerce/db/connection";
import { seedDemoData } from "@/lib/commerce/demo-seed";

const db = getDb();
const result = seedDemoData(db);
console.log(
  `Demo seed complete: ${result.variantsUpdated} variants priced/in stock, ${result.pincodesInserted} pincode rules added, ${result.ordersInserted} demo orders added.`,
);
closeDb();
