"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

import {
  ensureGsapScrollTrigger,
  prefersReducedMotion,
} from "@/components/engine/GsapRegistry";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import type { FilterId } from "@/data/categories";
import { mediaUrl, productMedia, type ProductMediaKey } from "@/data/media";

interface SequenceStep {
  id: string;
  index: string;
  eyebrow: string;
  title: string;
  description: string;
  mediaKey: ProductMediaKey;
  filterId: FilterId;
  ctaLabel: string;
  accent: string;
}

const SEQUENCE_STEPS: readonly SequenceStep[] = [
  {
    id: "seq-mobile",
    index: "01",
    eyebrow: "Smartphones",
    title: "Built for the pocket.",
    description:
      "Flat titanium edges, crisp cameras, and everyday durability across the Galaxy S lineup.",
    mediaKey: "galaxy-s-series",
    filterId: "smartphones",
    ctaLabel: "Browse Smartphones",
    accent: "#1B64F2",
  },
  {
    id: "seq-foldable",
    index: "02",
    eyebrow: "Foldables",
    title: "Hinge meets display.",
    description:
      "Compact Z Flip geometry that opens into a full screen when you need the room.",
    mediaKey: "galaxy-z-flip",
    filterId: "smartphones",
    ctaLabel: "Browse Foldables",
    accent: "#6D28D9",
  },
  {
    id: "seq-laptop",
    index: "03",
    eyebrow: "Computing",
    title: "Light enough to carry daily.",
    description:
      "Galaxy Book notebooks designed for clean desks, meetings, and travel without bulk.",
    mediaKey: "galaxy-book-pro",
    filterId: "laptops",
    ctaLabel: "Browse Laptops",
    accent: "#1B64F2",
  },
  {
    id: "seq-cinema",
    index: "04",
    eyebrow: "Televisions",
    title: "Full wall cinema.",
    description:
      "Large-format Neo QLED and OLED screens paired with minimal bezels and room-filling sound.",
    mediaKey: "neo-qled",
    filterId: "tvs",
    ctaLabel: "Browse Televisions",
    accent: "#6D28D9",
  },
];

/**
 * Chapter 02 — Full-bleed scroll-driven hardware sequence.
 *
 * - Desktop (>= 1024px): GSAP ScrollTrigger pinned theater with directional
 *   clip-path wipes, subtle photo zoom-out, and synchronized text beats.
 * - Tablet / Mobile (< 1024px): Non-pinned full-bleed vertical story plates
 *   with scrubbed scroll-linked parallax and zero scroll trapping.
 */
