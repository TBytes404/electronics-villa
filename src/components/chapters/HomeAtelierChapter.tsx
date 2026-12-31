"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import {
  ensureGsapScrollTrigger,
  prefersReducedMotion,
  scheduleScrollRefresh,
} from "@/components/engine/GsapRegistry";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { mediaUrl, productMedia, type ProductMediaKey } from "@/data/media";
import type { ProductSlug } from "@/data/products";
import { cn } from "@/lib/utils";

interface AtelierFeatureProps {
  slug: ProductSlug;
  mediaKey: ProductMediaKey;
  title: string;
  meta: string;
  sizes: string;
  aspectClass: string;
  onOpen: (slug: ProductSlug, opener?: HTMLElement | null) => void;
  compact?: boolean;
}

function AtelierFeature({
  slug,
  mediaKey,
  title,
  meta,
  sizes,
  aspectClass,
  onOpen,
  compact = false,
}: AtelierFeatureProps) {
  const slot = productMedia[mediaKey];
  const src = mediaUrl(slot);

  return (
    <button
      type="button"
      data-atelier-product={slug}
      onClick={(event) => onOpen(slug, event.currentTarget)}
      className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
    >
      <div
        className={cn(
          "relative w-full overflow-hidden bg-stone-surface",
          aspectClass,
        )}
      >
        <div data-atelier-parallax="" className="relative h-full w-full">
          {src ? (
            <Image
              src={src}
              alt={slot.alt}
              fill
              unoptimized
              sizes={sizes}
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100 motion-reduce:group-focus-visible:scale-100"
            />
          ) : null}
        </div>
      </div>
      <div
        className={cn(
          "flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-line pb-4",
          compact ? "mt-3 pb-3" : "mt-4",
        )}
      >
        <h3
          className={cn(
            "font-semibold tracking-[-0.02em] text-stone-ink",
            compact ? "text-base tracking-[-0.015em]" : "text-lg",
          )}
        >
          {title}
        </h3>
        <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-stone-muted">
          {meta}
        </span>
      </div>
      <span
        className={cn(
          "mt-3 inline-flex items-center gap-2 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-stone-ink transition-colors duration-200 group-hover:text-primary motion-reduce:transition-none",
          compact && "mt-2.5",
        )}
      >
        View details
        <ArrowUpRight
          aria-hidden="true"
          className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
        />
      </span>
    </button>
  );
}

/**
 * Chapter 03 — The Stone Room (Home Atelier).
 * Hard full-bleed luminance cut from matte obsidian (#070709) to warm
 * architectural stone (#F5F4F1). Automatically flips FloatingPillHeader
 * contrast via data-header-theme="light". Every plate opens its product
 * dialog, matching the runway and catalog behaviour.
 */
export function HomeAtelierChapter() {
  const sectionRef = useRef<HTMLElement>(null);
  const { filterAndScroll, openProduct } = useStorefront();

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const section = sectionRef.current;
    if (!section) return undefined;

    const gsap = ensureGsapScrollTrigger();
    const ctx = gsap.context(() => {
      const plates = gsap.utils.toArray<HTMLElement>(
        "[data-atelier-parallax]",
        section,
      );
      plates.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -5, scale: 1.06 },
          {
            yPercent: 5,
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
    }, section);

    scheduleScrollRefresh();

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="home-atelier"
      ref={sectionRef}
      data-header-theme="light"
      aria-labelledby="atelier-heading"
      className="relative bg-stone-bg text-stone-ink"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12 lg:py-36">
        {/* Asymmetric intro split */}
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="flex items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.24em] text-stone-muted">
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-7 bg-primary"
              />
              03 / Home Appliances
            </p>
            <MaskReveal className="mt-5">
              <h2
                id="atelier-heading"
                className="text-balance text-4xl font-bold leading-[0.95] tracking-[-0.04em] text-stone-ink sm:text-6xl lg:text-[4.5rem]"
              >
                Designed for the rooms you live in.
              </h2>
            </MaskReveal>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-base leading-relaxed text-stone-muted">
              Climate systems, laundry and Bespoke kitchen appliances shown in
              honest, quiet contrast — no dark showroom haze required.
            </p>
            <a
              href="#products"
              onClick={() => filterAndScroll("home-appliances")}
              className="btn btn-ink group mt-6"
            >
              Explore Home Appliances
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
              />
            </a>
          </div>
        </div>

        {/* Hero architectural feature — WindFree AC shot on matching stone wall */}
        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <AtelierFeature
              slug="windfree-wall-mount-air-conditioner"
              mediaKey="windfree-wall-mount-air-conditioner"
              title="WindFree Wall-Mount Air Conditioner"
              meta="Climate"
              sizes="(min-width: 1024px) 62vw, 100vw"
              aspectClass="aspect-[4/3] sm:aspect-[16/11]"
              onOpen={openProduct}
            />
          </div>

          {/* Stacked refrigerator + laundry pair */}
          <div className="flex flex-col gap-10 lg:col-span-4 lg:justify-between">
            <AtelierFeature
              slug="bespoke-4-door-flex-refrigerator"
              mediaKey="bespoke-4-door-flex-refrigerator"
              title="Bespoke 4-Door Flex Refrigerator"
              meta="Kitchen"
              sizes="(min-width: 1024px) 30vw, 100vw"
              aspectClass="aspect-[4/3]"
              onOpen={openProduct}
              compact
            />
            <AtelierFeature
              slug="bespoke-washer-dryer"
              mediaKey="bespoke-washer-dryer"
              title="Bespoke Washer-Dryer"
              meta="Laundry"
              sizes="(min-width: 1024px) 30vw, 100vw"
              aspectClass="aspect-[4/3]"
              onOpen={openProduct}
              compact
            />
          </div>
        </div>
      </div>
    </section>
  );
}
