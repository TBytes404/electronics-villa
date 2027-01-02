import type { ProductCategoryId } from "@/data/categories";
import type { ProductMediaKey } from "@/data/media";

export const PRICE_LABEL = "Price on request" as const;

export type ProductSlug = string;

/** Variant fields exposed to the storefront (server-authoritative). */
export interface ProductVariantOption {
  id: number;
  sku: string;
  name: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: "in_stock" | "out_of_stock";
  active: boolean;
  purchasable: boolean;
  priceLabel: string;
}

export interface Product {
  slug: ProductSlug;
  name: string;
  categoryId: ProductCategoryId;
  shortDescription: string;
  description: string;
  mediaKey: ProductMediaKey;
  keywords: readonly string[];
  badge?: string;
  variants?: readonly string[];
  variantOptions?: readonly ProductVariantOption[];
  priceLabel: string;
}

export const products: readonly Product[] = [
  {
    slug: "galaxy-s-series",
    name: "Galaxy S Series",
    categoryId: "smartphones",
    shortDescription:
      "Flagship Galaxy performance with a refined design for every day.",
    description:
      "Meet the Galaxy S Series at Electronics Villa. Explore Samsung's flagship smartphones with standout cameras, vivid displays and smooth performance designed around your daily routine. Visit our Samsung Authorised Brand Showroom to compare models and ask about the latest offers.",
    mediaKey: "galaxy-s-series",
    keywords: [
      "samsung",
      "galaxy",
      "s series",
      "smartphone",
      "phone",
      "mobile",
    ],
    badge: "Featured",
    variants: ["Phantom Black", "Titanium Silver"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-z-fold",
    name: "Galaxy Z Fold",
    categoryId: "smartphones",
    shortDescription:
      "A spacious foldable display that turns your phone into a productivity studio.",
    description:
      "Unfold a wider world of multitasking with the Galaxy Z Fold. Its large-format foldable screen makes it easy to work, stream and connect on the go. See it in person at Electronics Villa and let our team help you choose the right Galaxy for you.",
    mediaKey: "galaxy-z-fold",
    keywords: [
      "samsung",
      "galaxy",
      "z fold",
      "foldable",
      "smartphone",
      "phone",
      "mobile",
    ],
    variants: ["Phantom Black", "Navy"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-z-flip",
    name: "Galaxy Z Flip",
    categoryId: "smartphones",
    shortDescription:
      "Pocket-ready foldable design with a compact hinge and expressive cover screen.",
    description:
      "Small when folded, full-featured when open. The Galaxy Z Flip brings a compact foldable format to your everyday carry, with a cover screen that keeps you moving. Explore the range at our Samsung Authorised Brand Showroom in Delhi.",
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
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "neo-qled",
    name: "Neo QLED",
    categoryId: "tvs",
    shortDescription:
      "Cinematic picture quality and sleek design for your living room.",
    description:
      "Bring the cinema home with Neo QLED. Sharp detail, rich colour and a clean, modern silhouette make it a striking centrepiece for movie nights, sport and gaming. Ask our showroom team about current screen sizes and exclusive Samsung offers.",
    mediaKey: "neo-qled",
    keywords: [
      "samsung",
      "neo qled",
      "qled",
      "television",
      "tv",
      "home entertainment",
    ],
    badge: "Featured",
    variants: ["65-inch", "75-inch"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "oled",
    name: "OLED",
    categoryId: "tvs",
    shortDescription:
      "Deep contrast and vibrant colour in a slim, gallery-inspired frame.",
    description:
      "Samsung OLED televisions deliver deep blacks and lifelike colour in a slim design that blends into your space. Visit Electronics Villa to experience the picture in person and find the right fit for your room.",
    mediaKey: "oled",
    keywords: [
      "samsung",
      "oled",
      "television",
      "tv",
      "home entertainment",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-book-pro",
    name: "Galaxy Book Pro",
    categoryId: "laptops",
    shortDescription:
      "A sleek, lightweight laptop built for focused work and everyday productivity.",
    description:
      "The Galaxy Book Pro is made for work, study and creative projects, with a refined design that travels easily between home, office and campus. Explore the range at Electronics Villa and ask our team about the latest Galaxy Book options.",
    mediaKey: "galaxy-book-pro",
    keywords: [
      "samsung",
      "galaxy",
      "book pro",
      "laptop",
      "notebook",
      "computer",
      "workspace",
    ],
    variants: ["Graphite", "Silver"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-book-360",
    name: "Galaxy Book 360",
    categoryId: "laptops",
    shortDescription:
      "A flexible 2-in-1 laptop that adapts from typing to sketching.",
    description:
      "Flip, fold and create with the Galaxy Book 360. Its convertible design moves effortlessly from laptop mode to tablet mode for notes, sketches and entertainment. See it hands-on at our Samsung Authorised Brand Showroom.",
    mediaKey: "galaxy-book-360",
    keywords: [
      "samsung",
      "galaxy",
      "book 360",
      "convertible",
      "laptop",
      "notebook",
      "computer",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-tab",
    name: "Galaxy Tab",
    categoryId: "tablets",
    shortDescription:
      "An expansive canvas for work, study, streaming and creativity.",
    description:
      "The Galaxy Tab brings a large, vivid screen and stylus support together in one portable device. Perfect for notes, entertainment and creative work on the move. Explore the latest tablets at Electronics Villa.",
    mediaKey: "galaxy-tab",
    keywords: [
      "samsung",
      "galaxy",
      "tab",
      "tablet",
      "stylus",
      "s pen",
      "slate",
    ],
    badge: "New",
    variants: ["Graphite", "Silver"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-buds",
    name: "Galaxy Buds",
    categoryId: "audio",
    shortDescription:
      "Compact wireless sound that moves with you.",
    description:
      "Galaxy Buds deliver clear wireless audio in a pocket-sized charging case, ideal for commutes, workouts and calls on the go. Visit our showroom to try the range and ask about the latest offers.",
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
    ],
    badge: "New",
    variants: ["Graphite", "White"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "q-series-soundbar",
    name: "Q-Series Soundbar",
    categoryId: "audio",
    shortDescription:
      "Room-filling home theatre sound in a clean, sculptural bar.",
    description:
      "Complete your home entertainment setup with the Q-Series Soundbar and its wireless subwoofer. Pair it with your Samsung TV for a cinematic experience at home. Ask our team about matching options and offers.",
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
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "sound-tower",
    name: "Sound Tower",
    categoryId: "audio",
    shortDescription:
      "Big, bold sound for parties, gatherings and outdoor get-togethers.",
    description:
      "Turn up the atmosphere with the Samsung Sound Tower. A freestanding audio system built for powerful sound and dynamic spaces. See it at Electronics Villa and find the right audio setup for your next celebration.",
    mediaKey: "sound-tower",
    keywords: [
      "samsung",
      "sound tower",
      "speaker",
      "party",
      "audio",
      "sound",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-4-door-flex-refrigerator",
    name: "Bespoke 4-Door Flex Refrigerator",
    categoryId: "home-appliances",
    shortDescription:
      "Flexible storage and a modern kitchen statement in one.",
    description:
      "Bring tailored style and flexible storage to your kitchen with the Bespoke 4-Door Flex Refrigerator. A statement appliance designed to fit the way your home lives. Visit our showroom to explore finishes and current offers.",
    mediaKey: "bespoke-4-door-flex-refrigerator",
    keywords: [
      "samsung",
      "bespoke",
      "refrigerator",
      "fridge",
      "kitchen",
      "home appliance",
      "appliances",
    ],
    variants: ["Matte Black", "Stainless Steel"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-french-door-refrigerator",
    name: "Bespoke French Door Refrigerator",
    categoryId: "home-appliances",
    shortDescription:
      "Generous storage with a calm, architectural finish.",
    description:
      "The Bespoke French Door Refrigerator combines generous interior space with a clean, considered exterior. An elegant answer to everyday kitchen storage. See the latest Samsung refrigerators at Electronics Villa.",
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
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "bespoke-washer-dryer",
    name: "Bespoke Washer-Dryer",
    categoryId: "home-appliances",
    shortDescription:
      "Smart laundry care that keeps your everyday routine effortless.",
    description:
      "Wash and dry in one smooth cycle with the Bespoke Washer-Dryer. Designed to make laundry day simpler and keep your utility space looking refined. Ask our showroom team about the latest Samsung laundry offers.",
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
    ],
    variants: ["White", "Graphite"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "windfree-wall-mount-air-conditioner",
    name: "WindFree Wall-Mount Air Conditioner",
    categoryId: "home-appliances",
    shortDescription:
      "Gentle, evenly distributed cooling for calm, comfortable rooms.",
    description:
      "Stay comfortable through every season with the WindFree Wall-Mount Air Conditioner, built for quiet, gentle cooling without direct cold drafts. Explore the range and ask our team about current offers.",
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
    ],
    variants: ["Clean White", "Graphite"],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-watch",
    name: "Galaxy Watch",
    categoryId: "wearables",
    shortDescription:
      "Your everyday health and fitness companion on your wrist.",
    description:
      "Stay connected and on top of your day with Galaxy Watch. Track activity, monitor your wellbeing and keep notifications close at hand in a refined everyday design. Discover the collection at Electronics Villa.",
    mediaKey: "galaxy-watch",
    keywords: [
      "samsung",
      "galaxy",
      "watch",
      "wearable",
      "smartwatch",
      "fitness",
    ],
    priceLabel: PRICE_LABEL,
  },
  {
    slug: "galaxy-watch-ultra",
    name: "Galaxy Watch Ultra",
    categoryId: "wearables",
    shortDescription:
      "A rugged titanium smartwatch built for adventure and peak performance.",
    description:
      "The Galaxy Watch Ultra is crafted for demanding days, with a bold titanium design and advanced tracking for outdoor training and everyday challenges. Try it on at our Samsung Authorised Brand Showroom.",
    mediaKey: "galaxy-watch-ultra",
    keywords: [
      "samsung",
      "galaxy",
      "watch ultra",
      "ultra",
      "wearable",
      "smartwatch",
      "outdoor",
    ],
    variants: ["Titanium Gray", "Titanium White"],
    priceLabel: PRICE_LABEL,
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((product) => product.slug === slug);
}

export function getProductBySlugOrThrow(slug: string): Product {
  const product = getProductBySlug(slug);
  if (!product) {
    throw new Error(`Unknown product: ${slug}`);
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
