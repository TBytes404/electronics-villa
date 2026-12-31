"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowDown, ArrowRight } from "lucide-react";

import {
  ensureGsapScrollTrigger,
  prefersReducedMotion,
  scheduleScrollRefresh,
} from "@/components/engine/GsapRegistry";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import type { FilterId } from "@/data/categories";
import {
  hardwareSequenceMedia,
  withBasePath,
  type HardwareSequenceMediaKey,
} from "@/data/media";

interface SequenceStep {
  id: string;
  index: string;
  name: string;
  eyebrow: string;
  mediaKey: HardwareSequenceMediaKey;
  filterId: FilterId;
  ctaLabel: string;
  accent: string;
}

const SEQUENCE_STEPS: readonly SequenceStep[] = [
  {
    id: "seq-galaxy-s26",
    index: "01",
    name: "Galaxy S26 Series",
    eyebrow: "Smartphones",
    mediaKey: "galaxy-s26-series",
    filterId: "smartphones",
    ctaLabel: "Browse Smartphones",
    accent: "#7AA8FF",
  },
  {
    id: "seq-bespoke-ai",
    index: "02",
    name: "Bespoke AI",
    eyebrow: "Home Appliances",
    mediaKey: "bespoke-ai",
    filterId: "home-appliances",
    ctaLabel: "Browse Home Appliances",
    accent: "#7AA8FF",
  },
  {
    id: "seq-samsung-vision-ai",
    index: "03",
    name: "Samsung Vision AI",
    eyebrow: "Televisions",
    mediaKey: "samsung-vision-ai",
    filterId: "tvs",
    ctaLabel: "Browse Televisions",
    accent: "#B49CFF",
  },
];

const SEQUENCE_TOTAL = String(SEQUENCE_STEPS.length).padStart(2, "0");

/**
 * Chapter 02 — Full-bleed scroll-driven hardware sequence.
 *
 * - Desktop (>= 1024px): GSAP ScrollTrigger pinned theater with directional
 *   clip-path wipes and synchronized action beats. Campaign artwork supplies
 *   the headline, so the UI only overlays category and CTA controls.
 * - Tablet / Mobile (< 1024px): Non-pinned full-bleed vertical story plates
 *   using portrait artwork, with zero scroll trapping.
 */
