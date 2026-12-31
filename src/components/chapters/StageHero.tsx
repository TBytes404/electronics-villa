"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowRight, ArrowUpRight } from "lucide-react";

import { StageDock } from "@/components/chapters/StageDock";
import {
  ensureGsapScrollTrigger,
  prefersReducedMotion as checkReducedMotion,
  ScrollTrigger,
} from "@/components/engine/GsapRegistry";
import { Magnetic } from "@/components/engine/Magnetic";
import { ShowroomStatus } from "@/components/layout/ShowroomStatus";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { mediaUrl, productMedia, withBasePath } from "@/data/media";
import { stageSlides, type StageSlide } from "@/data/stage";
import { EASE } from "@/lib/motion";

interface StageMediaProps {
  slide: StageSlide;
  imgSrc: string | null;
  imgAlt: string;
  prefersReducedMotion: boolean | null;
}

/**
 * Full-bleed slide media: a looping muted video when the slide defines
 * `videoSrc` (using the product image as poster / reduced-motion fallback),
 * otherwise the existing full-bleed product photograph.
 */
function StageMedia({
  slide,
  imgSrc,
  imgAlt,
  prefersReducedMotion,
}: StageMediaProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const useVideo = Boolean(slide.videoSrc) && !prefersReducedMotion;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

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
    syncPlayback();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
      video.pause();
    };
  }, [slide.videoSrc]);

  if (useVideo && slide.videoSrc) {
    return (
      <video
        ref={videoRef}
        src={withBasePath(slide.videoSrc)}
        poster={imgSrc ?? undefined}
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        className="h-full w-full scale-[1.04] object-cover"
        style={{
          objectPosition: slide.objectPosition ?? "50% 50%",
        }}
      />
    );
  }

  return (
    <div className="relative h-full w-full scale-[1.04]">
      {imgSrc ? (
        <Image
          src={imgSrc}
          alt={imgAlt}
          fill
          unoptimized
          preload
          sizes="100vw"
          style={{
            objectPosition: slide.objectPosition ?? "50% 50%",
          }}
          className="object-cover"
        />
      ) : null}
    </div>
  );
}

/**
 * Full-bleed architectural showroom hero (Phase 2R + scroll-driven 6-stage pin).
 *
 * - Desktop (>= 1024px, motion enabled): GSAP ScrollTrigger pins #home and
 *   advances through all 6 categories (01 Mobile -> 06 Home) as the visitor
 *   scrolls down. Clicking a bottom index item scrolls straight to that slide's
 *   exact progress position so scroll state and active tab stay synchronized.
 * - Tablet / Mobile (< 1024px) & reduced-motion: Non-pinned hero with direct
 *   click, keyboard ArrowLeft/ArrowRight, and horizontal touch swipe.
 * - Slides with a `videoSrc` play a muted looping video full-bleed; the rest
 *   render their product image. Only the mounted slide's media is loaded.
 */
