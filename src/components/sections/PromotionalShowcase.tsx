"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import { MediaFrame } from "@/components/media/MediaFrame";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { promotionalMedia } from "@/data/media";
import { promotions, type Promotion } from "@/data/promotions";
import { DURATION, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

const PLACEMENT_CLASS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-10 lg:col-start-2",
];

function PromoBanner({
  promo,
  index,
}: {
  promo: Promotion;
  index: number;
}) {
  const { filterAndScroll } = useStorefront();
  const mediaWrapperRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: mediaWrapperRef,
    offset: ["start end", "end start"],
  });

  const mediaY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["-4%", "4%"],
  );

  return (
    <motion.article
      data-motion-reveal=""
      data-promo-id={promo.id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: DURATION.base,
        ease: EASE,
        delay: index === 2 ? 0.05 : index * 0.04,
      }}
      className={cn(
        "group relative flex min-w-0 flex-col rounded-panel border border-line/70 bg-surface p-2 transition-[border-color,background-color] duration-300 hover:border-accent-soft/30 hover:bg-elevated/50 motion-reduce:transition-none sm:p-3",
        PLACEMENT_CLASS[index] ?? "lg:col-span-12",
      )}
    >
      <div
        ref={mediaWrapperRef}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-card border border-line/60 bg-background"
      >
        <motion.div
          data-motion-parallax=""
          style={{ y: mediaY }}
          className="absolute inset-x-0 -bottom-[6%] -top-[6%]"
        >
          <MediaFrame
            slot={promotionalMedia[promo.mediaKey]}
            aspect="promo"
            placeholderVariant="overlay"
            sizes="(min-width: 1024px) 64vw, 94vw"
            className="aspect-auto h-full w-full rounded-none border-0"
            imageClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            placeholderClassName="transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </motion.div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-background/95 via-background/45 to-transparent"
        />

        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-line/70 bg-background/70 px-2.5 py-1 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-muted backdrop-blur-sm">
          Samsung Showroom
        </span>
      </div>

      <div className="relative z-10 mx-3 -mt-14 flex flex-1 flex-col rounded-panel border border-line/80 bg-background/95 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.32)] backdrop-blur-md sm:mx-5 sm:-mt-20 sm:p-6 lg:p-7">
        <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-accent-text">
          {promo.eyebrow}
        </p>
        <h3 className="mt-3 text-balance text-2xl font-semibold leading-[1.08] tracking-[-0.03em] text-foreground sm:text-3xl">
          {promo.title}
        </h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-[0.95rem]">
          {promo.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#products"
            data-promo-cta={promo.id}
            onClick={() => filterAndScroll(promo.targetFilter)}
            className="group/cta inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-[background-color,color] duration-200 hover:bg-accent-soft hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
          >
            {promo.ctaLabel}
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-200 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover/cta:translate-x-0 motion-reduce:group-hover/cta:translate-y-0"
            />
          </a>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted">
            Exclusive offers in store
          </span>
        </div>
      </div>
    </motion.article>
  );
}

export function PromotionalShowcase() {
  return (
    <section
      id="promotions"
      aria-labelledby="promotions-heading"
      className="section-anchor section-space promo-atmosphere relative overflow-hidden border-b border-line/60 bg-background"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-50"
      >
        <div className="grid-texture absolute inset-0" />
      </div>

      <div className="shell relative">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">
            <span aria-hidden="true" className="h-px w-6 bg-line" />
            03 / Promotions
          </p>
          <h2
            id="promotions-heading"
            className="mt-5 text-balance text-section font-semibold text-foreground"
          >
            Stories from the showroom floor
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Discover the latest Samsung highlights, from Galaxy AI to home
            entertainment and intelligent appliances.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12 lg:gap-7">
          {promotions.map((promo, index) => (
            <PromoBanner key={promo.id} promo={promo} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
