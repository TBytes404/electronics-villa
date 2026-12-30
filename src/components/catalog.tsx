"use client";

import { useRef, useState } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import type { CatalogProduct, Category, CategoryId } from "@/data/catalog";
import { ProductCard } from "@/components/product-card";
import { ProductDetailDialog } from "@/components/product-detail-dialog";
import { MotionProvider } from "@/lib/motion";

interface CatalogProps {
  products: readonly CatalogProduct[];
  categories: readonly Category[];
}

export function Catalog({ products, categories }: CatalogProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryId | "all">(
    "all",
  );
  const [hasInteracted, setHasInteracted] = useState(false);
  const [selectedProduct, setSelectedProduct] =
    useState<CatalogProduct | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const visibleProducts =
    activeCategory === "all"
      ? products
      : products.filter((product) => product.categoryId === activeCategory);

  const filterOptions = [
    { id: "all" as const, label: "All" },
    ...categories,
  ];

  const indicatorTransition = shouldReduceMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 460, damping: 38 };

  function handleFilterChange(categoryId: CategoryId | "all") {
    if (categoryId === activeCategory) {
      return;
    }
    setActiveCategory(categoryId);
    setHasInteracted(true);
  }

  function handleOpenProduct(
    product: CatalogProduct,
    trigger: HTMLButtonElement,
  ) {
    lastTriggerRef.current = trigger;
    setSelectedProduct(product);
    setDialogOpen(true);
  }

  function handleDialogOpenChange(open: boolean) {
    setDialogOpen(open);
  }

  function handleDialogOpenChangeComplete(open: boolean) {
    if (!open) {
      setSelectedProduct(null);
    }
  }

  return (
    <MotionProvider>
      <section
        id="products"
        aria-labelledby="products-heading"
        className="scroll-mt-24 pb-20 sm:pb-24 lg:pb-28"
      >
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8 lg:px-10">
          <h2 id="products-heading" className="sr-only">
            Explore Samsung Products
          </h2>

          <div
            id="categories"
            className="flex scroll-mt-24 flex-col border-b border-border lg:flex-row lg:items-end lg:justify-between lg:gap-6"
          >
            <LayoutGroup id="catalog-filters">
              <div
                role="group"
                aria-label="Filter products by category"
                className="-mx-1 flex min-w-0 gap-5 overflow-x-auto px-1 pb-px [scrollbar-width:none] lg:flex-1 lg:gap-6 [&::-webkit-scrollbar]:hidden"
              >
                {filterOptions.map((filter) => {
                  const isActive = activeCategory === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => handleFilterChange(filter.id)}
                      className={`relative shrink-0 rounded-sm pb-4 pt-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background ${
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span className="relative z-10">{filter.label}</span>
                      {isActive ? (
                        <motion.span
                          layoutId="category-filter-indicator"
                          transition={indicatorTransition}
                          className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <p
              className="shrink-0 pb-4 pt-1.5 text-sm text-muted-foreground lg:pt-0"
              role="status"
              aria-live="polite"
              aria-atomic="true"
            >
              Showing{" "}
              <span className="font-medium tabular-nums text-foreground">
                {visibleProducts.length}
              </span>{" "}
              of{" "}
              <span className="font-medium tabular-nums text-foreground">
                {products.length}
              </span>{" "}
              products
            </p>
          </div>

          <div
            key={activeCategory}
            className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.slug}
                product={product}
                index={index}
                animateOnMount={hasInteracted}
                onOpen={handleOpenProduct}
              />
            ))}
          </div>
        </div>
      </section>

      <ProductDetailDialog
        product={selectedProduct}
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        onOpenChangeComplete={handleDialogOpenChangeComplete}
        finalFocusRef={lastTriggerRef}
      />
    </MotionProvider>
  );
}
