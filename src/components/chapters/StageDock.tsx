"use client";

import { useRef } from "react";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";

import type { StageSlide } from "@/data/stage";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface StageDockProps {
  slides: readonly StageSlide[];
  activeIndex: number;
  onSelect: (index: number) => void;
}

/**
 * Full-width architectural bottom category index strip.
 * Zero rounded pill bubbles — crisp 1px top rule and a surgical 2px
 * animated accent indicator aligned to the active category.
 */
export function StageDock({ slides, activeIndex, onSelect }: StageDockProps) {
  const prefersReducedMotion = useReducedMotion();
  const activeSlide = slides[activeIndex];
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      const next = (activeIndex + 1) % slides.length;
      onSelect(next);
      itemRefs.current[next]?.focus({ preventScroll: true });
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      const next = (activeIndex - 1 + slides.length) % slides.length;
      onSelect(next);
      itemRefs.current[next]?.focus({ preventScroll: true });
    }
  };

  return (
    <div className="relative z-30 w-full border-t border-white/14 bg-background/85 backdrop-blur-sm">
      <LayoutGroup id="stage-index-bar">
        <div
          role="group"
          aria-label="Showroom categories"
          onKeyDown={handleKeyDown}
          className="no-scrollbar mx-auto flex w-full max-w-[1440px] overflow-x-auto px-5 sm:px-8 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-12"
        >
          {slides.map((slide, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={slide.id}
                ref={(el) => {
                  itemRefs.current[index] = el;
                }}
                type="button"
                data-stage-pill={slide.id}
                aria-pressed={isActive}
                onClick={() => onSelect(index)}
                className={cn(
                  "group relative flex min-h-14 shrink-0 items-center gap-3 whitespace-nowrap pr-7 text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none lg:min-h-[4.25rem] lg:pr-4",
                  isActive
                    ? "text-foreground"
                    : "text-muted hover:text-foreground",
                )}
              >
                {isActive ? (
                  <motion.span
                    aria-hidden="true"
                    layoutId="stage-index-active-rule"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { duration: 0.36, ease: EASE }
                    }
                    className="absolute inset-x-0 -top-px h-[2px]"
                    style={{ backgroundColor: slide.accentHex }}
                  />
                ) : null}

                <span
                  className="font-mono text-[0.72rem] tabular-nums tracking-[0.14em] transition-colors"
                  style={{ color: isActive ? slide.accentHex : undefined }}
                >
                  {slide.index}
                </span>
                <span className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em]">
                  {slide.label}
                </span>
              </button>
            );
          })}
        </div>
      </LayoutGroup>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        Showing {activeSlide.label}: {activeSlide.description}
      </p>
    </div>
  );
}
