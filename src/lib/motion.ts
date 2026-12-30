"use client";

import { createElement, type ReactNode } from "react";
import {
  motion,
  MotionConfig,
  type HTMLMotionProps,
  type Variants,
} from "motion/react";
import { cn } from "@/lib/utils";

export const MOTION_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const MOTION_DURATION = {
  fast: 0.16,
  card: 0.18,
  base: 0.32,
  hero: 0.52,
} as const;

export const MOTION_STAGGER = {
  general: 0.06,
  grid: 0.025,
} as const;

export function MotionProvider({ children }: { children: ReactNode }) {
  return createElement(MotionConfig, { reducedMotion: "user" }, children);
}

export function staggerContainerVariants(
  staggerChildren: number = MOTION_STAGGER.general,
  delayChildren: number = 0,
): Variants {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

export function fadeUpItemVariants(
  distance = 18,
  duration: number = MOTION_DURATION.hero,
): Variants {
  return {
    hidden: { opacity: 0, y: distance },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration,
        ease: MOTION_EASE,
      },
    },
  };
}

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
}: RevealProps) {
  const props: HTMLMotionProps<"div"> & { "data-motion-reveal": string } = {
    "data-motion-reveal": "",
    className: cn(className),
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: {
      duration: MOTION_DURATION.base,
      ease: MOTION_EASE,
      delay,
    },
  };

  return createElement(motion.div, props, children);
}
