"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, Search } from "lucide-react";

import { MobileNavDialog } from "@/components/layout/MobileNavDialog";
import { PrimaryNav } from "@/components/layout/PrimaryNav";
import { useActiveSection } from "@/components/layout/useActiveSection";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const { openSearch } = useStorefront();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeId, setActiveSection] = useActiveSection();
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 16);
    };

    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <>
      <header
        data-site-header=""
        data-scrolled={scrolled ? "true" : "false"}
        className={cn(
          "fixed inset-x-0 top-0 z-40 h-16 border-b transition-[background-color,border-color,box-shadow] duration-300 motion-reduce:transition-none",
          scrolled
            ? "border-line/80 bg-background/85 shadow-[0_12px_34px_rgba(0,0,0,0.28)] backdrop-blur-md supports-[backdrop-filter]:bg-background/75"
            : "border-transparent bg-transparent",
        )}
      >
        <div className="shell flex h-16 items-center justify-between gap-3">
          <a
            href="#home"
            onClick={() => setActiveSection("home")}
            aria-label="Electronics Villa — home"
            className="group inline-flex min-w-0 items-center gap-2 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent-soft"
          >
            <span
              aria-hidden="true"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-accent-soft/40 bg-surface/80 font-mono text-[0.72rem] font-semibold tracking-[0.04em] text-accent-text shadow-[0_0_28px_rgba(47,125,255,0.18)]"
            >
              EV
            </span>
            <span className="truncate font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-foreground transition-colors group-hover:text-accent-text sm:text-[0.72rem] sm:tracking-[0.28em] motion-reduce:transition-none">
              {siteConfig.brandName}
            </span>
          </a>

          <PrimaryNav
            activeId={activeId}
            onNavigate={setActiveSection}
          />

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              ref={searchButtonRef}
              type="button"
              data-search-trigger=""
              aria-label="Search products"
              aria-haspopup="dialog"
              onClick={(event) => openSearch(event.currentTarget)}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line/70 bg-surface/55 text-foreground transition-colors hover:border-accent-soft/45 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
            >
              <Search aria-hidden="true" className="size-4" />
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen(true)}
              className="inline-flex size-9 items-center justify-center rounded-full border border-line/70 bg-surface/55 text-foreground transition-colors hover:border-accent-soft/45 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none md:hidden"
            >
              <Menu aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavDialog
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        activeId={activeId}
        onNavigate={setActiveSection}
        returnFocusRef={menuButtonRef}
        searchOpenerRef={searchButtonRef}
      />
    </>
  );
}
