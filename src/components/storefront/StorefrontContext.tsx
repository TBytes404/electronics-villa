"use client";

import { createContext, useContext } from "react";

import type { FilterId } from "@/data/categories";
import type { Product, ProductSlug } from "@/data/products";
import type { EnquiryReference } from "@/lib/enquiry";

export type OverlayState =
  | { kind: "search"; opener?: HTMLElement | null }
  | { kind: "detail"; slug: ProductSlug; opener?: HTMLElement | null }
  | null;

export interface StorefrontContextValue {
  products: readonly Product[];
  activeCategory: FilterId;
  overlay: OverlayState;
  enquiry: EnquiryReference | null;
  setCategory: (filter: FilterId) => void;
  filterAndScroll: (filter: FilterId) => void;
  openProduct: (slug: ProductSlug, opener?: HTMLElement | null) => void;
  closeDetail: () => void;
  openSearch: (opener?: HTMLElement | null) => void;
  closeSearch: () => void;
  selectSearchResult: (slug: ProductSlug) => void;
  enquire: (slug: ProductSlug, variantLabel?: string, productName?: string) => void;
  clearEnquiry: () => void;
}

export const StorefrontContext = createContext<StorefrontContextValue | null>(
  null,
);

export function useStorefront(): StorefrontContextValue {
  const context = useContext(StorefrontContext);
  if (!context) {
    throw new Error("useStorefront must be used within StorefrontProvider");
  }
  return context;
}
