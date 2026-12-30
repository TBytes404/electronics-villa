import type { ProductCategoryId } from "@/data/categories";
import type { PromotionalMediaKey } from "@/data/media";

export interface Promotion {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  mediaKey: PromotionalMediaKey;
  ctaLabel: string;
  targetFilter: ProductCategoryId;
}

export const promotions: readonly Promotion[] = [
  {
    id: "galaxy-ai",
    eyebrow: "01 / Galaxy AI",
    title: "Experience Galaxy AI",
    description:
      "Discover how Galaxy AI brings smarter everyday experiences to the latest Galaxy smartphones, from effortless photo editing to instant translation.",
    mediaKey: "galaxy-ai",
    ctaLabel: "Explore Smartphones",
    targetFilter: "smartphones",
  },
  {
    id: "home-entertainment",
    eyebrow: "02 / Home Entertainment",
    title: "Upgrade your home entertainment",
    description:
      "Turn your living room into a home cinema with Samsung Neo QLED and OLED televisions, crafted for stunning picture quality and immersive sound.",
    mediaKey: "home-entertainment",
    ctaLabel: "Explore TVs",
    targetFilter: "tvs",
  },
  {
    id: "intelligent-home-appliances",
    eyebrow: "03 / Intelligent Home",
    title: "Discover intelligent home appliances",
    description:
      "Upgrade your home with smart Bespoke refrigerators, laundry care and climate solutions designed for modern living, with exclusive offers available in store.",
    mediaKey: "intelligent-home-appliances",
    ctaLabel: "Explore Home Appliances",
    targetFilter: "home-appliances",
  },
];
