export type MediaTone = "blue" | "slate" | "steel" | "indigo" | "violet";

export interface MediaSlot {
  key: string;
  /** Expected public path, e.g. /images/products/galaxy-s-series.webp */
  path: string;
  width: number;
  height: number;
  alt: string;
  /** Label shown on the placeholder before an asset is supplied. */
  label: string;
  /** Placeholder art tone only. */
  tone: MediaTone;
  /** null = render placeholder; set to path once the file exists. */
  src: string | null;
}

function defineSlot(slot: MediaSlot): MediaSlot {
  return slot;
}

export const productMedia = {
  "galaxy-s-series": defineSlot({
    key: "galaxy-s-series",
    path: "/images/products/galaxy-s-series.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy S Series and flagship foldable smartphone studio render",
    label: "Galaxy S Series",
    tone: "blue",
    src: "/images/products/galaxy-s-series.webp",
  }),
  "galaxy-z-fold": defineSlot({
    key: "galaxy-z-fold",
    path: "/images/products/galaxy-s-series.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Z Fold foldable smartphone studio render",
    label: "Galaxy Z Fold",
    tone: "indigo",
    src: "/images/products/galaxy-s-series.webp",
  }),
  "galaxy-z-flip": defineSlot({
    key: "galaxy-z-flip",
    path: "/images/products/galaxy-z-flip.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Z Flip compact foldable smartphone studio render",
    label: "Galaxy Z Flip",
    tone: "violet",
    src: "/images/products/galaxy-z-flip.webp",
  }),
  "neo-qled": defineSlot({
    key: "neo-qled",
    path: "/images/products/neo-qled.webp",
    width: 1000,
    height: 1000,
    alt: "Neo QLED large-format television studio render",
    label: "Neo QLED",
    tone: "steel",
    src: "/images/products/neo-qled.webp",
  }),
  oled: defineSlot({
    key: "oled",
    path: "/images/products/neo-qled.webp",
    width: 1000,
    height: 1000,
    alt: "OLED television studio render",
    label: "OLED",
    tone: "indigo",
    src: "/images/products/neo-qled.webp",
  }),
  "galaxy-book-pro": defineSlot({
    key: "galaxy-book-pro",
    path: "/images/products/galaxy-book-pro.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Book Pro laptop studio render",
    label: "Galaxy Book Pro",
    tone: "blue",
    src: "/images/products/galaxy-book-pro.webp",
  }),
  "galaxy-book-360": defineSlot({
    key: "galaxy-book-360",
    path: "/images/products/galaxy-book-360.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Book 360 convertible laptop studio render",
    label: "Galaxy Book 360",
    tone: "slate",
    src: "/images/products/galaxy-book-360.webp",
  }),
  "galaxy-tab": defineSlot({
    key: "galaxy-tab",
    path: "/images/products/galaxy-tab.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Tab series tablet with stylus studio render",
    label: "Galaxy Tab",
    tone: "violet",
    src: "/images/products/galaxy-tab.webp",
  }),
  "galaxy-buds": defineSlot({
    key: "galaxy-buds",
    path: "/images/products/galaxy-buds.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Buds wireless earbuds and charging case studio render",
    label: "Galaxy Buds",
    tone: "slate",
    src: "/images/products/galaxy-buds.webp",
  }),
  "q-series-soundbar": defineSlot({
    key: "q-series-soundbar",
    path: "/images/products/q-series-soundbar.webp",
    width: 1000,
    height: 1000,
    alt: "Q-Series soundbar and wireless subwoofer studio render",
    label: "Q-Series Soundbar",
    tone: "steel",
    src: "/images/products/q-series-soundbar.webp",
  }),
  "sound-tower": defineSlot({
    key: "sound-tower",
    path: "/images/products/sound-tower.webp",
    width: 1000,
    height: 1000,
    alt: "Sound Tower high-power audio speaker studio render",
    label: "Sound Tower",
    tone: "indigo",
    src: "/images/products/sound-tower.webp",
  }),
  "bespoke-4-door-flex-refrigerator": defineSlot({
    key: "bespoke-4-door-flex-refrigerator",
    path: "/images/products/bespoke-4-door-flex-refrigerator.webp",
    width: 1000,
    height: 1000,
    alt: "Bespoke 4-Door Flex Refrigerator studio render",
    label: "Bespoke 4-Door Flex Refrigerator",
    tone: "steel",
    src: "/images/products/bespoke-4-door-flex-refrigerator.webp",
  }),
  "bespoke-french-door-refrigerator": defineSlot({
    key: "bespoke-french-door-refrigerator",
    path: "/images/products/bespoke-french-door-refrigerator.webp",
    width: 1000,
    height: 1000,
    alt: "Bespoke French Door Refrigerator studio render",
    label: "Bespoke French Door Refrigerator",
    tone: "indigo",
    src: "/images/products/bespoke-french-door-refrigerator.webp",
  }),
  "bespoke-washer-dryer": defineSlot({
    key: "bespoke-washer-dryer",
    path: "/images/products/bespoke-washer-dryer.webp",
    width: 1000,
    height: 564,
    alt: "Bespoke washer-dryer set into a warm stone laundry room with cabinetry and a woven pendant light",
    label: "Bespoke Washer-Dryer",
    tone: "steel",
    src: "/images/products/bespoke-washer-dryer.webp",
  }),
  "windfree-wall-mount-air-conditioner": defineSlot({
    key: "windfree-wall-mount-air-conditioner",
    path: "/images/products/windfree-wall-mount-air-conditioner.webp",
    width: 1000,
    height: 1000,
    alt: "WindFree Wall-Mount Air Conditioner architectural studio render",
    label: "WindFree Wall-Mount Air Conditioner",
    tone: "blue",
    src: "/images/products/windfree-wall-mount-air-conditioner.webp",
  }),
  "galaxy-watch": defineSlot({
    key: "galaxy-watch",
    path: "/images/products/galaxy-watch.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Watch smartwatch studio render",
    label: "Galaxy Watch",
    tone: "slate",
    src: "/images/products/galaxy-watch.webp",
  }),
  "galaxy-watch-ultra": defineSlot({
    key: "galaxy-watch-ultra",
    path: "/images/products/galaxy-watch-ultra.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy Watch Ultra rugged smartwatch studio render",
    label: "Galaxy Watch Ultra",
    tone: "steel",
    src: "/images/products/galaxy-watch-ultra.webp",
  }),
} as const satisfies Record<string, MediaSlot>;

