"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { MaskReveal } from "@/components/animations/MaskReveal";
import {
  ensureGsapScrollTrigger,
  prefersReducedMotion,
  scheduleScrollRefresh,
} from "@/components/engine/GsapRegistry";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import type { FilterId } from "@/data/categories";
import { mediaUrl, productMedia, type ProductMediaKey } from "@/data/media";
import { cn } from "@/lib/utils";

interface RunwayItem {
  id: string;
  index: string;
  category: string;
  name: string;
  mediaKey: ProductMediaKey;
  filterId: FilterId;
}

const RUNWAY_ITEMS: readonly RunwayItem[] = [
  {
    id: "rw-buds",
    index: "01",
    category: "Audio",
    name: "Galaxy Buds",
    mediaKey: "galaxy-buds",
    filterId: "audio",
  },
  {
    id: "rw-soundbar",
    index: "02",
    category: "Audio",
    name: "Q-Series Soundbar",
    mediaKey: "q-series-soundbar",
    filterId: "audio",
  },
  {
    id: "rw-tower",
    index: "03",
    category: "Audio",
    name: "Sound Tower",
    mediaKey: "sound-tower",
    filterId: "audio",
  },
  {
    id: "rw-tab",
    index: "04",
    category: "Tablets",
    name: "Galaxy Tab",
    mediaKey: "galaxy-tab",
    filterId: "tablets",
  },
  {
    id: "rw-book360",
    index: "05",
    category: "Laptops",
    name: "Galaxy Book 360",
    mediaKey: "galaxy-book-360",
    filterId: "laptops",
  },
  {
    id: "rw-watch",
    index: "06",
    category: "Wearables",
    name: "Galaxy Watch Ultra",
    mediaKey: "galaxy-watch-ultra",
    filterId: "wearables",
  },
];

/**
 * Chapter 04 — Audio, Tablets & Personal Gear Runway.
 * - Desktop (>= 1024px): Horizontal GSAP ScrollTrigger filmstrip.
 * - Tablet & Mobile (< 1024px): Native scroll-snap swipe gallery with live
 *   hairline progress rule.
 */
