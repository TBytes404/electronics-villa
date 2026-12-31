"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
let loadListenerBound = false;

export function ensureGsapScrollTrigger(): typeof gsap {
  if (typeof window !== "undefined" && !registered) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return gsap;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Re-measures pinned ScrollTrigger layouts once the browser has laid out the
 * page, fonts are ready and images/hero video have settled. Without this,
 * deep links and late-loading media can land on stale pin offsets.
 */
export function scheduleScrollRefresh(): void {
  if (typeof window === "undefined") return;
  ensureGsapScrollTrigger();

  const run = () => ScrollTrigger.refresh();

  window.requestAnimationFrame(() => window.requestAnimationFrame(run));

  if (document.fonts?.ready) {
    document.fonts.ready.then(run).catch(() => undefined);
  }

  if (!loadListenerBound) {
    loadListenerBound = true;
    window.addEventListener("load", run, { once: true });
  }

  window.setTimeout(run, 600);
}

export { gsap, ScrollTrigger };
