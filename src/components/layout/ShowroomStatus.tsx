"use client";

import { useEffect, useState } from "react";

import { getShowroomStatus, type ShowroomStatus as Status } from "@/lib/hours";
import { cn } from "@/lib/utils";

export interface ShowroomStatusProps {
  className?: string;
  tone?: "dark" | "light";
}

/**
 * Live open/closed pill for the showroom, evaluated in IST and refreshed once
 * a minute. Renders a neutral placeholder until mounted to avoid hydration
 * mismatches in the static export.
 */
export function ShowroomStatus({ className, tone = "dark" }: ShowroomStatusProps) {
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const update = () => setStatus(getShowroomStatus());
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const isOpen = status?.open ?? false;

  return (
    <span
      data-showroom-status=""
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[0.72rem] uppercase tracking-[0.16em]",
        tone === "light" ? "text-stone-muted" : "text-muted",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex size-1.5 shrink-0 rounded-full",
          isOpen ? "bg-emerald-400" : "bg-muted/70",
        )}
      >
        {isOpen ? (
          <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/60 motion-reduce:hidden" />
        ) : null}
      </span>
      <span>{status ? status.label : "Showroom hours"}</span>
    </span>
  );
}
