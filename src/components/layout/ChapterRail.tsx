"use client";

import { useEffect, useState } from "react";

import { CHAPTERS } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Desktop chapter rail: a quiet vertical index on the right edge that tracks
 * the active chapter and reveals its label on hover/focus. Hidden below xl so
 * it never competes with content on smaller screens.
 */
export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>("home");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        }
        const next = CHAPTERS.find((chapter) => visible.has(chapter.id));
        if (next) setActiveId(next.id);
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );

    for (const chapter of CHAPTERS) {
      const element = document.getElementById(chapter.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <nav
      aria-label="Page chapters"
      className="fixed right-3 top-1/2 z-30 hidden -translate-y-1/2 xl:block"
    >
      <ol className="flex flex-col items-end gap-3">
        {CHAPTERS.map((chapter) => {
          const isActive = chapter.id === activeId;

          return (
            <li key={chapter.id} className="relative flex justify-end">
              <a
                href={chapter.href}
                aria-current={isActive ? "location" : undefined}
                aria-label={`${chapter.number} — ${chapter.label}`}
                className="group flex h-5 items-center justify-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-text"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute right-8 top-1/2 flex -translate-y-1/2 items-center gap-2 whitespace-nowrap border border-line/70 bg-background/95 px-2.5 py-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] shadow-lg shadow-black/40 backdrop-blur-md opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none",
                    isActive ? "text-foreground" : "text-muted",
                  )}
                >
                  <span className="tabular-nums text-accent-text">
                    {chapter.number}
                  </span>
                  {chapter.label}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "block h-[2px] mix-blend-difference transition-[width,background-color] duration-300 motion-reduce:transition-none",
                    isActive
                      ? "w-7 bg-white"
                      : "w-3 bg-white/40 group-hover:w-5 group-hover:bg-white/70",
                  )}
                />
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
