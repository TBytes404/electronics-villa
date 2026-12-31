"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { OBSERVED_SECTION_IDS, SECTION_NAV_MAP } from "@/data/site";

export type ActiveSectionId = (typeof OBSERVED_SECTION_IDS)[number];

/**
 * Observes every chapter through a narrow band around the upper-middle of the
 * viewport and maps it onto its primary nav item. Non-nav chapters (Home
 * Appliances, Audio & Computing) keep the Products item highlighted, so the
 * header never shows a stale or missing active state.
 */
export function useActiveSection() {
  const [activeId, setActiveId] = useState<ActiveSectionId | null>("home");
  const visibleRef = useRef<Set<ActiveSectionId>>(new Set());

  useEffect(() => {
    const visible = new Set<ActiveSectionId>();
    visibleRef.current = visible;

    if (typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const navId = SECTION_NAV_MAP[entry.target.id];
          if (!navId) continue;
          if (entry.isIntersecting) {
            visible.add(navId);
          } else {
            visible.delete(navId);
          }
        }
        const next =
          OBSERVED_SECTION_IDS.find((id) => visible.has(id)) ?? null;
        setActiveId(next);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );

    for (const id of Object.keys(SECTION_NAV_MAP)) {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  const setActiveManually = useCallback((id: ActiveSectionId) => {
    visibleRef.current = new Set<ActiveSectionId>([id]);
    setActiveId(id);
  }, []);

  return [activeId, setActiveManually] as const;
}
