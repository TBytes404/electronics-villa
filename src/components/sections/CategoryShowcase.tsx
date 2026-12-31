"use client";

import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/StaggerContainer";
import { useSpotlight } from "@/components/animations/usePointerEffects";
import { MediaFrame } from "@/components/media/MediaFrame";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import {
  categoryShowcase,
  type CategoryShowcaseItem,
} from "@/data/categories";
import { productMedia } from "@/data/media";
import { cn } from "@/lib/utils";

const BENTO_SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
  "lg:col-span-6",
  "lg:col-span-6",
];

const MEDIA_HOVER_CLASS =
  "transition-transform duration-500 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100";

function CategoryCard({
  item,
  index,
}: {
  item: CategoryShowcaseItem;
  index: number;
}) {
  const { filterAndScroll } = useStorefront();
  const spotlightRef = useSpotlight<HTMLAnchorElement>();

  return (
    <a
      ref={spotlightRef}
      href="#products"
      data-category-card={item.id}
      onClick={() => filterAndScroll(item.filterId)}
      className="group relative flex h-full flex-col rounded-panel border border-line/70 bg-surface p-3 outline-none transition-[border-color,background-color,box-shadow,transform] duration-300 hover:border-accent-soft/35 hover:bg-elevated/60 hover:shadow-[0_18px_50px_rgba(0,0,0,0.35)] focus-visible:border-accent-soft/50 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-safe:hover:-translate-y-1 motion-safe:focus-visible:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none"
    >
      <span
        aria-hidden="true"
        className="spotlight-overlay overflow-hidden rounded-panel"
      />

      <span className="relative block">
        <MediaFrame
          slot={productMedia[item.mediaKey]}
          aspect="product"
          sizes="(min-width: 1024px) 50vw, (min-width: 640px) 46vw, 92vw"
          imageClassName={MEDIA_HOVER_CLASS}
          placeholderClassName={MEDIA_HOVER_CLASS}
        />
        <span
          aria-hidden="true"
          className="absolute left-3 top-3 hidden font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-muted sm:block"
        >
          {String(index + 1).padStart(2, "0")}
        </span>
      </span>

      <span className="relative mt-4 flex flex-1 flex-col px-1 pb-1">
        <span className="flex items-center justify-between gap-3 font-mono text-[0.72rem] uppercase tracking-[0.2em] text-accent-text">
          <span>Category</span>
          <span className="text-muted">
            {String(index + 1).padStart(2, "0")} / 06
          </span>
        </span>
        <h3 className="mt-2 text-xl font-medium tracking-[-0.02em] text-foreground transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none sm:text-2xl">
          {item.name}
        </h3>
        <span className="mt-2 block text-sm leading-relaxed text-muted">
          {item.cue}
        </span>
        <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-accent-text">
          {item.ctaLabel}
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0 motion-reduce:group-focus-visible:translate-x-0 motion-reduce:group-focus-visible:translate-y-0"
          />
        </span>
      </span>
    </a>
  );
}

export function CategoryShowcase() {
  return (
    <section
      id="brands"
      aria-labelledby="brands-heading"
      className="section-anchor section-space border-b border-line/60 bg-background"
    >
      <div className="shell">
        <Reveal className="max-w-3xl">
          <p className="eyebrow">
            <span aria-hidden="true" className="h-px w-6 bg-line" />
            01 / Brands
          </p>
          <h2
            id="brands-heading"
            className="mt-5 text-balance text-section font-semibold text-foreground"
          >
            Shop by category
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Explore Samsung smartphones, televisions, laptops, audio, tablets
            and home appliances, each curated for everyday life.
          </p>
        </Reveal>

        <StaggerContainer
          className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-6"
          stagger={0.06}
        >
          {categoryShowcase.map((item, index) => (
            <StaggerItem
              key={item.id}
              className={cn("min-w-0", BENTO_SPANS[index] ?? "lg:col-span-6")}
            >
              <CategoryCard item={item} index={index} />
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