export type ProductMediaKey = keyof typeof productMedia;

export interface HardwareSequenceMedia {
  desktop: { src: string; width: number; height: number };
  ambient: string;
  mobile: { src: string; width: number; height: number };
  alt: string;
}

export const hardwareSequenceMedia = {
  "galaxy-s26-series": {
    desktop: {
      src: "/images/hardware/galaxy-s26-series-pc.jpg",
      width: 1440,
      height: 810,
    },
    ambient: "/images/hardware/galaxy-s26-series-pc-ambient.webp",
    mobile: {
      src: "/images/hardware/galaxy-s26-series-mo.jpg",
      width: 720,
      height: 1120,
    },
    alt: "Galaxy S26 Series with Galaxy AI, showing the Galaxy S26 FE, S26, S26+ and S26 Ultra in mint, silver, blue and violet.",
  },
  "bespoke-ai": {
    desktop: {
      src: "/images/hardware/bespoke-ai-pc.jpg",
      width: 1440,
      height: 810,
    },
    ambient: "/images/hardware/bespoke-ai-pc-ambient.webp",
    mobile: {
      src: "/images/hardware/bespoke-ai-mo.jpg",
      width: 720,
      height: 1120,
    },
    alt: "Bespoke AI home appliances, including a wall-mounted air conditioner, a front-load washer and a refrigerator.",
  },
  "samsung-vision-ai": {
    desktop: {
      src: "/images/hardware/samsung-vision-ai-pc.jpg",
      width: 1440,
      height: 810,
    },
    ambient: "/images/hardware/samsung-vision-ai-pc-ambient.webp",
    mobile: {
      src: "/images/hardware/samsung-vision-ai-mo.jpg",
      width: 720,
      height: 1120,
    },
    alt: "Samsung Vision AI televisions, including Micro RGB, Mini LED, The Movingstyle, The Frame and OLED models.",
  },
} as const satisfies Record<string, HardwareSequenceMedia>;

export type HardwareSequenceMediaKey = keyof typeof hardwareSequenceMedia;

