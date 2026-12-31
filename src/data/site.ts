export type SectionId =
  | "home"
  | "brands"
  | "products"
  | "promotions"
  | "about"
  | "contact";

export interface NavItem {
  id: Exclude<SectionId, "promotions">;
  label: string;
  href: `#${string}`;
  sectionId: Exclude<SectionId, "promotions">;
}

export const primaryNav: readonly NavItem[] = [
  { id: "home", label: "Home", href: "#home", sectionId: "home" },
  {
    id: "brands",
    label: "Highlights",
    href: "#brands",
    sectionId: "brands",
  },
  {
    id: "products",
    label: "Products",
    href: "#products",
    sectionId: "products",
  },
  { id: "about", label: "About", href: "#about", sectionId: "about" },
  { id: "contact", label: "Contact", href: "#contact", sectionId: "contact" },
];

export const OBSERVED_SECTION_IDS = [
  "home",
  "brands",
  "products",
  "about",
  "contact",
] as const;

/**
 * Sections that drive the header's active-nav state. Chapters that are not
 * primary nav destinations map onto their nearest nav item.
 */
export const SECTION_NAV_MAP: Readonly<Record<string, NavItem["id"]>> = {
  home: "home",
  brands: "brands",
  "home-atelier": "products",
  runway: "products",
  products: "products",
  about: "about",
  contact: "contact",
};

export interface Chapter {
  id: string;
  number: string;
  label: string;
  href: `#${string}`;
}

export const CHAPTERS: readonly Chapter[] = [
  { id: "home", number: "01", label: "Home", href: "#home" },
  { id: "brands", number: "02", label: "Highlights", href: "#brands" },
  {
    id: "home-atelier",
    number: "03",
    label: "Home Appliances",
    href: "#home-atelier",
  },
  {
    id: "runway",
    number: "04",
    label: "Audio & Computing",
    href: "#runway",
  },
  { id: "products", number: "05", label: "Catalog", href: "#products" },
  { id: "about", number: "06", label: "About", href: "#about" },
  { id: "contact", number: "07", label: "Contact", href: "#contact" },
];

export interface ContactChannel {
  id: string;
  label: string;
  value: string;
  note: string;
  href?: string;
}

export interface SocialLink {
  id: string;
  name: string;
  href: string | null;
  note: string;
}

export const CONTACT_CHANNELS: readonly ContactChannel[] = [
  {
    id: "email",
    label: "Email",
    value: "info@electronicsvilla.com",
    note: "Email our team",
  },
  {
    id: "phone",
    label: "Phone",
    value: "+91 99991 18723",
    note: "Call our showroom",
    href: "tel:+919999118723",
  },
  {
    id: "address",
    label: "Address",
    value:
      "No B5/A, Kanti Nagar Ext Rd, opposite Metro Pillar No P123, Kanti Nagar Extension, Seelampur, Shahdara, New Delhi, Delhi, 110032, India",
    note: "Visit our showroom",
    href: "https://maps.app.goo.gl/c25YsKsDrRchxjxr9",
  },
];

export const SOCIAL_LINKS: readonly SocialLink[] = [
  {
    id: "instagram",
    name: "Instagram",
    href: "https://www.instagram.com/electronicsvilla",
    note: "Showroom updates",
  },
  {
    id: "facebook",
    name: "Facebook",
    href: "https://www.facebook.com/share/1AFh9npzg8/",
    note: "Connect with us",
  },
  {
    id: "threads",
    name: "Threads",
    href: "https://www.threads.com/@electronicsvilla",
    note: "Join the conversation",
  },
  {
    id: "youtube",
    name: "YouTube",
    href: "https://youtube.com/@technicaldemoji",
    note: "Watch product videos",
  },
  {
    id: "whatsapp",
    name: "WhatsApp Channel",
    href: "https://www.whatsapp.com/channel/0029Vb7FvDgBfxo5d21Bz913",
    note: "Get the latest offers",
  },
];

/**
 * Showroom opening hours in India Standard Time, as listed on the showroom's
 * Google Business profile. Monday is closed; Tuesday–Sunday 11:00–20:30.
 */
export type ShowroomHoursRow = { id: string; days: string } & (
  | { closed: true; open?: never; close?: never }
  | { closed?: false; open: string; close: string }
);

export const SHOWROOM_HOURS: readonly ShowroomHoursRow[] = [
  { id: "monday", days: "Monday", closed: true },
  { id: "tuesday-sunday", days: "Tue – Sun", open: "11:00", close: "20:30" },
];

/** Services offered at the showroom, per the showroom's business listing. */
export const SHOWROOM_SERVICES = [
  "Delivery",
  "Contactless delivery",
  "Online booking",
  "In-store collection",
  "In-store shopping",
] as const;

export const siteConfig = {
  brandName: "Electronics Villa",
  tagline: "Powering Your Digital Life",
  showroomLine: "Samsung Authorised Brand Showroom",
  description:
    "Samsung Authorised Brand Showroom in Delhi — explore the latest Samsung smartphones, TVs, laptops, appliances and wearables with exclusive offers and benefits.",
  showroomPromise:
    "Samsung Authorised Brand Showroom — get exclusive offers and benefits on Samsung products, with expert guidance from our team in Delhi.",
  enquiryEmail: "info@electronicsvilla.com",
  phoneDisplay: "+91 99991 18723",
  phoneHref: "tel:+919999118723",
  whatsappNumber: "919999118723",
  directionsUrl: "https://maps.app.goo.gl/c25YsKsDrRchxjxr9",
  copyrightName: "Electronics Villa",
  footerTagline: "Powering Your Digital Life — Samsung Authorised Brand Showroom.",
} as const;
