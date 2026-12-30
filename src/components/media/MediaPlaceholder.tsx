import { ImageIcon } from "lucide-react";

import { ratioLabel, type MediaSlot } from "@/data/media";
import { cn } from "@/lib/utils";

export type MediaPlaceholderVariant = "default" | "overlay";

export interface MediaPlaceholderProps {
  slot: MediaSlot;
  compact?: boolean;
  variant?: MediaPlaceholderVariant;
  className?: string;
}

/**
 * Deliberately art-directed placeholder for an unconfigured media slot.
 * Renders no <img> and issues no network request for a missing file.
 */
export function MediaPlaceholder({
  slot,
  compact = false,
  variant = "default",
  className,
}: MediaPlaceholderProps) {
  const ratio = ratioLabel(slot.width, slot.height);
  const isOverlay = variant === "overlay";

  return (
    <div
      role="img"
      aria-label={`${slot.label}, image available on request`}
      data-tone={slot.tone}
      data-media-placeholder=""
      data-slot-key={slot.key}
      className={cn("media-placeholder", className)}
    >
      <span aria-hidden="true" className="placeholder-contours" />

      <span
        aria-hidden="true"
        className={cn(
          "absolute border-accent-soft/30",
          compact
            ? "left-1.5 top-1.5 size-3 border-l border-t"
            : "left-3 top-3 size-4 border-l border-t",
        )}
      />
      <span
        aria-hidden="true"
        className={cn(
          "absolute border-accent-soft/20",
          compact
            ? "bottom-1.5 right-1.5 size-3 border-b border-r"
            : "bottom-3 right-3 size-4 border-b border-r",
        )}
      />

      <div
        className={cn(
          "relative z-10 flex items-start justify-between gap-2",
          compact ? "p-2" : "p-3 sm:p-4",
        )}
      >
        <span
          className={cn(
            "inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-line/80 bg-background/55 font-mono uppercase text-muted backdrop-blur-sm",
            compact
              ? "px-1.5 py-0.5 text-[0.46rem] tracking-[0.12em]"
              : "px-2 py-1 text-[0.55rem] tracking-[0.16em]",
          )}
        >
          <ImageIcon
            aria-hidden="true"
            className={compact ? "size-2.5" : "size-3"}
          />
          {compact ? "View" : "Image coming soon"}
          {isOverlay ? (
            <span className="truncate text-foreground/80">
              · {slot.label} · {slot.width}×{slot.height} · {ratio}
            </span>
          ) : null}
        </span>
        {!isOverlay ? (
          <span
            className={cn(
              "shrink-0 rounded-full border border-line/60 bg-background/40 px-1.5 py-0.5 font-mono text-muted backdrop-blur-sm",
              compact ? "text-[0.45rem]" : "text-[0.55rem]",
            )}
          >
            {ratio}
          </span>
        ) : null}
      </div>

      {!isOverlay ? (
        <div
          className={cn(
            "relative z-10 flex flex-col",
            compact ? "gap-0.5 p-2" : "gap-1 p-3 sm:p-4",
          )}
        >
          <span
            className={cn(
              "truncate font-medium text-foreground",
              compact ? "text-[0.55rem]" : "text-sm sm:text-base",
            )}
          >
            {slot.label}
          </span>
          <span
            className={cn(
              "font-mono uppercase tracking-[0.12em] text-muted",
              compact ? "text-[0.44rem]" : "text-[0.58rem]",
            )}
          >
            {slot.width}×{slot.height} · {ratio}
          </span>
        </div>
      ) : null}
    </div>
  );
}
