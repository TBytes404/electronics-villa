"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Menu, Search } from "lucide-react";

import { MobileNavDialog } from "@/components/layout/MobileNavDialog";
import { useActiveSection } from "@/components/layout/useActiveSection";
import { useStorefront } from "@/components/storefront/StorefrontContext";
import { brandMedia, mediaUrl } from "@/data/media";
import { primaryNav, siteConfig } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Clean architectural full-width top bar.
 * Transparent over the hero, solid matte obsidian (#070709) with a crisp
 * 1px bottom hairline on scroll, and automatic warm-stone contrast over
 * light chapters marked with data-header-theme="light".
 */
export function FloatingPillHeader() {
  const { openSearch } = useStorefront();
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [activeId, setActiveSection] = useActiveSection();
  const searchButtonRef = useRef<HTMLButtonElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const markUrl = mediaUrl(brandMedia.electronicsVillaMark);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);

      const lightSections = document.querySelectorAll<HTMLElement>(
        '[data-header-theme="light"]',
      );
      let onLight = false;
      for (const el of lightSections) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 64 && rect.bottom >= 24) {
          onLight = true;
          break;
        }
      }
      setTheme(onLight ? "light" : "dark");
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const isLight = theme === "light";

  return (
    <>
      <header
        data-site-header=""
        data-scrolled={scrolled ? "true" : "false"}
        data-theme={theme}
        className="arch-header fixed inset-x-0 top-0 z-40 h-16"
      >
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          {/* Brand identity — sharp, minimal, unmistakable */}
          <a
            href="#home"
            onClick={() => setActiveSection("home")}
            aria-label="Electronics Villa — home"
            className="inline-flex min-w-0 items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            {markUrl ? (
              <Image
                src={markUrl}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="size-8 shrink-0 object-contain"
              />
            ) : (
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-[26px] shrink-0 items-center justify-center font-mono text-[0.58rem] font-bold tracking-[0.06em]",
                  isLight
                    ? "bg-stone-ink text-stone-bg"
                    : "bg-foreground text-background",
                )}
              >
                EV
              </span>
            )}
            <span
              className={cn(
                "truncate font-mono text-[0.65rem] font-semibold uppercase tracking-[0.22em]",
                isLight ? "text-stone-ink" : "text-foreground",
              )}
            >
              {siteConfig.brandName}
            </span>
          </a>

          {/* Primary desktop nav — unboxed text anchors with bottom rule */}
          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {primaryNav.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => setActiveSection(item.sectionId)}
                      className={cn(
                        "relative inline-flex h-16 items-center font-mono text-[0.62rem] font-medium uppercase tracking-[0.2em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary motion-reduce:transition-none",
                        isLight
                          ? isActive
                            ? "text-stone-ink"
                            : "text-stone-muted hover:text-stone-ink"
                          : isActive
                            ? "text-foreground"
                            : "text-muted hover:text-foreground",
                      )}
                    >
                      {item.label}
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-primary"
                        />
                      ) : null}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <button
              ref={searchButtonRef}
              type="button"
              data-search-trigger=""
              aria-label="Search demo products"
              aria-haspopup="dialog"
              onClick={(event) => openSearch(event.currentTarget)}
              className={cn(
                "inline-flex h-10 items-center gap-2 px-2 font-mono text-[0.6rem] uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
                isLight
                  ? "text-stone-ink hover:text-primary"
                  : "text-foreground hover:text-white/75",
              )}
            >
              <Search aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <a
              href="#contact"
              onClick={() => setActiveSection("contact")}
              className={cn(
                "hidden h-9 items-center gap-1.5 px-4 font-mono text-[0.6rem] font-semibold uppercase tracking-[0.18em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none sm:inline-flex",
                isLight
                  ? "bg-stone-ink text-stone-bg hover:bg-primary hover:text-white"
                  : "bg-foreground text-background hover:bg-primary hover:text-white",
              )}
            >
              Enquire
              <ArrowUpRight aria-hidden="true" className="size-3.5" />
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label="Open navigation menu"
              aria-haspopup="dialog"
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen(true)}
              className={cn(
                "inline-flex size-10 items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none lg:hidden",
                isLight ? "text-stone-ink" : "text-foreground",
              )}
            >
              <Menu aria-hidden="true" className="size-5" />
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
