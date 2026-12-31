"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { Magnetic } from "@/components/engine/Magnetic";
import { ShowroomStatus } from "@/components/layout/ShowroomStatus";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { withBasePath } from "@/data/media";
import { EASE } from "@/lib/motion";

/**
 * Full-bleed cinematic Samsung video hero.
 *
 * - Plays /video-1.mp4 muted, looped, edge-to-edge behind matte obsidian
 *   directional scrims so headline contrast remains razor sharp.
 * - Pauses while off-screen or when the tab is hidden so the rest of the
 *   page scrolls without a video decoding in the background.
 * - Under prefers-reduced-motion, shows the static poster frame cleanly.
 */
export function StageHero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { filterAndScroll } = useStorefront();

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

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return undefined;

    let inView = true;

    const syncPlayback = () => {
      if (inView && !document.hidden) {
        video.play().catch(() => undefined);
      } else {
        video.pause();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        syncPlayback();
      },
      { threshold: 0.05 },
    );
    observer.observe(video);

    document.addEventListener("visibilitychange", syncPlayback);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [prefersReducedMotion]);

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
          ref={videoRef}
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
              "linear-gradient(90deg, rgba(7,7,9,0.9) 0%, rgba(7,7,9,0.66) 38%, rgba(7,7,9,0.24) 72%, rgba(7,7,9,0.36) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.68) 0%, rgba(7,7,9,0.24) 34%, rgba(7,7,9,0.76) 64%, #070709 94%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.78) 0%, transparent 100%)",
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
        className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-16 pt-36 sm:px-8 sm:pb-20 lg:px-12 lg:pb-24"
      >
        <div className="max-w-5xl">
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="flex items-center gap-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.24em] text-foreground"
          >
            <span
              aria-hidden="true"
              className="inline-block h-[2px] w-7 bg-primary"
            />
            <span>Authorised Brand Showroom · Seelampur, Delhi</span>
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
            className="mt-5 max-w-[48ch] text-base leading-relaxed text-foreground sm:text-lg"
          >
            Smartphones, televisions, audio, computing, wearables and home
            appliances — explore the full Samsung lineup in person, with expert
            guidance and exclusive showroom offers.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Magnetic strength={0.18}>
              <a
                href="#products"
                data-stage-explore=""
                onClick={() => filterAndScroll("all")}
                className="btn btn-solid group"
              >
                <span>Explore Samsung lineup</span>
                <ArrowRight
                  aria-hidden="true"
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                />
              </a>
            </Magnetic>

            <a href="#contact" className="btn btn-outline group">
              <span>Visit showroom</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </a>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
            className="mt-6"
          >
            <ShowroomStatus />
          </motion.div>
        </div>

        {/* Scroll cue */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-9 right-5 hidden flex-col items-center gap-3 sm:flex lg:right-12"
        >
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.26em] text-foreground [writing-mode:vertical-rl]">
            Scroll
          </span>
          <span className="relative block h-12 w-px overflow-hidden bg-white/20">
            <span className="scroll-cue-line absolute inset-0 block bg-accent-text" />
          </span>
        </div>
      </motion.div>
    </section>
  );
}
