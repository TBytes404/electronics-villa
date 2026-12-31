import type { FilterId } from "@/data/categories";
import type { ProductMediaKey } from "@/data/media";

export interface StageSlide {
  id: string;
  index: string;
  label: string;
  /** Monumental tight-grotesk display wordmark. */
  wordmark: string;
  /** Direct, honest retail description — no generic AI marketing fluff. */
  description: string;
  /** Product media slot rendered full-bleed without rounded card framing. */
  mediaKey: ProductMediaKey;
  /**
   * Optional looping background video for this stage. When present, it
   * replaces the still image as the full-bleed slide media; the product media
   * slot above doubles as the video poster / fallback frame.
   */
  videoSrc?: string;
  /** Target filter applied when clicking the primary CTA. */
  filterId: FilterId;
  ctaLabel: string;
  /** Surgical accent color used only on the 2px active hairline and index tick. */
  accentHex: string;
  /** Optional subtle object-position tuning for full-bleed framing. */
  objectPosition?: string;
}

export const stageSlides: readonly StageSlide[] = [
  {
    id: "mobile",
    index: "01",
    label: "Mobile",
    wordmark: "GALAXY",
    description:
      "Flagship smartphones and foldables. Browse the current range or request pricing.",
    mediaKey: "galaxy-z-flip",
    videoSrc: "/video-1.mp4",
    filterId: "smartphones",
    ctaLabel: "Explore Smartphones",
    accentHex: "#1B64F2",
    objectPosition: "52% 46%",
  },
  {
    id: "vision",
    index: "02",
    label: "TVs",
    wordmark: "VISION",
    description:
      "Large-format screens built for living rooms. Neo QLED and OLED models available on enquiry.",
    mediaKey: "neo-qled",
    filterId: "tvs",
    ctaLabel: "Explore Televisions",
    accentHex: "#6D28D9",
    objectPosition: "50% 48%",
  },
  {
    id: "sound",
    index: "03",
    label: "Audio",
    wordmark: "SOUND",
    description:
      "Wireless earbuds, soundbars, and freestanding audio towers for home and travel.",
    mediaKey: "galaxy-buds",
    filterId: "audio",
    ctaLabel: "Explore Audio",
    accentHex: "#1B64F2",
    objectPosition: "52% 50%",
  },
  {
    id: "studio",
    index: "04",
    label: "Computing",
    wordmark: "STUDIO",
    description:
      "Galaxy Book laptops and Galaxy Tab slates for everyday work and study.",
    mediaKey: "galaxy-book-pro",
    filterId: "laptops",
    ctaLabel: "Explore Laptops",
    accentHex: "#1B64F2",
    objectPosition: "52% 52%",
  },
  {
    id: "pulse",
    index: "05",
    label: "Wearables",
    wordmark: "PULSE",
    description:
      "Galaxy Watch smartwatches built for daily tracking and outdoor use.",
    mediaKey: "galaxy-watch-ultra",
    filterId: "wearables",
    ctaLabel: "Explore Wearables",
    accentHex: "#1B64F2",
    objectPosition: "54% 48%",
  },
  {
    id: "living",
    index: "06",
    label: "Home",
    wordmark: "LIVING",
    description:
      "Bespoke refrigerators and climate systems sized for modern kitchens and interiors.",
    mediaKey: "bespoke-4-door-flex-refrigerator",
    filterId: "home-appliances",
    ctaLabel: "Explore Home Appliances",
    accentHex: "#1B64F2",
    objectPosition: "52% 48%",
  },
];
