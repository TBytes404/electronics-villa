"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import {
  ensureGsapScrollTrigger,
  prefersReducedMotion,
} from "@/components/engine/GsapRegistry";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { mediaUrl, productMedia } from "@/data/media";

/**
 * Chapter 03 — The Stone Room (Home Atelier).
 * Hard full-bleed luminance cut from matte obsidian (#070709) to warm
 * architectural stone (#F5F4F1). Automatically flips FloatingPillHeader
 * contrast via data-header-theme="light".
 */
export function HomeAtelierChapter() {
  const sectionRef = useRef<HTMLElement>(null);
  const { filterAndScroll } = useStorefront();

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

    return () => ctx.revert();
  }, []);

  const acSlot = productMedia["windfree-wall-mount-air-conditioner"];
  const fridgeFlex = productMedia["bespoke-4-door-flex-refrigerator"];
  const fridgeFrench = productMedia["bespoke-french-door-refrigerator"];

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
            <p className="flex items-center gap-3 font-mono text-[0.62rem] font-medium uppercase tracking-[0.24em] text-stone-muted">
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-7 bg-primary"
              />
              03 / Home Appliances
            </p>
            <h2
              id="atelier-heading"
              className="mt-5 text-balance text-4xl font-bold leading-[0.95] tracking-[-0.04em] text-stone-ink sm:text-6xl lg:text-[4.5rem]"
            >
              Designed for the rooms you live in.
            </h2>
          </div>

          <div className="lg:col-span-4 lg:col-start-9">
            <p className="text-base leading-relaxed text-stone-muted">
              Climate systems and Bespoke kitchen appliances shown in honest,
              quiet contrast — no dark showroom haze required.
            </p>
            <a
              href="#products"
              onClick={() => filterAndScroll("home-appliances")}
              className="group mt-6 inline-flex min-h-11 items-center gap-3 bg-stone-ink px-6 py-3 font-mono text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-stone-bg transition-colors hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              Explore Home Appliances
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </a>
          </div>
        </div>

        {/* Hero architectural feature — WindFree AC shot on matching stone wall */}
        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-8">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-surface sm:aspect-[16/11]">
              <div data-atelier-parallax="" className="relative h-full w-full">
                {mediaUrl(acSlot) ? (
                  <Image
                    src={mediaUrl(acSlot)!}
                    alt={acSlot.alt}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 62vw, 100vw"
                    className="object-cover"
                  />
                ) : null}
              </div>
            </div>
            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-stone-line pb-4">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-stone-ink">
                WindFree Wall-Mount Air Conditioner
              </h3>
              <span className="font-mono text-[0.6rem] uppercase tracking-[0.2em] text-stone-muted">
                Climate · Price on request
              </span>
            </div>
          </div>

          {/* Stacked refrigerator pair */}
          <div className="flex flex-col gap-10 lg:col-span-4 lg:justify-between">
            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-surface">
                <div
                  data-atelier-parallax=""
                  className="relative h-full w-full"
                >
                  {mediaUrl(fridgeFlex) ? (
                    <Image
                      src={mediaUrl(fridgeFlex)!}
                      alt={fridgeFlex.alt}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </div>
              <div className="mt-3 border-b border-stone-line pb-3">
                <h3 className="text-base font-semibold tracking-[-0.015em] text-stone-ink">
                  Bespoke 4-Door Flex Refrigerator
                </h3>
                <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-stone-muted">
                  Kitchen · Price on request
                </p>
              </div>
            </div>

            <div>
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-surface">
                <div
                  data-atelier-parallax=""
                  className="relative h-full w-full"
                >
                  {mediaUrl(fridgeFrench) ? (
                    <Image
                      src={mediaUrl(fridgeFrench)!}
                      alt={fridgeFrench.alt}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 30vw, 100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </div>
              <div className="mt-3 border-b border-stone-line pb-3">
                <h3 className="text-base font-semibold tracking-[-0.015em] text-stone-ink">
                  Bespoke French Door Refrigerator
                </h3>
                <p className="mt-1 font-mono text-[0.58rem] uppercase tracking-[0.18em] text-stone-muted">
                  Kitchen · Price on request
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
