"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { useSpotlight } from "@/components/animations/usePointerEffects";
import { MediaFrame } from "@/components/media/MediaFrame";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { getCategoryLabel } from "@/data/categories";
import { productMedia } from "@/data/media";
import type { Product } from "@/data/products";

export interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { openProduct } = useStorefront();
  const spotlightRef = useSpotlight<HTMLButtonElement>();

  return (
    <motion.button
      ref={spotlightRef}
      type="button"
      data-product-slug={product.slug}
      aria-haspopup="dialog"
      whileTap={{ scale: 0.99 }}
      onClick={(event) => openProduct(product.slug, event.currentTarget)}
      className="group relative block w-full rounded-panel border border-line/70 bg-surface p-3 text-left outline-none transition-[border-color,background-color,box-shadow,transform] duration-300 hover:border-accent-soft/35 hover:bg-elevated/60 hover:shadow-[0_18px_50px_rgba(0,0,0,0.35)] focus-visible:border-accent-soft/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="spotlight-overlay rounded-panel"
      />

      <span className="relative block overflow-hidden rounded-card">
        <MediaFrame
          slot={productMedia[product.mediaKey]}
          aspect="product"
          sizes="(min-width: 1024px) 30vw, (min-width: 440px) 45vw, 92vw"
          className="rounded-card border-line/60"
          imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
        />
        {product.badge ? (
          <span className="absolute right-2.5 top-2.5 rounded-full border border-accent-soft/30 bg-background/80 px-2 py-0.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.16em] text-accent-text backdrop-blur-sm">
            {product.badge}
          </span>
        ) : null}
      </span>

      <span className="relative mt-4 block">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.72rem] uppercase tracking-[0.16em]">
          <span className="text-accent-text">
            {getCategoryLabel(product.categoryId)}
          </span>
          <span className="text-muted transition-colors duration-200 group-hover:text-foreground motion-reduce:transition-none">
            Ask showroom price
          </span>
        </span>

        <span className="mt-1.5 block text-base font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none sm:text-lg">
          {product.name}
        </span>

        <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
          {product.shortDescription}
        </span>

        <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-accent-text">
          View details
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-x-0 motion-reduce:group-focus-visible:translate-y-0"
          />
        </span>
      </span>
    </motion.button>
  );
}