export function ShowroomRunway() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const snapRef = useRef<HTMLDivElement>(null);
  const [mobileProgress, setMobileProgress] = useState(0);
  const { filterAndScroll } = useStorefront();

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    const gsap = ensureGsapScrollTrigger();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const getDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 96);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.max(600, getDistance())}`,
          pin: true,
          scrub: 0.75,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      scheduleScrollRefresh();

      return () => {
        tween.kill();
      };
    });

    return () => mm.revert();
  }, []);

  const handleMobileScroll = () => {
    const el = snapRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setMobileProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollLeft / max)) : 0);
  };

  return (
    <section
      id="runway"
      ref={sectionRef}
      aria-labelledby="runway-heading"
      className="relative overflow-x-clip bg-background py-20 text-foreground lg:flex lg:h-[100svh] lg:flex-col lg:justify-center lg:py-0"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 sm:px-8 lg:mb-10 lg:flex-row lg:items-end lg:justify-between lg:px-12">
        <div>
          <p className="flex items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.24em] text-muted">
            <span
              aria-hidden="true"
              className="inline-block h-[2px] w-7 bg-accent-text"
            />
            04 / Audio & Computing
          </p>
          <MaskReveal className="mt-4">
            <h2
              id="runway-heading"
              className="text-3xl font-bold tracking-[-0.035em] text-foreground sm:text-5xl"
            >
              Sound, slate, and wrist.
            </h2>
          </MaskReveal>
        </div>

        <p className="max-w-sm text-sm leading-relaxed text-muted">
          Scroll sideways through the expanded Audio, Tablet, Laptop, and
          Wearables lineup.
        </p>
      </div>

      {/* Desktop horizontal ScrollTrigger filmstrip (hidden under reduced motion) */}
      <div className="hidden lg:block lg:overflow-hidden motion-reduce:lg:hidden">
        <div
          ref={trackRef}
          className="flex w-max items-end gap-8 pl-12 pr-24"
        >
          {RUNWAY_ITEMS.map((item, idx) => {
            const slot = productMedia[item.mediaKey];
            const src = mediaUrl(slot);
            const tall = idx % 2 === 0;
            return (
              <a
                key={item.id}
                href="#products"
                onClick={() => filterAndScroll(item.filterId)}
                className="group block shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                style={{ width: tall ? "25rem" : "29rem" }}
              >
                <div
                  className="relative w-full overflow-hidden bg-surface"
                  style={{ aspectRatio: tall ? "4 / 4" : "5 / 4" }}
                >
                  {src ? (
                    <Image
                      src={src}
                      alt={slot.alt}
                      fill
                      unoptimized
                      sizes="32vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  ) : null}
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-white/14 pt-3">
                  <div>
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-muted">
                      <span className="tabular-nums text-accent-text">
                        {item.index}
                      </span>{" "}
                      · {item.category}
                    </p>
                    <p className="mt-1 text-lg font-semibold tracking-[-0.02em] text-foreground transition-colors group-hover:text-white">
                      {item.name}
                    </p>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                  />
                </div>
              </a>
            );
          })}
          <RunwayEndCard className="hidden h-[22rem] w-[22rem] lg:flex" />
        </div>
      </div>

      {/* Mobile, tablet & reduced-motion native snap-scroll runway */}
      <div className="mt-10 lg:hidden motion-reduce:lg:block">
        <div
          ref={snapRef}
          onScroll={handleMobileScroll}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 scroll-px-5 overflow-x-auto px-5 sm:scroll-px-8 sm:px-8"
        >
          {RUNWAY_ITEMS.map((item) => {
            const slot = productMedia[item.mediaKey];
            const src = mediaUrl(slot);
            return (
              <a
                key={item.id}
                href="#products"
                onClick={() => filterAndScroll(item.filterId)}
                className="w-[78vw] max-w-[340px] shrink-0 snap-start sm:w-[46vw]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-surface">
                  {src ? (
                    <Image
                      src={src}
                      alt={slot.alt}
                      fill
                      unoptimized
                      sizes="78vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="mt-3 flex items-baseline justify-between border-t border-white/14 pt-3">
                  <div>
                    <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-muted">
                      <span className="tabular-nums text-accent-text">
                        {item.index}
                      </span>{" "}
                      · {item.category}
                    </p>
                    <p className="mt-0.5 text-base font-semibold text-foreground">
                      {item.name}
                    </p>
                  </div>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 shrink-0 text-muted"
                  />
                </div>
              </a>
            );
          })}
          <RunwayEndCard className="flex w-[78vw] max-w-[340px] shrink-0 snap-start flex-col justify-between sm:w-[46vw] lg:hidden" />
        </div>

        <div className="mx-5 mt-6 h-[2px] bg-white/12 sm:mx-8">
          <div
            className="h-full origin-left bg-accent-text transition-transform duration-150"
            style={{ transform: `scaleX(${Math.max(0.16, mobileProgress)})` }}
          />
        </div>
      </div>
    </section>
  );
}

function RunwayEndCard({ className }: { className?: string }) {
  const { filterAndScroll } = useStorefront();

  return (
    <a
      href="#products"
      onClick={() => filterAndScroll("all")}
      className={cn(
        "group flex-col justify-between border border-line/70 bg-surface p-5 transition-colors duration-200 hover:border-accent-text/50 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text motion-reduce:transition-none sm:p-6",
        className,
      )}
    >
      <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
        05 / Catalog
      </p>
      <div>
        <p className="text-2xl font-bold leading-[0.98] tracking-[-0.035em] text-foreground sm:text-3xl">
          Explore the full lineup.
        </p>
        <p className="mt-3 max-w-[30ch] text-sm leading-relaxed text-muted">
          Samsung products across seven categories — filter, compare and ask
          for showroom pricing.
        </p>
        <span className="mt-6 inline-flex items-center gap-2 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors group-hover:text-accent-text">
          Browse all products
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
          />
        </span>
      </div>
    </a>
  );
}
