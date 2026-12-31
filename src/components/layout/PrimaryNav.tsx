"use client";

import { LayoutGroup, motion } from "motion/react";

import type { ActiveSectionId } from "@/components/layout/useActiveSection";
import { primaryNav } from "@/data/site";
import { DURATION, EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface PrimaryNavProps {
  activeId: ActiveSectionId | null;
  onNavigate: (id: ActiveSectionId) => void;
}

export function PrimaryNav({ activeId, onNavigate }: PrimaryNavProps) {
  return (
    <nav aria-label="Primary" className="hidden md:block">
      <LayoutGroup id="primary-nav">
        <ul className="flex items-center gap-0.5 lg:gap-1">
          {primaryNav.map((item) => {
            const isActive = activeId === item.id;

            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={() => onNavigate(item.sectionId)}
                  className={cn(
                    "relative inline-flex min-h-9 items-center rounded-pill px-2.5 py-2 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none lg:px-3 lg:text-[0.72rem]",
                    isActive ? "text-foreground" : "text-muted",
                  )}
                >
                  {isActive ? (
                    <motion.span
                      aria-hidden="true"
                      layoutId="primary-nav-active-indicator"
                      transition={{ duration: DURATION.fast, ease: EASE }}
                      className="absolute inset-0 -z-10 rounded-pill border border-accent-soft/30 bg-elevated/80"
                    />
                  ) : null}
                  <span className="relative z-10">{item.label}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
