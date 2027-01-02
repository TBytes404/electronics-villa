"use client";

import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { MediaFrame } from "@/components/media/MediaFrame";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { getCategoryLabel } from "@/data/categories";
import { productMedia } from "@/data/media";
import type { Product } from "@/data/products";

export interface ProductCardProps {
  product: Product;
}

/**
 * Open gallery tile: flush edge-to-edge thumbnail and a hairline caption rule.
 * No outer card frame, no border, no pointer spotlight.
 */
export function ProductCard({ product }: ProductCardProps) {
  const { openProduct } = useStorefront();

  return (
    <motion.button
      type="button"
      data-product-slug={product.slug}
      aria-haspopup="dialog"
      whileTap={{ scale: 0.995 }}
      onClick={(event) => openProduct(product.slug, event.currentTarget)}
      className="group relative block w-full text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span className="relative block overflow-hidden bg-surface">
        <MediaFrame
          slot={productMedia[product.mediaKey]}
          aspect="product"
          sizes="(min-width: 1024px) 30vw, (min-width: 440px) 45vw, 92vw"
          className="rounded-none border-0"
          imageClassName="transition-transform duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
        />
        {product.badge ? (
          <span className="absolute right-0 top-0 bg-background/90 px-2.5 py-1 font-mono text-[0.68rem] font-medium uppercase tracking-[0.18em] text-accent-text backdrop-blur-sm">
            {product.badge}
          </span>
        ) : null}
      </span>

      <span className="relative mt-4 block border-t border-line/70 pt-3">
        <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 font-mono text-[0.72rem] uppercase tracking-[0.16em]">
          <span className="text-accent-text">
            {getCategoryLabel(product.categoryId)}
          </span>
          <span className="text-muted">{product.priceLabel}</span>
        </span>

        <span className="mt-1.5 block text-base font-medium leading-snug tracking-[-0.01em] text-foreground transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none sm:text-lg">
          {product.name}
        </span>

        <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-muted">
          {product.shortDescription}
        </span>

        <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-foreground/80 transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none">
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