export function HardwareSequence() {
  const desktopRef = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLDivElement>(null);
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

      // Initial state: first panel & text visible; subsequent panels clipped right
      panels.forEach((panel, i) => {
        gsap.set(panel, {
          clipPath: i === 0 ? "inset(0% 0% 0% 0%)" : "inset(0% 0% 0% 100%)",
          scale: i === 0 ? 1 : 1.08,
          zIndex: i + 1,
        });
      });
      texts.forEach((text, i) => {
        gsap.set(text, {
          opacity: i === 0 ? 1 : 0,
          y: i === 0 ? 0 : 28,
          pointerEvents: i === 0 ? "auto" : "none",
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
            opacity: 0,
            y: -24,
            duration: 0.35,
            ease: "power2.in",
            pointerEvents: "none",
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
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: "power2.out",
              pointerEvents: "auto",
            },
            startAt + 0.42,
          );
      }

      return () => {
        tl.kill();
      };
    });

    // Mobile & tablet non-pinned vertical scroll-scrubbed plates
    mm.add("(max-width: 1023px)", () => {
      const container = mobileRef.current;
      if (!container) return undefined;

      const imgs = gsap.utils.toArray<HTMLElement>(
        "[data-mobile-seq-img]",
        container,
      );
      imgs.forEach((img) => {
        gsap.fromTo(
          img,
          { scale: 1.08, yPercent: -4 },
          {
            scale: 1.0,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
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
        className="relative hidden h-[100svh] w-full overflow-hidden border-t border-white/14 bg-background lg:block motion-reduce:lg:hidden"
      >
        {/* Right/full-bleed photography stack */}
        <div className="absolute inset-0">
          {SEQUENCE_STEPS.map((step) => {
            const slot = productMedia[step.mediaKey];
            const src = mediaUrl(slot);
            return (
              <div
                key={step.id}
                data-seq-panel=""
                className="absolute inset-0 bg-background"
              >
                <div className="relative h-full w-full lg:left-[28%] lg:w-[72%]">
                  {src ? (
                    <Image
                      src={src}
                      alt={slot.alt}
                      fill
                      unoptimized
                      sizes="72vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(90deg, #070709 0%, #070709 28%, rgba(7,7,9,0.72) 42%, rgba(7,7,9,0.12) 68%, rgba(7,7,9,0.18) 100%)",
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Left synchronized architectural copy column */}
        <div className="relative z-20 mx-auto flex h-full w-full max-w-[1440px] items-center px-12">
          <div className="relative h-72 w-full max-w-md">
            {SEQUENCE_STEPS.map((step) => (
              <div
                key={step.id}
                data-seq-text=""
                className="absolute inset-0 flex flex-col justify-center"
              >
                <p className="flex items-center gap-3 font-mono text-[0.64rem] font-medium uppercase tracking-[0.24em] text-muted">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[2px] w-7"
                    style={{ backgroundColor: step.accent }}
                  />
                  <span className="tabular-nums text-foreground">
                    {step.index} / 04
                  </span>
                  <span>{step.eyebrow}</span>
                </p>

                <h2 className="mt-5 text-balance text-5xl font-bold leading-[0.95] tracking-[-0.04em] text-foreground xl:text-[3.6rem]">
                  {step.title}
                </h2>

                <p className="mt-5 max-w-[38ch] text-base leading-relaxed text-foreground/80">
                  {step.description}
                </p>

                <div className="mt-8">
                  <a
                    href="#products"
                    onClick={() => filterAndScroll(step.filterId)}
                    className="group inline-flex min-h-11 items-center gap-3 border-b border-white/40 pb-1 font-mono text-[0.64rem] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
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

      {/* ── Mobile, Tablet & Reduced-Motion Non-Pinned Vertical Story Plates ── */}
      <div
        ref={mobileRef}
        className="divide-y divide-white/12 border-t border-white/14 lg:hidden motion-reduce:lg:grid motion-reduce:lg:grid-cols-2 motion-reduce:lg:divide-y-0 motion-reduce:lg:gap-px motion-reduce:lg:bg-white/12"
      >
        {SEQUENCE_STEPS.map((step) => {
          const slot = productMedia[step.mediaKey];
          const src = mediaUrl(slot);
          return (
            <article key={step.id} className="relative bg-background">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0a0b0d]">
                <div
                  data-mobile-seq-img=""
                  className="relative h-full w-full"
                >
                  {src ? (
                    <Image
                      src={src}
                      alt={slot.alt}
                      fill
                      unoptimized
                      sizes="100vw"
                      className="object-cover"
                    />
                  ) : null}
                </div>
              </div>
              <div className="px-5 py-8 sm:px-8 sm:py-10">
                <p className="flex items-center gap-3 font-mono text-[0.6rem] font-medium uppercase tracking-[0.22em] text-muted">
                  <span
                    aria-hidden="true"
                    className="inline-block h-[2px] w-6"
                    style={{ backgroundColor: step.accent }}
                  />
                  <span className="tabular-nums text-foreground">
                    {step.index} / 04
                  </span>
                  <span>{step.eyebrow}</span>
                </p>
                <h2 className="mt-3 text-3xl font-bold leading-[1.02] tracking-[-0.035em] text-foreground sm:text-4xl">
                  {step.title}
                </h2>
                <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-foreground/80 sm:text-base">
                  {step.description}
                </p>
                <a
                  href="#products"
                  onClick={() => filterAndScroll(step.filterId)}
                  className="mt-5 inline-flex items-center gap-2 border-b border-white/35 pb-0.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.18em] text-foreground"
                >
                  {step.ctaLabel}
                  <ArrowRight aria-hidden="true" className="size-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
