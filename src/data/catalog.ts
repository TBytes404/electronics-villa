import catalogJson from "@/lib/product-links.json";

export type CatalogKey = keyof typeof catalogJson;

export type CategoryId =
  | "phones-tablets"
  | "tvs-audio"
  | "laptops"
  | "air-care"
  | "refrigerators"
  | "laundry-kitchen"
  | "wearables";

export interface Category {
  id: CategoryId;
  label: string;
}

interface RawCatalogEntry {
  image: string;
  name: string;
  price: number;
  mrp?: number;
  currency: string;
  description: string;
}

export interface CatalogProduct {
  slug: CatalogKey;
  name: string;
  image: string;
  price: number;
  mrp?: number;
  currency: string;
  description: string;
  categoryId: CategoryId;
  alt: string;
}

export const categories: readonly Category[] = [
  { id: "phones-tablets", label: "Phones & Tablets" },
  { id: "tvs-audio", label: "TVs & Audio" },
  { id: "laptops", label: "Laptops" },
  { id: "air-care", label: "Air Care" },
  { id: "refrigerators", label: "Refrigerators" },
  { id: "laundry-kitchen", label: "Laundry & Kitchen" },
  { id: "wearables", label: "Wearables" },
] as const;

export const CATEGORY_BY_KEY: Record<CatalogKey, CategoryId> = {
  air_conditioners: "air-care",
  air_purifiers: "air-care",
  convertible_360_laptop: "laptops",
  double_door_refrigerator: "refrigerators",
  galaxy_watch8_classic: "wearables",
  foldable_flip_phone: "phones-tablets",
  laptops: "laptops",
  microwaves: "laundry-kitchen",
  mobile_phones: "phones-tablets",
  refrigerators: "refrigerators",
  smart_watches: "wearables",
  sound_bars: "tvs-audio",
  sound_towers: "tvs-audio",
  split_ac_complete_set: "air-care",
  sound_tower_mx_t70: "tvs-audio",
  tablets: "phones-tablets",
  television: "tvs-audio",
  top_load_washing_machine: "laundry-kitchen",
  ultra_smartwatch: "wearables",
  washing_machines: "laundry-kitchen",
  wireless_earbuds_buds: "tvs-audio",
};

const rawCatalog = catalogJson as Record<CatalogKey, RawCatalogEntry>;

export const products: readonly CatalogProduct[] = (
  Object.keys(catalogJson) as CatalogKey[]
).map((slug) => {
  const entry = rawCatalog[slug];

  return {
    slug,
    name: entry.name,
    image: entry.image,
    price: entry.price,
    ...(entry.mrp !== undefined ? { mrp: entry.mrp } : {}),
    currency: entry.currency,
    description: entry.description,
    categoryId: CATEGORY_BY_KEY[slug],
    alt: `${entry.name} product image`,
  };
});

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const currencyFormatters = new Map<string, Intl.NumberFormat>([
  ["INR", inrFormatter],
]);

export function formatPrice(amount: number, currency = "INR"): string {
  let formatter = currencyFormatters.get(currency);

  if (!formatter) {
    formatter = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    });
    currencyFormatters.set(currency, formatter);
  }

  return formatter.format(amount);
}
