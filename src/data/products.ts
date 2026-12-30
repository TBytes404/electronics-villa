import type { ProductCategoryId } from "@/data/categories";
import type { ProductMediaKey } from "@/data/media";

export const PRICE_LABEL = "Price on request" as const;

export type ProductSlug =
  | "galaxy-s-series"
  | "galaxy-z-fold"
  | "galaxy-z-flip"
  | "neo-qled"
  | "oled"
  | "galaxy-book-pro"
  | "galaxy-book-360"
  | "galaxy-tab"
  | "galaxy-buds"
  | "q-series-soundbar"
  | "sound-tower"
  | "bespoke-4-door-flex-refrigerator"
  | "bespoke-french-door-refrigerator"
  | "bespoke-washer-dryer"
  | "windfree-wall-mount-air-conditioner"
  | "galaxy-watch"
  | "galaxy-watch-ultra";

export interface Product {
  slug: ProductSlug;
  name: string;
  categoryId: ProductCategoryId;
  shortDescription: string;
  description: string;
  mediaKey: ProductMediaKey;
  keywords: readonly string[];
  badge?: string;
  /** Explicitly labeled demo options only — never specifications. */
  variants?: readonly string[];
  priceLabel: typeof PRICE_LABEL;
}

export const DEMO_VARIANTS = ["Demo option 1", "Demo option 2"] as const;

