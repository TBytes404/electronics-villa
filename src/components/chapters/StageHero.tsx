"use client";

import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight } from "lucide-react";

import { Magnetic } from "@/components/engine/Magnetic";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { withBasePath } from "@/data/media";
import { EASE } from "@/lib/motion";

/**
 * Full-bleed cinematic Samsung video hero.
 *
 * - Plays /video-1.mp4 muted, looped, edge-to-edge behind matte obsidian
 *   directional scrims so headline contrast remains razor sharp.
 * - Removed the previous 6-stage changing image stack and pinning for a
 *   cleaner, calmer, flagship showroom opening.
 * - Copy focuses clearly on Electronics Villa's Samsung-only product range.
 * - Under prefers-reduced-motion, shows the static poster frame cleanly.
 */
export function StageHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const searchLinkRef = useRef<HTMLButtonElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const { filterAndScroll, openSearch } = useStorefront();

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const videoY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.72], [0, -32]);

  const videoSrc = withBasePath("/video-1.mp4");
  const posterSrc = withBasePath("/images/products/galaxy-z-flip.webp");

  return (
    <section
      id="home"
      ref={heroRef}
      data-stage-hero=""
      className="section-anchor relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden bg-background"
    >
      {/* ── Full-bleed looping Samsung hero video ── */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { y: videoY, scale: videoScale }
        }
        className="pointer-events-none absolute inset-0 -z-10 bg-background will-change-transform"
      >
        <video
          src={videoSrc}
          poster={posterSrc}
          autoPlay={!prefersReducedMotion}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
        />

        {/* Subtle matte obsidian cinema scrims for effortless contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(7,7,9,0.88) 0%, rgba(7,7,9,0.62) 38%, rgba(7,7,9,0.22) 72%, rgba(7,7,9,0.34) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.58) 0%, rgba(7,7,9,0.22) 34%, rgba(7,7,9,0.72) 66%, #070709 94%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.68) 0%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(0deg, #070709 0%, rgba(7,7,9,0.58) 48%, transparent 100%)",
          }}
        />
      </motion.div>

      {/* ── Architectural Editorial Copy ── */}
      <motion.div
        style={
          prefersReducedMotion ? undefined : { opacity: copyOpacity, y: copyY }
        }
        className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-14 pt-36 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24"
      >
        <div className="max-w-5xl">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex items-center gap-3 font-mono text-[0.64rem] font-medium uppercase tracking-[0.26em] text-foreground/85"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[2px] w-7 bg-primary"
            />
            <span>Electronics Villa · Exclusively Samsung</span>
          </motion.p>

          <div className="mt-4 overflow-hidden sm:mt-5">
            <motion.h1
              data-motion-hero=""
              initial={prefersReducedMotion ? false : { y: "105%", opacity: 0.25 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 0.65, ease: EASE, delay: 0.06 }}
              className="stage-wordmark uppercase text-foreground"
            >
              Samsung.
            </motion.h1>
          </div>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.14 }}
            className="mt-5 max-w-[46ch] text-base leading-relaxed text-foreground/85 sm:text-lg"
          >
            Smartphones, televisions, audio, computing, wearables, and home
            appliances — curated exclusively from Samsung.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center gap-6"
          >
            <Magnetic strength={0.18}>
              <a
                href="#products"
                data-stage-explore=""
                onClick={() => filterAndScroll("all")}
                className="group inline-flex min-h-12 items-center gap-3 bg-foreground px-6 py-3 font-mono text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-background transition-colors duration-200 hover:bg-primary hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
              >
                <span>Explore Samsung Lineup</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </a>
            </Magnetic>

            <button
              ref={searchLinkRef}
              type="button"
              onClick={(event) => openSearch(event.currentTarget)}
              className="inline-flex min-h-12 items-center border-b border-white/35 pb-0.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] text-foreground/85 transition-colors hover:border-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none"
            >
              Search catalog
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