export const promotionalMedia = {
  "galaxy-ai": defineSlot({
    key: "galaxy-ai",
    path: "/images/products/galaxy-z-flip.webp",
    width: 1000,
    height: 1000,
    alt: "Galaxy AI promotional showcase visual",
    label: "Galaxy AI",
    tone: "blue",
    src: "/images/products/galaxy-z-flip.webp",
  }),
  "home-entertainment": defineSlot({
    key: "home-entertainment",
    path: "/images/products/neo-qled.webp",
    width: 1000,
    height: 1000,
    alt: "Home entertainment television promotional visual",
    label: "Home entertainment",
    tone: "indigo",
    src: "/images/products/neo-qled.webp",
  }),
  "intelligent-home-appliances": defineSlot({
    key: "intelligent-home-appliances",
    path: "/images/products/bespoke-4-door-flex-refrigerator.webp",
    width: 1000,
    height: 1000,
    alt: "Intelligent home appliances promotional visual",
    label: "Intelligent home appliances",
    tone: "steel",
    src: "/images/products/bespoke-4-door-flex-refrigerator.webp",
  }),
} as const satisfies Record<string, MediaSlot>;

export type PromotionalMediaKey = keyof typeof promotionalMedia;

/**
 * Optional/reserved brand and hero slots. Components render inline SVG/CSS
 * fallbacks while these have src: null.
 */
export const brandMedia = {
  electronicsVillaMark: defineSlot({
    key: "electronics-villa-mark",
    path: "/images/brand/electronics-villa-mark.webp",
    width: 128,
    height: 128,
    alt: "Electronics Villa logo",
    label: "Electronics Villa logo",
    tone: "blue",
    src: "/images/brand/electronics-villa-mark.webp",
  }),
  samsungWordmark: defineSlot({
    key: "samsung-wordmark",
    path: "/images/brand/samsung-wordmark.svg",
    width: 1200,
    height: 300,
    alt: "Samsung wordmark",
    label: "Samsung wordmark",
    tone: "slate",
    src: null,
  }),
  heroAtmosphere: defineSlot({
    key: "hero-atmosphere",
    path: "/images/hero/atmosphere.webp",
    width: 2400,
    height: 1600,
    alt: "Dark blue atmospheric hero lighting",
    label: "Hero atmosphere",
    tone: "indigo",
    src: null,
  }),
} as const satisfies Record<string, MediaSlot>;

export type BrandMediaKey = keyof typeof brandMedia;

export type MediaKey =
  | ProductMediaKey
  | PromotionalMediaKey
  | BrandMediaKey;

export const mediaSlots: Record<MediaKey, MediaSlot> = {
  ...productMedia,
  ...promotionalMedia,
  ...brandMedia,
};

/** Strip a trailing slash from NEXT_PUBLIC_BASE_PATH. */
export function getBasePath(): string {
  return (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
}

/** Prefix a public path with the configured static-export basePath. */
export function withBasePath(path: string): string {
  const basePath = getBasePath();
  if (!basePath) {
    return path;
  }
  if (!path.startsWith("/")) {
    return `${basePath}/${path}`;
  }
  if (path === basePath || path.startsWith(`${basePath}/`)) {
    return path;
  }
  return `${basePath}${path}`;
}

/**
 * Resolve a slot to a base-pathed URL once configured, or null while the
 * placeholder should render.
 */
export function mediaUrl(slot: MediaSlot): string | null {
  return slot.src ? withBasePath(slot.src) : null;
}

export function ratioLabel(width: number, height: number): string {
  if (width * 10 === height * 16) return "16:10";
  if (width * 3 === height * 4) return "4:3";
  if (width * 2 === height * 3) return "3:2";
  if (width === height) return "1:1";
  if (width === height * 4) return "4:1";

  const gcd = (a: number, b: number): number =>
    b === 0 ? a : gcd(b, a % b);
  const divisor = gcd(width, height);
  return `${Math.round(width / divisor)}:${Math.round(height / divisor)}`;
}

export const PRODUCT_MEDIA_KEYS = Object.keys(productMedia) as ProductMediaKey[];
export const PROMOTIONAL_MEDIA_KEYS = Object.keys(
  promotionalMedia,
) as PromotionalMediaKey[];