export function StageHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const prefersReducedMotion = useReducedMotion();
  const { filterAndScroll } = useStorefront();

  const heroRef = useRef<HTMLElement | null>(null);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef(0);
  const touchStartXRef = useRef<number | null>(null);

  const activeSlide = stageSlides[activeIndex];
  const slot = productMedia[activeSlide.mediaKey];
  const imgSrc = mediaUrl(slot);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  // Subtle 1–2% media pan on fine pointers
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const panX = useSpring(useTransform(rawX, [-1, 1], [-14, 14]), {
    stiffness: 90,
    damping: 22,
  });
  const panY = useSpring(useTransform(rawY, [-1, 1], [-8, 8]), {
    stiffness: 90,
    damping: 22,
  });

  // Scroll-driven 6-stage pinning on desktop (>= 1024px)
  useEffect(() => {
    if (checkReducedMotion()) return undefined;
    const section = heroRef.current;
    if (!section) return undefined;

    const gsap = ensureGsapScrollTrigger();
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const total = stageSlides.length;

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => `+=${(total - 1) * Math.round(window.innerHeight * 0.78)}`,
        pin: true,
        scrub: 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const next = Math.min(
            total - 1,
            Math.max(0, Math.round(self.progress * (total - 1))),
          );
          if (next !== activeIndexRef.current) {
            setDirection(next > activeIndexRef.current ? 1 : -1);
            activeIndexRef.current = next;
            setActiveIndex(next);
          }
        },
      });

      triggerRef.current = st;

      return () => {
        triggerRef.current = null;
        st.kill();
      };
    });

    return () => {
      triggerRef.current = null;
      mm.revert();
    };
  }, []);

  const handleSelect = useCallback((nextIndex: number) => {
    if (nextIndex === activeIndexRef.current) return;
    setDirection(nextIndex > activeIndexRef.current ? 1 : -1);
    activeIndexRef.current = nextIndex;
    setActiveIndex(nextIndex);

    // If hero ScrollTrigger pin is active on desktop, sync scroll position
    const st = triggerRef.current;
    if (st) {
      const fraction = nextIndex / (stageSlides.length - 1);
      const targetY = st.start + fraction * (st.end - st.start);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  }, []);

  const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (prefersReducedMotion || event.pointerType === "touch") return;
    if (
      typeof window !== "undefined" &&
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    rawX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    rawY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    const startX = touchStartXRef.current;
    const endX = event.changedTouches[0]?.clientX ?? null;
    touchStartXRef.current = null;
    if (startX === null || endX === null) return;
    const delta = endX - startX;
    if (Math.abs(delta) < 48) return;
    const next =
      delta < 0
        ? (activeIndexRef.current + 1) % stageSlides.length
        : (activeIndexRef.current - 1 + stageSlides.length) %
          stageSlides.length;
    setDirection(delta < 0 ? 1 : -1);
    activeIndexRef.current = next;
    setActiveIndex(next);
  };

  return (
    <section
      id="home"
      ref={heroRef}
      data-stage-hero=""
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="section-anchor relative isolate flex min-h-[100svh] flex-col justify-end overflow-x-clip bg-background"
      style={{ touchAction: "pan-y" }}
    >
      {/* ── Full-bleed edge-to-edge media (unboxed) ── */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden bg-background">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeSlide.id}
            data-stage-product={activeSlide.id}
            data-stage-media={activeSlide.videoSrc ? "video" : "image"}
            initial={
              prefersReducedMotion
                ? false
                : {
                    clipPath:
                      direction > 0
                        ? "inset(0 0 0 100%)"
                        : "inset(0 100% 0 0)",
                    scale: 1.07,
                    opacity: 0.7,
                  }
            }
            animate={{
              clipPath: "inset(0 0 0 0)",
              scale: 1.02,
              opacity: 1,
            }}
            exit={
              prefersReducedMotion
                ? undefined
                : {
                    opacity: 0.25,
                    scale: 1.01,
                  }
            }
            transition={
              prefersReducedMotion
                ? { duration: 0 }
                : { duration: 0.62, ease: EASE }
            }
            className="absolute inset-0 lg:left-[26%]"
          >
            <motion.div
              style={prefersReducedMotion ? undefined : { x: panX, y: panY }}
              className="relative h-full w-full"
            >
              <StageMedia
                slide={activeSlide}
                imgSrc={imgSrc}
                imgAlt={slot.alt}
                prefersReducedMotion={prefersReducedMotion}
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {/* Crisp directional fades uniting editorial column & bottom bar */}
        <div
          aria-hidden="true"
          className="absolute inset-0 hidden lg:block"
          style={{
            background:
              "linear-gradient(90deg, #070709 0%, #070709 27%, rgba(7,7,9,0.82) 40%, rgba(7,7,9,0.18) 62%, rgba(7,7,9,0.12) 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 lg:hidden"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.6) 0%, rgba(7,7,9,0.12) 28%, rgba(7,7,9,0.62) 52%, #070709 82%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.72) 0%, transparent 100%)",
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-44"
          style={{
            background:
              "linear-gradient(0deg, #070709 0%, rgba(7,7,9,0.68) 45%, transparent 100%)",
          }}
        />
      </div>

      {/* ── Architectural Editorial Content ── */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-48 sm:px-8 sm:pb-14 lg:px-12 lg:pb-16 lg:pt-28">
        <div className="max-w-2xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={`meta-${activeSlide.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: EASE }}
              className="flex items-center gap-3 font-mono text-[0.64rem] font-medium uppercase tracking-[0.24em] text-foreground/80"
            >
              <span
                aria-hidden="true"
                className="inline-block h-[2px] w-7"
                style={{ backgroundColor: activeSlide.accentHex }}
              />
              <span className="tabular-nums">
                {activeSlide.index} / {String(stageSlides.length).padStart(2, "0")}
              </span>
              <span aria-hidden="true" className="text-muted">
                —
              </span>
              <span>{activeSlide.label}</span>
            </motion.p>
          </AnimatePresence>

          {/* Primary H1 Display Wordmark */}
          <div className="mt-4 overflow-hidden sm:mt-5">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h1
                key={`word-${activeSlide.id}`}
                data-motion-hero=""
                initial={
                  prefersReducedMotion
                    ? false
                    : {
                        y: direction > 0 ? "105%" : "-105%",
                        opacity: 0.3,
                      }
                }
                animate={{ y: "0%", opacity: 1 }}
                exit={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: direction > 0 ? "-105%" : "105%",
                        opacity: 0.2,
                      }
                }
                transition={{ duration: 0.44, ease: EASE }}
                className="stage-wordmark uppercase text-foreground"
              >
                {activeSlide.wordmark}
              </motion.h1>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.p
              key={`desc-${activeSlide.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: EASE, delay: 0.03 }}
              className="mt-5 max-w-[44ch] text-base leading-relaxed text-foreground/85 sm:text-lg"
            >
              {activeSlide.description}
            </motion.p>
          </AnimatePresence>

          {/* Sharp rectilinear actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic strength={0.18}>
              <a
                href="#products"
                data-stage-explore=""
                onClick={() => filterAndScroll(activeSlide.filterId)}
                className="btn btn-solid group"
              >
                <span>{activeSlide.ctaLabel}</span>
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
          </div>

          <div className="mt-6">
            <ShowroomStatus />
          </div>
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
      </div>

      {/* ── Architectural Full-Width Category Index Bar ── */}
      <StageDock
        slides={stageSlides}
        activeIndex={activeIndex}
        onSelect={handleSelect}
      />
    </section>
  );
}
