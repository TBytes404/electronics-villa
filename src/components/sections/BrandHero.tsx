"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { ArrowDown } from "lucide-react";

import {
  usePointerDepth,
} from "@/components/animations/usePointerEffects";
import { MediaFrame } from "@/components/media/MediaFrame";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { brandMedia, mediaUrl, productMedia } from "@/data/media";
import {
  heroBackground,
  heroContainer,
  heroFadeUp,
  heroIdentity,
  heroLighting,
  heroTile,
  heroWordmark,
} from "@/lib/motion";

const PRIMARY_POINTER_STYLE = {
  transform:
    "translate3d(calc(var(--pointer-x, 0) * 6px), calc(var(--pointer-y, 0) * 6px), 0) rotate(calc(var(--pointer-x, 0) * 1deg))",
};

const SECONDARY_POINTER_STYLE = {
  transform:
    "translate3d(calc(var(--pointer-x, 0) * -5px), calc(var(--pointer-y, 0) * 5px), 0) rotate(calc(var(--pointer-x, 0) * -0.8deg))",
};

const LIGHTING_POINTER_STYLE = {
  transform:
    "translate3d(calc(var(--pointer-x, 0) * 8px), calc(var(--pointer-y, 0) * 8px), 0)",
};

export function BrandHero() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pointerRef = usePointerDepth<HTMLDivElement>();
  const prefersReducedMotion = useReducedMotion();
  const { filterAndScroll } = useStorefront();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-12%"],
  );
  const wordmarkY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-18%"],
  );
  const identityY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-8%"],
  );
  const tilePrimaryY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-24%"],
  );
  const tileSecondaryY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-18%"],
  );
  const tileTertiaryY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ["0%", "0%"] : ["0%", "-28%"],
  );

  const atmosphereUrl = mediaUrl(brandMedia.heroAtmosphere);
  const markUrl = mediaUrl(brandMedia.electronicsVillaMark);
  const wordmarkUrl = mediaUrl(brandMedia.samsungWordmark);
  const pointerPrimaryStyle = prefersReducedMotion
    ? undefined
    : PRIMARY_POINTER_STYLE;
  const pointerSecondaryStyle = prefersReducedMotion
    ? undefined
    : SECONDARY_POINTER_STYLE;
  const pointerLightingStyle = prefersReducedMotion
    ? undefined
    : LIGHTING_POINTER_STYLE;

  return (
    <section
      id="home"
      ref={sectionRef}
      className="section-anchor relative isolate min-h-[100svh] overflow-hidden border-b border-line/60 bg-background"
    >
      <motion.div
        ref={pointerRef}
        data-motion-hero=""
        variants={heroContainer}
        initial="hidden"
        animate="visible"
        className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden pb-16 pt-24 sm:pb-20 sm:pt-28 lg:pb-20"
      >
        {/* Background atmosphere fade */}
        <motion.div
          aria-hidden="true"
          data-motion-hero=""
          variants={heroBackground}
          style={{ y: bgY }}
          className="hero-atmosphere pointer-events-none absolute inset-0 -z-10"
        >
          {atmosphereUrl ? (
            <Image
              src={atmosphereUrl}
              alt=""
              fill
              unoptimized
              sizes="100vw"
              className="object-cover opacity-50"
            />
          ) : null}
          <div className="grid-texture absolute inset-0 opacity-45" />
          <div className="noise-texture absolute inset-0 opacity-70" />
          <div
            style={pointerLightingStyle}
            className="absolute -right-24 top-10 size-[26rem] rounded-full bg-primary/10 blur-3xl sm:size-[38rem] lg:-right-10 lg:top-6"
          />
          <div
            style={pointerLightingStyle}
            className="absolute -left-32 bottom-0 size-[20rem] rounded-full bg-accent-soft/[0.06] blur-3xl sm:size-[30rem]"
          />
        </motion.div>

        {/* Vertical hairline guides */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-5 hidden w-px bg-gradient-to-b from-transparent via-line/70 to-transparent lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-5 hidden w-px bg-gradient-to-b from-transparent via-line/50 to-transparent lg:block"
        />

        {/* Lighting detail sweep */}
        <motion.div
          aria-hidden="true"
          data-motion-hero=""
          variants={heroLighting}
          style={{ y: bgY }}
          className="pointer-events-none absolute left-[8%] top-[31%] z-0 hidden items-center gap-2 sm:flex lg:left-[40%]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent-soft shadow-[0_0_18px_rgba(138,180,255,0.8)]" />
          <span className="h-px w-28 bg-gradient-to-r from-accent-soft/70 via-accent-soft/20 to-transparent lg:w-44" />
        </motion.div>

        <div className="shell relative z-10 grid w-full gap-10 lg:grid-cols-12 lg:items-center lg:gap-6">
          <div className="lg:col-span-7">
            <motion.p
              data-motion-hero=""
              variants={heroFadeUp}
              custom={1.28}
              className="eyebrow text-muted"
            >
              <span aria-hidden="true" className="h-px w-6 bg-line" />
              Consumer electronics · Samsung Authorised Brand Showroom
            </motion.p>

            <div className="relative mt-5 sm:mt-6">
              <motion.div
                data-motion-parallax=""
                style={{ y: wordmarkY }}
                className="origin-left"
              >
                <motion.div
                  data-motion-hero=""
                  variants={heroWordmark}
                  className="origin-left"
                >
                  {wordmarkUrl ? (
                    <h1 className="select-none">
                      <Image
                        src={wordmarkUrl}
                        alt="SAMSUNG"
                        width={1200}
                        height={300}
                        unoptimized
                        sizes="(min-width: 1024px) 55vw, 88vw"
                        className="h-auto w-full max-w-[44rem]"
                      />
                    </h1>
                  ) : (
                    <h1 className="select-none text-display font-bold uppercase text-foreground">
                      SAMSUNG
                    </h1>
                  )}
                </motion.div>
              </motion.div>

              <div className="relative z-20 mt-4 sm:absolute sm:-right-1 sm:top-1/2 sm:mt-0 sm:-translate-y-1/2 lg:-right-10">
                <motion.div
                  role="img"
                  aria-label="Electronics Villa identity mark"
                  data-motion-hero=""
                  variants={heroIdentity}
                  style={{ y: identityY }}
                  className="flex size-14 items-center justify-center rounded-full border border-accent-soft/45 bg-surface/90 shadow-[0_0_42px_rgba(47,125,255,0.28)] sm:size-24 lg:size-28"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-1 rounded-full border border-accent-soft/20"
                  />
                  {markUrl ? (
                    <Image
                      src={markUrl}
                      alt=""
                      width={112}
                      height={112}
                      unoptimized
                      className="size-full rounded-full object-cover p-1"
                    />
                  ) : (
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 64 64"
                      className="relative z-10 size-9 sm:size-14 lg:size-16"
                      fill="none"
                    >
                      <path
                        d="M12 20h16v5H18v7h9v5h-9v7h10v5H12V20Z"
                        fill="currentColor"
                        className="text-foreground"
                      />
                      <path
                        d="M36 20h6l5 22 5-22h6L50 49h-7l-7-29Z"
                        fill="currentColor"
                        className="text-accent-text"
                      />
                    </svg>
                  )}
                </motion.div>
              </div>
            </div>

            <motion.p
              data-motion-hero=""
              variants={heroFadeUp}
              custom={1.35}
              className="mt-7 font-mono text-[0.72rem] font-medium uppercase tracking-[0.28em] text-accent-text"
            >
              Electronics Villa
            </motion.p>

            <motion.p
              data-motion-hero=""
              variants={heroFadeUp}
              custom={1.5}
              className="mt-3 max-w-lg text-balance text-2xl font-medium leading-[1.12] tracking-[-0.025em] text-foreground sm:text-3xl lg:text-[2.35rem]"
            >
              Powering Your Digital Life
            </motion.p>

            <motion.div
              data-motion-hero=""
              variants={heroFadeUp}
              custom={1.65}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <a
                href="#products"
                onClick={() => filterAndScroll("all")}
                className="group inline-flex min-h-12 items-center gap-3 rounded-pill border border-foreground/70 px-6 py-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-foreground transition-[background-color,color,border-color] duration-200 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
              >
                Explore Products
                <ArrowDown
                  aria-hidden="true"
                  className="size-3.5 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
                />
              </a>
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-muted">
                Explore our Samsung range in store
              </p>
            </motion.div>
          </div>

          {/* Layered product media composition */}
          <div className="relative mx-auto w-full max-w-[520px] lg:col-span-5 lg:max-w-none">
            <div className="grid grid-cols-12 gap-3 sm:gap-4">
              <motion.div
                data-motion-hero=""
                variants={heroTile}
                custom={1.5}
                className="col-span-8 col-start-5 row-start-1"
              >
                <motion.div data-motion-parallax="" style={{ y: tilePrimaryY }}>
                  <div style={pointerPrimaryStyle} className="media-shadow">
                    <MediaFrame
                      slot={productMedia["galaxy-s-series"]}
                      aspect="product"
                      preload
                      sizes="(min-width: 1024px) 340px, (min-width: 640px) 45vw, 62vw"
                      className="border-accent-soft/25"
                    />
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                data-motion-hero=""
                variants={heroTile}
                custom={1.65}
                className="col-span-5 col-start-1 row-start-2 -mt-6 sm:-mt-10"
              >
                <motion.div data-motion-parallax="" style={{ y: tileSecondaryY }}>
                  <div style={pointerSecondaryStyle} className="media-shadow">
                    <MediaFrame
                      slot={productMedia["galaxy-book-pro"]}
                      aspect="product"
                      sizes="(min-width: 1024px) 220px, (min-width: 640px) 28vw, 40vw"
                      className="border-line/80"
                    />
                  </div>
                </motion.div>
              </motion.div>

              <motion.div
                data-motion-hero=""
                variants={heroTile}
                custom={1.8}
                className="col-span-4 col-start-9 row-start-2 self-end"
              >
                <motion.div data-motion-parallax="" style={{ y: tileTertiaryY }}>
                  <div style={pointerPrimaryStyle} className="media-shadow">
                    <MediaFrame
                      slot={productMedia["galaxy-watch-ultra"]}
                      aspect="product"
                      sizes="(min-width: 1024px) 170px, (min-width: 640px) 20vw, 30vw"
                      className="border-accent-soft/20"
                    />
                  </div>
                </motion.div>
              </motion.div>
            </div>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 rounded-full bg-primary/[0.07] blur-3xl"
            />
          </div>
        </div>

        {/* Scroll cue */}
        <div className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 sm:block">
          <motion.a
            data-motion-hero=""
            variants={heroFadeUp}
            custom={1.9}
            href="#brands"
            aria-label="Scroll to explore the Brands section"
            className="flex flex-col items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft"
          >
            <span className="font-mono text-[0.72rem] uppercase tracking-[0.26em] text-muted">
              Scroll
            </span>
            <span className="relative h-10 w-px bg-gradient-to-b from-line via-line to-transparent">
              <span className="absolute bottom-0 left-1/2 size-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-accent-soft" />
            </span>
          </motion.a>
        </div>
      </motion.div>
    </section>
  );
}