export function HardwareSequence() {
  const desktopRef = useRef<HTMLDivElement>(null);
  const { filterAndScroll } = useStorefront();

  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    const gsap = ensureGsapScrollTrigger();

    const mm = gsap.matchMedia();

    // Desktop pinned theater
    mm.add("(min-width: 1024px)", () => {
      const container = desktopRef.current;
      if (!container) return undefined;

      const panels = gsap.utils.toArray<HTMLElement>(
        "[data-seq-panel]",
        container,
      );
      const texts = gsap.utils.toArray<HTMLElement>(
        "[data-seq-text]",
        container,
      );
      const progressBar = container.querySelector<HTMLElement>(
        "[data-seq-progress]",
      );

      // Initial state: first panel & action visible; subsequent panels clipped right
      panels.forEach((panel, i) => {
        gsap.set(panel, {
          clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)",
          scale: i === 0 ? 1 : 1.08,
          zIndex: i + 1,
        });
      });
      texts.forEach((text, i) => {
        gsap.set(text, {
          autoAlpha: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 28,
        });
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: "top top",
          end: `+=${SEQUENCE_STEPS.length * 85}%`,
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      if (progressBar) {
        tl.fromTo(
          progressBar,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", duration: SEQUENCE_STEPS.length - 1 },
          0,
        );
      }

      for (let i = 1; i < SEQUENCE_STEPS.length; i++) {
        const startAt = i - 1;
        tl.to(
          texts[i - 1],
          {
            autoAlpha: 0,
            y: -24,
            duration: 0.35,
            ease: "power2.in",
          },
          startAt + 0.15,
        )
          .to(
            panels[i],
            {
              clipPath: "inset(0% 0% 0% 0%)",
              scale: 1,
              duration: 0.72,
              ease: "power2.inOut",
            },
            startAt + 0.1,
          )
          .to(
            texts[i],
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.42,
              ease: "power2.out",
            },
            startAt + 0.42,
          );
      }

      scheduleScrollRefresh();

      return () => {
        tl.kill();
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  return (
    <section
      id="brands"
      aria-label="Samsung hardware sequence"
      className="section-anchor relative bg-background"
    >
      {/* ── Desktop Pinned Full-Bleed Theater (disabled under reduced motion) ── */}
      <div
        ref={desktopRef}
        className="relative hidden h-[100svh] w-full overflow-hidden border-t border-white/14 bg-[#070709] lg:block motion-reduce:lg:hidden"
      >
        {/* Full-frame campaign artwork stack */}
        <div className="absolute inset-0">
          {SEQUENCE_STEPS.map((step) => {
            const media = hardwareSequenceMedia[step.mediaKey];
            return (
              <div
                key={step.id}
                data-seq-panel=""
                className="absolute inset-0 overflow-hidden bg-[#070709]"
              >
                <Image
                  src={withBasePath(media.ambient)}
                  alt=""
                  aria-hidden="true"
                  fill
                  unoptimized
                  sizes="100vw"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 z-10 bg-white/10"
                />
                <Image
                  src={withBasePath(media.desktop.src)}
                  alt={media.alt}
                  fill
                  loading="eager"
                  unoptimized
                  sizes="100vw"
                  className="z-20 object-contain drop-shadow-[0_18px_50px_rgba(7,7,9,0.18)]"
                />
              </div>
            );
          })}
        </div>

        {/* Bottom-left action beats, kept clear of the baked-in campaign copy */}
        <div className="pointer-events-none absolute inset-0 z-20">
          {SEQUENCE_STEPS.map((step, index) => (
            <div
              key={step.id}
              data-seq-text=""
              className="absolute inset-x-0 bottom-0 flex p-5 sm:p-8 lg:px-12 lg:pb-10"
            >
              <div className="pointer-events-auto flex flex-wrap items-center gap-x-5 gap-y-3 border border-white/15 bg-background/92 px-4 py-3.5 backdrop-blur-md sm:px-5 sm:py-4">
                <div>
                  <p className="flex items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-muted">
                    <span
                      aria-hidden="true"
                      className="inline-block h-[2px] w-7"
                      style={{ backgroundColor: step.accent }}
                    />
                    <span className="text-accent-text">02 / Highlights</span>
                    <span className="tabular-nums text-foreground">
                      {step.index} / {SEQUENCE_TOTAL}
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden items-center gap-1.5 sm:flex"
                    >
                      {SEQUENCE_STEPS.map((dotStep, dotIndex) => (
                        <span
                          key={dotStep.id}
                          className={
                            dotIndex === index
                              ? "block size-1.5 rounded-full bg-accent-text"
                              : "block size-1.5 rounded-full bg-white/25"
                          }
                        />
                      ))}
                    </span>
                  </p>
                  <h2 className="mt-1.5 text-base font-semibold tracking-[-0.01em] text-foreground sm:text-lg">
                    {step.name}
                    <span className="ml-2 font-normal text-muted">
                      · {step.eyebrow}
                    </span>
                  </h2>
                </div>

                <span
                  aria-hidden="true"
                  className="hidden h-9 w-px bg-white/20 sm:block"
                />

                <a
                  href="#products"
                  onClick={() => filterAndScroll(step.filterId)}
                  className="group inline-flex min-h-11 items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
                >
                  {step.ctaLabel}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Scroll affordance for the pinned theater */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 right-12 z-20 hidden items-center gap-2.5 border border-white/15 bg-background/85 px-3.5 py-2 font-mono text-[0.72rem] uppercase tracking-[0.2em] text-foreground backdrop-blur-md xl:flex"
        >
          <span>Keep scrolling</span>
          <ArrowDown className="size-3.5 text-accent-text" />
        </div>

        {/* Hairline scroll progress track */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-30 h-[2px] bg-white/10"
        >
          <div
            data-seq-progress=""
            className="h-full origin-left bg-primary"
          />
        </div>
      </div>

      {/* ── Mobile, Tablet & Reduced-Motion Non-Pinned Story Plates ── */}
      <div className="divide-y divide-white/12 border-t border-white/14 lg:hidden motion-reduce:lg:grid motion-reduce:lg:grid-cols-3 motion-reduce:lg:divide-y-0 motion-reduce:lg:gap-px motion-reduce:lg:bg-white/12">
        {SEQUENCE_STEPS.map((step) => {
          const media = hardwareSequenceMedia[step.mediaKey];
          return (
            <article key={step.id} className="relative bg-background">
              <div className="relative aspect-[9/14] w-full overflow-hidden bg-[#070709] lg:aspect-video">
                <picture className="absolute inset-0 block">
                  <source
                    media="(min-width: 1024px)"
                    srcSet={withBasePath(media.desktop.src)}
                  />
                  <Image
                    src={withBasePath(media.mobile.src)}
                    alt={media.alt}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 33vw, 100vw"
                    className="object-cover"
                  />
                </picture>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-5 py-6 sm:px-8 sm:py-8">
                <div>
                  <p className="flex items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-muted">
                    <span
                      aria-hidden="true"
                      className="inline-block h-[2px] w-6"
                      style={{ backgroundColor: step.accent }}
                    />
                    <span className="text-accent-text">02 / Highlights</span>
                    <span className="tabular-nums text-foreground">
                      {step.index} / {SEQUENCE_TOTAL}
                    </span>
                  </p>
                  <h2 className="mt-2 text-lg font-semibold tracking-[-0.02em] text-foreground">
                    {step.name}
                    <span className="ml-1.5 font-normal text-muted">
                      · {step.eyebrow}
                    </span>
                  </h2>
                </div>
                <a
                  href="#products"
                  onClick={() => filterAndScroll(step.filterId)}
                  className="group inline-flex min-h-11 items-center gap-2 border-b border-white/35 pb-0.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent-text hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
                >
                  {step.ctaLabel}
                  <ArrowRight
                    aria-hidden="true"
                    className="size-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
