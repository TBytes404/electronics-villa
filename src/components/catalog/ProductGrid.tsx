"use client";

import { motion, type Variants } from "motion/react";

import { ProductCard } from "@/components/catalog/ProductCard";
import { DURATION, EASE, STAGGER } from "@/lib/motion";
import type { Product } from "@/data/products";

export type ProductGridMode = "initial" | "quick";

const initialGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER.grid,
      delayChildren: 0.04,
    },
  },
};

const initialCardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.base, ease: EASE },
  },
};

const quickGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.025 },
  },
};

const quickCardVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: EASE },
  },
};

export interface ProductGridProps {
  products: readonly Product[];
  mode: ProductGridMode;
}

export function ProductGrid({ products, mode }: ProductGridProps) {
  const isInitial = mode === "initial";

  return (
    <motion.ul
      className="grid grid-cols-1 gap-x-5 gap-y-10 min-[440px]:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12"
      variants={isInitial ? initialGridVariants : quickGridVariants}
      initial="hidden"
      {...(isInitial
        ? {
            whileInView: "visible",
            viewport: { once: true, amount: 0.02 },
          }
        : { animate: "visible" })}
    >
      {products.map((product) => (
        <motion.li
          key={product.slug}
          data-motion-reveal=""
          variants={isInitial ? initialCardVariants : quickCardVariants}
          className="min-w-0"
        >
          <ProductCard product={product} />
        </motion.li>
      ))}
    </motion.ul>
  );
}
