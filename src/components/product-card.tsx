"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import type { CatalogProduct } from "@/data/catalog";
import { formatPrice } from "@/data/catalog";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";

interface ProductCardProps {
  product: CatalogProduct;
  index: number;
  animateOnMount: boolean;
  onOpen: (product: CatalogProduct, trigger: HTMLButtonElement) => void;
}

export function ProductCard({
  product,
  index,
  animateOnMount,
  onOpen,
}: ProductCardProps) {
  const shouldReduceMotion = useReducedMotion();
  const animateFilterChange = animateOnMount && !shouldReduceMotion;
  const transition = {
    duration: animateFilterChange ? MOTION_DURATION.card : 0,
    ease: MOTION_EASE,
    delay: animateFilterChange ? Math.min(index, 6) * 0.025 : 0,
  };

  return (
    <motion.button
      type="button"
      initial={animateFilterChange ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.997 }}
      transition={transition}
      onClick={(event) => onOpen(product, event.currentTarget)}
      aria-label={`View details for ${product.name}`}
      className="group flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] bg-[#f4f4f5] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
    >
      <span className="relative block aspect-square w-full overflow-hidden bg-[#14171d]">
        <Image
          src={product.image}
          alt={product.alt}
          fill
          sizes="(min-width: 1024px) 31vw, (min-width: 640px) 46vw, 92vw"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] group-focus-visible:scale-[1.03] motion-reduce:transform-none motion-reduce:transition-none"
        />
        <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-black/80 via-black/30 to-transparent px-5 pb-5 pt-16 sm:px-6 sm:pb-6 sm:pt-20">
          <span className="block line-clamp-2 text-xl font-semibold leading-tight tracking-[-0.025em] text-white sm:text-2xl">
            {product.name}
          </span>
        </span>
      </span>

      <span className="flex flex-1 flex-col gap-4 p-5 sm:p-6">
        <span className="line-clamp-2 text-sm leading-6 text-muted-foreground">
          {product.description}
        </span>

        <span className="mt-auto flex items-end justify-between gap-4">
          <span className="flex min-w-0 flex-col">
            <span className="text-xl font-bold tracking-[-0.02em] tabular-nums text-foreground">
              {formatPrice(product.price, product.currency)}
            </span>
            <span className="mt-1 text-xs leading-5 text-muted-foreground">
              {product.mrp !== undefined ? (
                <>MRP {formatPrice(product.mrp, product.currency)} · </>
              ) : null}
              Demo product
            </span>
          </span>

          <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-colors group-hover:bg-neutral-800">
            View details
          </span>
        </span>
      </span>
    </motion.button>
  );
}
