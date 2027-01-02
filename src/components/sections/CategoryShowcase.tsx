"use client";

import { ArrowUpRight } from "lucide-react";

import { Reveal } from "@/components/animations/Reveal";
import {
  StaggerContainer,
  StaggerItem,
} from "@/components/animations/StaggerContainer";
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

/**
 * Open gallery category tile: flush edge-to-edge photograph with a hairline
 * caption rail. No outer card frame, no border box, no pointer spotlight.
 */
function CategoryCard({
  item,
  index,
}: {
  item: CategoryShowcaseItem;
  index: number;
}) {
  const { filterAndScroll } = useStorefront();

  return (
    <a
      href="#products"
      data-category-card={item.id}
      onClick={() => filterAndScroll(item.filterId)}
      className="group block h-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <span className="relative block overflow-hidden bg-surface">
        <MediaFrame
          slot={productMedia[item.mediaKey]}
          aspect="product"
          sizes="(min-width: 1024px) 50vw, (min-width: 640px) 46vw, 92vw"
          className="rounded-none border-0"
          imageClassName={MEDIA_HOVER_CLASS}
          placeholderClassName={MEDIA_HOVER_CLASS}
        />
      </span>

      <span className="mt-4 flex flex-1 flex-col border-t border-line/70 pt-3">
        <span className="flex items-center justify-between gap-3 font-mono text-[0.72rem] uppercase tracking-[0.2em]">
          <span className="text-accent-text">Category</span>
          <span className="text-muted">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(categoryShowcase.length).padStart(2, "0")}
          </span>
        </span>
        <h3 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-foreground transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none sm:text-2xl">
          {item.name}
        </h3>
        <span className="mt-1.5 block text-sm leading-relaxed text-muted">
          {item.cue}
        </span>
        <span className="mt-3 inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-foreground/80 transition-colors duration-200 group-hover:text-accent-text group-focus-visible:text-accent-text motion-reduce:transition-none">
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
            01 / Categories
          </p>
          <h2
            id="brands-heading"
            className="mt-5 text-balance text-section font-semibold text-foreground"
          >
            Shop by category
          </h2>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Smartphones, televisions, laptops, audio, tablets, wearables and
            home appliances — pick a category to filter the catalog.
          </p>
        </Reveal>

        <StaggerContainer
          className="mt-10 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-14"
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
