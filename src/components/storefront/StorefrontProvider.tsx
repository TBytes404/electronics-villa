"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";

import { MotionProvider } from "@/components/animations/MotionProvider";
import { CartDialog } from "@/components/cart/CartDialog";
import { CartProvider } from "@/components/cart/CartContext";
import { ProductDetailDialog } from "@/components/catalog/ProductDetailDialog";
import { SearchDialog } from "@/components/layout/SearchDialog";
import {
  StorefrontContext,
  type OverlayState,
  type StorefrontContextValue,
} from "@/components/storefront/StorefrontContext";
import type { FilterId } from "@/data/categories";
import type { Product, ProductSlug } from "@/data/products";
import type { EnquiryReference } from "@/lib/enquiry";

export interface StorefrontProviderProps {
  products: readonly Product[];
  children: ReactNode;
}

export function StorefrontProvider({ products, children }: StorefrontProviderProps) {
  const [activeCategory, setActiveCategory] = useState<FilterId>("all");
  const [overlay, setOverlay] = useState<OverlayState>(null);
  const [enquiry, setEnquiry] = useState<EnquiryReference | null>(null);

  const pendingDetailSlugRef = useRef<ProductSlug | null>(null);
  const pendingContactScrollRef = useRef(false);

  const setCategory = useCallback((filter: FilterId) => {
    setActiveCategory(filter);
  }, []);

  const filterAndScroll = useCallback((filter: FilterId) => {
    setActiveCategory(filter);
  }, []);

  const openProduct = useCallback(
    (slug: ProductSlug, opener?: HTMLElement | null) => {
      pendingDetailSlugRef.current = null;
      setOverlay({ kind: "detail", slug, opener: opener ?? null });
    },
    [],
  );

  const closeDetail = useCallback(() => {
    setOverlay((current) =>
      current?.kind === "detail" ? null : current,
    );
  }, []);

  const openSearch = useCallback((opener?: HTMLElement | null) => {
    pendingDetailSlugRef.current = null;
    setOverlay({ kind: "search", opener: opener ?? null });
  }, []);

  const closeSearch = useCallback(() => {
    pendingDetailSlugRef.current = null;
    setOverlay((current) => (current?.kind === "search" ? null : current));
  }, []);

  const selectSearchResult = useCallback((slug: ProductSlug) => {
    pendingDetailSlugRef.current = slug;
    setOverlay((current) => (current?.kind === "search" ? null : current));
  }, []);

  const handleSearchClosed = useCallback(() => {
    const pendingSlug = pendingDetailSlugRef.current;
    if (pendingSlug) {
      pendingDetailSlugRef.current = null;
      setOverlay({ kind: "detail", slug: pendingSlug, opener: null });
    }
  }, []);

  const enquire = useCallback(
    (slug: ProductSlug, variantLabel?: string, productName?: string) => {
      setEnquiry({
        productSlug: slug,
        ...(variantLabel ? { variantLabel } : {}),
        ...(productName ? { productName } : {}),
      });
      pendingContactScrollRef.current = true;
      setOverlay(null);
    },
    [],
  );

  const clearEnquiry = useCallback(() => {
    setEnquiry(null);
  }, []);

  const handleDetailClosed = useCallback(() => {
    if (!pendingContactScrollRef.current) return;
    pendingContactScrollRef.current = false;

    const contact = document.getElementById("contact");
    if (contact) {
      contact.scrollIntoView({ behavior: "auto", block: "start" });
      if (window.location.hash !== "#contact") {
        window.history.replaceState(null, "", "#contact");
      }
    }
    document
      .getElementById("contact-heading")
      ?.focus({ preventScroll: true });
  }, []);

  const value = useMemo<StorefrontContextValue>(
    () => ({
      products,
      activeCategory,
      overlay,
      enquiry,
      setCategory,
      filterAndScroll,
      openProduct,
      closeDetail,
      openSearch,
      closeSearch,
      selectSearchResult,
      enquire,
      clearEnquiry,
    }),
    [
      products,
      activeCategory,
      overlay,
      enquiry,
      setCategory,
      filterAndScroll,
      openProduct,
      closeDetail,
      openSearch,
      closeSearch,
      selectSearchResult,
      enquire,
      clearEnquiry,
    ],
  );

  return (
    <StorefrontContext.Provider value={value}>
      <CartProvider>
        <MotionProvider>
          {children}
          <SearchDialog onClosed={handleSearchClosed} />
          <ProductDetailDialog onClosed={handleDetailClosed} />
          <CartDialog />
        </MotionProvider>
      </CartProvider>
    </StorefrontContext.Provider>
  );
}
