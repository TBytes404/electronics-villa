import { getDataDir } from "@/lib/commerce/env";
import { closeDb, getDb } from "@/lib/commerce/db/connection";

const dbPath = `${getDataDir()}/electronics-villa.sqlite`;
const db = getDb();
const tables = db
  .prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  )
  .all() as { name: string }[];
console.log(`Database ready at ${dbPath}`);
console.log(`Tables: ${tables.map((row) => row.name).join(", ")}`);
closeDb();
