"use client";

import { useEffect } from "react";

import {
  ensureGsapScrollTrigger,
  ScrollTrigger,
} from "@/components/engine/GsapRegistry";

const PINNED_SECTION_IDS = new Set(["brands", "runway"]);

/**
 * Keeps deep links honest around pinned GSAP chapters. After ScrollTrigger
 * creates its pin spacers, pinned targets are aligned to their true start;
 * regular sections keep native `scroll-margin-top` behaviour.
 */
export function HashScrollSync() {
  useEffect(() => {
    ensureGsapScrollTrigger();

    const sync = () => {
      ScrollTrigger.refresh();

      const id = decodeURIComponent(window.location.hash.replace(/^#/, ""));
      if (!id || !PINNED_SECTION_IDS.has(id)) return;

      const element = document.getElementById(id);
      if (!element) return;

      const top = element.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, Math.max(0, top));
    };

    const frame = window.requestAnimationFrame(() =>
      window.requestAnimationFrame(sync),
    );
    const timer = window.setTimeout(sync, 700);

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