export const products: readonly Product[] = [
  {
    slug: "galaxy-s-series",
    name: "Galaxy S Series",
    categoryId: "smartphones",
    shortDescription:
      "A demo spotlight on the Galaxy S Series, presented in the Monolith Stage catalog.",
    description:
      "Explore the Galaxy S Series through a demonstration listing built for the Electronics Villa showroom. Pricing, availability, and technical specifications are intentionally omitted; use the enquiry action to start a store conversation.",
    mediaKey: "galaxy-s-series",
    keywords: [
      "samsung",
      "galaxy",
      "s series",
      "smartphone",
      "phone",
      "mobile",
      "demo",
    ],
    badge: "Featured",
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-z-fold",
    name: "Galaxy Z Fold",
    categoryId: "smartphones",
    shortDescription:
      "A foldable smartphone concept staged for the showroom gallery.",
    description:
      "The Galaxy Z Fold demo entry highlights the large-format foldable silhouette inside Electronics Villa's catalog. Pricing and technical details remain placeholders in this demonstration.",
    mediaKey: "galaxy-z-fold",
    keywords: [
      "samsung",
      "galaxy",
      "z fold",
      "foldable",
      "smartphone",
      "phone",
      "mobile",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-z-flip",
    name: "Galaxy Z Flip",
    categoryId: "smartphones",
    shortDescription:
      "A compact foldable concept with a pocket-ready sculptural hinge.",
    description:
      "The Galaxy Z Flip demonstration card showcases the compact foldable format within the Electronics Villa showroom. Product specifications, availability, and pricing are not stated in this demo.",
    mediaKey: "galaxy-z-flip",
    keywords: [
      "samsung",
      "galaxy",
      "z flip",
      "foldable",
      "flip",
      "smartphone",
      "phone",
      "mobile",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "neo-qled",
    name: "Neo QLED",
    categoryId: "tvs",
    shortDescription:
      "A large-format television concept framed for the home cinema showcase.",
    description:
      "The Neo QLED demo listing introduces a flagship television silhouette in the Electronics Villa showroom. No screen specifications, claims, or numeric pricing are provided in this demonstration catalog.",
    mediaKey: "neo-qled",
    keywords: [
      "samsung",
      "neo qled",
      "qled",
      "television",
      "tv",
      "home entertainment",
      "demo",
    ],
    badge: "Featured",
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "oled",
    name: "OLED",
    categoryId: "tvs",
    shortDescription:
      "A slim, gallery-inspired television concept for home entertainment.",
    description:
      "The OLED demonstration entry represents the television lineup inside the storefront experience. Display specifications and pricing remain placeholders in this demo.",
    mediaKey: "oled",
    keywords: [
      "samsung",
      "oled",
      "television",
      "tv",
      "home entertainment",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-book-pro",
    name: "Galaxy Book Pro",
    categoryId: "laptops",
    shortDescription:
      "A portable laptop concept with a clean, precision workspace silhouette.",
    description:
      "Review the Galaxy Book Pro as a demonstration laptop listing inside the Electronics Villa showroom. Hardware details, availability, and pricing are purposefully omitted from this demo.",
    mediaKey: "galaxy-book-pro",
    keywords: [
      "samsung",
      "galaxy",
      "book pro",
      "laptop",
      "notebook",
      "computer",
      "workspace",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-book-360",
    name: "Galaxy Book 360",
    categoryId: "laptops",
    shortDescription:
      "A convertible laptop concept built to flex between focus and creation.",
    description:
      "The Galaxy Book 360 demo card explores a convertible laptop format in the showroom catalog. Specifications, availability, and numeric price remain unstated in this demonstration listing.",
    mediaKey: "galaxy-book-360",
    keywords: [
      "samsung",
      "galaxy",
      "book 360",
      "convertible",
      "laptop",
      "notebook",
      "computer",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-tab",
    name: "Galaxy Tab",
    categoryId: "tablets",
    shortDescription:
      "An expansive tablet and stylus concept staged for creative workflows.",
    description:
      "The Galaxy Tab demonstration entry brings the tablet category into the Electronics Villa showroom. Screen specifications, stylus details, and pricing remain placeholders in this demo.",
    mediaKey: "galaxy-tab",
    keywords: [
      "samsung",
      "galaxy",
      "tab",
      "tablet",
      "stylus",
      "s pen",
      "slate",
      "demo",
    ],
    badge: "New",
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-buds",
    name: "Galaxy Buds",
    categoryId: "audio",
    shortDescription:
      "Compact wireless earbuds staged inside a metallic dark-studio charging case.",
    description:
      "The Galaxy Buds demonstration listing introduces personal wireless audio to the Electronics Villa showroom. Battery, driver, and codec specifications are intentionally omitted in this demo.",
    mediaKey: "galaxy-buds",
    keywords: [
      "samsung",
      "galaxy",
      "buds",
      "earbuds",
      "wireless",
      "audio",
      "headphones",
      "sound",
      "demo",
    ],
    badge: "New",
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "q-series-soundbar",
    name: "Q-Series Soundbar",
    categoryId: "audio",
    shortDescription:
      "A sculptural soundbar and wireless subwoofer pair for living room cinema.",
    description:
      "The Q-Series Soundbar demonstration entry showcases home theater audio alongside the television range. Channel counts, wattage, and pricing are intentionally omitted in this demo.",
    mediaKey: "q-series-soundbar",
    keywords: [
      "samsung",
      "soundbar",
      "sound bar",
      "q series",
      "subwoofer",
      "audio",
      "home theater",
      "sound",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "sound-tower",
    name: "Sound Tower",
    categoryId: "audio",
    shortDescription:
      "A freestanding party-scale audio tower staged for dynamic spaces.",
    description:
      "The Sound Tower demonstration card introduces large-format vertical audio to the Electronics Villa catalog. Output specifications, lighting features, and pricing remain placeholders in this demo.",
    mediaKey: "sound-tower",
    keywords: [
      "samsung",
      "sound tower",
      "speaker",
      "party",
      "audio",
      "sound",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-4-door-flex-refrigerator",
    name: "Bespoke 4-Door Flex Refrigerator",
    categoryId: "home-appliances",
    shortDescription:
      "A flexible four-door refrigerator concept for the modern kitchen.",
    description:
      "The Bespoke 4-Door Flex Refrigerator demo entry demonstrates how kitchen appliances sit within Electronics Villa's showroom. Capacity, specifications, and pricing are placeholders only.",
    mediaKey: "bespoke-4-door-flex-refrigerator",
    keywords: [
      "samsung",
      "bespoke",
      "refrigerator",
      "fridge",
      "kitchen",
      "home appliance",
      "appliances",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-french-door-refrigerator",
    name: "Bespoke French Door Refrigerator",
    categoryId: "home-appliances",
    shortDescription:
      "A French-door refrigerator concept with a calm architectural presence.",
    description:
      "The Bespoke French Door Refrigerator demonstration listing provides a second kitchen anchor in the catalog. No capacity, specification, or price claims are made here.",
    mediaKey: "bespoke-french-door-refrigerator",
    keywords: [
      "samsung",
      "bespoke",
      "french door",
      "refrigerator",
      "fridge",
      "kitchen",
      "home appliance",
      "appliances",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-washer-dryer",
    name: "Bespoke Washer-Dryer",
    categoryId: "home-appliances",
    shortDescription:
      "A front-load washer-dryer concept set into a warm, architectural laundry room.",
    description:
      "The Bespoke Washer-Dryer demo entry brings laundry care into the Electronics Villa catalog. Capacity, cycle specifications, and pricing are placeholders only.",
    mediaKey: "bespoke-washer-dryer",
    keywords: [
      "samsung",
      "bespoke",
      "washer",
      "dryer",
      "washer dryer",
      "laundry",
      "washing machine",
      "home appliance",
      "appliances",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "windfree-wall-mount-air-conditioner",
    name: "WindFree Wall-Mount Air Conditioner",
    categoryId: "home-appliances",
    shortDescription:
      "A wall-mounted climate concept framed for calm, minimalist rooms.",
    description:
      "The WindFree Wall-Mount Air Conditioner demo card represents home climate care inside the Electronics Villa catalog. Performance specifications and pricing are omitted from this demo.",
    mediaKey: "windfree-wall-mount-air-conditioner",
    keywords: [
      "samsung",
      "windfree",
      "air conditioner",
      "air conditioning",
      "climate",
      "cooling",
      "home appliance",
      "appliances",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-watch",
    name: "Galaxy Watch",
    categoryId: "wearables",
    shortDescription:
      "A wrist-worn companion concept for a connected everyday routine.",
    description:
      "The Galaxy Watch demo listing shows how wearables sit inside the showroom. Sensors, battery claims, specifications, and pricing are intentionally absent in this demo.",
    mediaKey: "galaxy-watch",
    keywords: [
      "samsung",
      "galaxy",
      "watch",
      "wearable",
      "smartwatch",
      "fitness",
      "demo",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-watch-ultra",
    name: "Galaxy Watch Ultra",
    categoryId: "wearables",
    shortDescription:
      "A rugged titanium wearable concept staged for the showroom's premium tier.",
    description:
      "The Galaxy Watch Ultra demonstration card brings a bold wearable silhouette to the Electronics Villa showcase. Technical details, availability, and pricing remain placeholders in this demo.",
    mediaKey: "galaxy-watch-ultra",
    keywords: [
      "samsung",
      "galaxy",
      "watch ultra",
      "ultra",
      "wearable",
      "smartwatch",
      "outdoor",
      "demo",
    ],
    variants: DEMO_VARIANTS,
    priceLabel: PRICE_LABEL,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductBySlugOrThrow(slug: string): Product {
  const product = getProductBySlug(slug);
  if (!product) {
    throw new Error(`Unknown demo product: ${slug}`);
  }
  return product;
}

export function getProductsByCategory(
  categoryId: ProductCategoryId | "all",
): readonly Product[] {
  if (categoryId === "all") {
    return products;
  }
  return products.filter((product) => product.categoryId === categoryId);
}
