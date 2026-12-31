"use client";

import { LayoutGroup, motion } from "motion/react";

import { useStorefront } from "@/components/storefront/StorefrontContext";
import { categoryFilters } from "@/data/categories";
import { DURATION, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export function CatalogFilter() {
  const { activeCategory, setCategory } = useStorefront();

  return (
    <LayoutGroup id="catalog-filters">
      <div
        role="group"
        aria-label="Filter products by category"
        className="no-scrollbar -mx-1 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-1 py-1 lg:flex-wrap lg:overflow-visible"
      >
        {categoryFilters.map((filter) => {
          const isActive = activeCategory === filter.id;

          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                if (!isActive) setCategory(filter.id);
              }}
              className={cn(
                "relative isolate inline-flex min-h-9 shrink-0 items-center justify-center whitespace-nowrap px-3.5 py-2 font-mono text-[0.72rem] font-medium uppercase tracking-[0.16em] transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none",
                isActive ? "text-foreground" : "text-muted",
              )}
            >
              {isActive ? (
                <motion.span
                  aria-hidden="true"
                  layoutId="active-category-indicator"
                  transition={{ duration: DURATION.fast, ease: EASE }}
                  className="absolute inset-0 -z-10 border border-accent-text/40 bg-elevated"
                />
              ) : null}
              <span className="relative z-10">{filter.label}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}
