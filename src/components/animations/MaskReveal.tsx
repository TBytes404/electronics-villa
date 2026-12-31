"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

import { DURATION, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface MaskRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Editorial line-mask reveal: content rises out of an overflow-hidden frame
 * once the frame enters the viewport. We observe the outer, un-clipped frame
 * with useInView — observing the translated inner element would never fire
 * because the overflow clip excludes it from the viewport intersection.
 * Reduced-motion overrides in globals.css (and the <noscript> fallback) force
 * the inner element into its final state.
 */
export function MaskReveal({ children, className, delay = 0 }: MaskRevealProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = useReducedMotion();
  const revealed = inView || prefersReducedMotion;

  return (
    <div
      ref={frameRef}
      className={cn("-mb-[0.14em] overflow-hidden pb-[0.14em]", className)}
    >
      <motion.div
        data-motion-reveal=""
        initial={false}
        animate={{ y: revealed ? "0%" : "108%" }}
        transition={{ duration: DURATION.slow, ease: EASE, delay }}
      >
        {children}
      </motion.div>
    </div>
  );
}
