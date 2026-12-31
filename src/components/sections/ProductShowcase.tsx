"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MessageCircle, Phone } from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import { Reveal } from "@/components/animations/Reveal";
import { CatalogFilter } from "@/components/catalog/CatalogFilter";
import {
  ProductGrid,
  type ProductGridMode,
} from "@/components/catalog/ProductGrid";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { getProductsByCategory, products } from "@/data/products";
import { siteConfig } from "@/data/site";
import { buildWhatsAppHref } from "@/lib/enquiry";
import { EASE } from "@/lib/motion";

export function ProductShowcase() {
  const { activeCategory } = useStorefront();
  const [trackedCategory, setTrackedCategory] = useState(activeCategory);
  const [gridMode, setGridMode] = useState<ProductGridMode>("initial");

  // Switching filters switches from the one-time viewport reveal to an
  // immediate keyed quick transition without waiting for another render.
  if (trackedCategory !== activeCategory) {
    setTrackedCategory(activeCategory);
    setGridMode("quick");
  }

  const visibleProducts = getProductsByCategory(activeCategory);

  return (
    <section
      id="products"
      aria-labelledby="products-heading"
      className="section-anchor border-b border-line/60 bg-background pt-16 pb-20 sm:pt-20 lg:pt-24 lg:pb-28"
    >
      <div className="shell">
        <MaskReveal>
          <p className="eyebrow">
            <span aria-hidden="true" className="h-px w-6 bg-line" />
            05 / Catalog
          </p>
        </MaskReveal>

        <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8">
          <MaskReveal>
            <h2
              id="products-heading"
              className="max-w-2xl text-balance text-section font-semibold text-foreground"
            >
              Explore Samsung Products
            </h2>
          </MaskReveal>

          <div className="flex shrink-0 flex-col gap-3 md:items-end md:pb-1">
            <p className="max-w-sm text-sm leading-relaxed text-muted sm:text-base">
              Discover technology designed around your life.
            </p>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted"
            >
              Showing{" "}
              <span className="text-foreground">{visibleProducts.length}</span>{" "}
              of {products.length} products
            </p>
          </div>
        </div>

        {/* Sticky filter bar — horizontal snap row on mobile, wrapping row on desktop */}
        <div className="sticky top-16 z-30 -mx-5 mt-7 border-y border-line/60 bg-background/92 backdrop-blur-md sm:-mx-8 lg:mx-0 lg:border-x">
          <div className="flex items-center py-2 lg:px-3">
            <CatalogFilter />
          </div>
        </div>

        <div className="mt-7">
          <motion.div
            layout
            transition={{ duration: 0.35, ease: EASE }}
          >
            <ProductGrid
              key={activeCategory}
              products={visibleProducts}
              mode={gridMode}
            />
          </motion.div>
        </div>

        <Reveal className="mt-12 flex flex-col gap-5 border border-line/70 bg-surface/60 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="eyebrow">Need a hand?</p>
            <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
              Can&apos;t find the model you want?
            </h3>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted">
              Tell us what you&apos;re looking for — our showroom team will
              confirm availability, showroom pricing and current offers.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <a
              href={buildWhatsAppHref(null)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-whatsapp"
            >
              <MessageCircle aria-hidden="true" className="size-4" />
              Ask on WhatsApp
            </a>
            <a href={siteConfig.phoneHref} className="btn btn-outline">
              <Phone aria-hidden="true" className="size-4" />
              Call showroom
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
