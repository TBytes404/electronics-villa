import type { ProductMediaKey } from "@/data/media";

export type FilterId =
  | "all"
  | "smartphones"
  | "tvs"
  | "laptops"
  | "tablets"
  | "audio"
  | "home-appliances"
  | "wearables";

export type ProductCategoryId = Exclude<FilterId, "all">;

export interface CategoryFilter {
  id: FilterId;
  label: string;
}

export const categoryFilters: readonly CategoryFilter[] = [
  { id: "all", label: "All" },
  { id: "smartphones", label: "Smartphones" },
  { id: "tvs", label: "TVs" },
  { id: "laptops", label: "Laptops" },
  { id: "tablets", label: "Tablets" },
  { id: "audio", label: "Audio" },
  { id: "home-appliances", label: "Home Appliances" },
  { id: "wearables", label: "Wearables" },
];

export const PRODUCT_CATEGORY_IDS: readonly ProductCategoryId[] = [
  "smartphones",
  "tvs",
  "laptops",
  "tablets",
  "audio",
  "home-appliances",
  "wearables",
];

export function getCategoryLabel(id: FilterId): string {
  const match = categoryFilters.find((filter) => filter.id === id);
  return match?.label ?? "All";
}

export interface CategoryShowcaseItem {
  id: string;
  name: string;
  filterId: ProductCategoryId;
  mediaKey: ProductMediaKey;
  cue: string;
  ctaLabel: string;
}

export const categoryShowcase: readonly CategoryShowcaseItem[] = [
  {
    id: "smartphones",
    name: "Smartphones",
    filterId: "smartphones",
    mediaKey: "galaxy-s-series",
    cue: "Flagship silhouettes built for everyday precision.",
    ctaLabel: "Explore Smartphones",
  },
  {
    id: "televisions",
    name: "Televisions",
    filterId: "tvs",
    mediaKey: "neo-qled",
    cue: "Edge-to-edge living room cinema with commanding presence.",
    ctaLabel: "Explore Televisions",
  },
  {
    id: "laptops",
    name: "Laptops",
    filterId: "laptops",
    mediaKey: "galaxy-book-pro",
    cue: "Sculpted portable power for focused creative work.",
    ctaLabel: "Explore Laptops",
  },
  {
    id: "audio",
    name: "Audio",
    filterId: "audio",
    mediaKey: "q-series-soundbar",
    cue: "Room-filling soundbars, towers, and pocket-ready earbuds.",
    ctaLabel: "Explore Audio",
  },
  {
    id: "tablets",
    name: "Tablets",
    filterId: "tablets",
    mediaKey: "galaxy-tab",
    cue: "Expansive creative canvases paired with stylus control.",
    ctaLabel: "Explore Tablets",
  },
  {
    id: "wearables",
    name: "Wearables",
    filterId: "wearables",
    mediaKey: "galaxy-watch-ultra",
    cue: "Refined wrist companions crafted for a connected rhythm.",
    ctaLabel: "Explore Wearables",
  },
];
