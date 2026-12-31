"use client";

import { useRef, type RefObject } from "react";
import { motion } from "motion/react";
import { Search, X } from "lucide-react";

import { useStorefront } from "@/components/storefront/StorefrontContext";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ActiveSectionId } from "@/components/layout/useActiveSection";
import { primaryNav, siteConfig } from "@/data/site";
import { buildWhatsAppHref } from "@/lib/enquiry";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface MobileNavDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeId: ActiveSectionId | null;
  onNavigate: (id: ActiveSectionId) => void;
  returnFocusRef: RefObject<HTMLElement | null>;
  searchOpenerRef: RefObject<HTMLElement | null>;
}

export function MobileNavDialog({
  open,
  onOpenChange,
  activeId,
  onNavigate,
  returnFocusRef,
  searchOpenerRef,
}: MobileNavDialogProps) {
  const { openSearch } = useStorefront();
  const pendingSearchRef = useRef(false);

  function handleSearchEntry() {
    pendingSearchRef.current = true;
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen && pendingSearchRef.current) {
          pendingSearchRef.current = false;
          openSearch(searchOpenerRef.current);
        }
      }}
    >
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup
          id="mobile-nav-drawer"
          className="dialog-popup--drawer flex flex-col"
          finalFocus={returnFocusRef}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line/70 px-5 py-5">
            <div>
              <p className="eyebrow text-accent-text">Electronics Villa</p>
              <DialogTitle className="mt-2 text-xl font-semibold">
                Navigation
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs">
                Explore our showroom and search the Samsung lineup.
              </DialogDescription>
            </div>
            <DialogClose aria-label="Close navigation menu">
              <X aria-hidden="true" className="size-4" />
            </DialogClose>
          </div>

          <nav aria-label="Mobile primary" className="flex-1 overflow-y-auto px-4 py-4">
            <ul className="flex flex-col gap-1">
              {primaryNav.map((item, index) => {
                const isActive = activeId === item.id;

                return (
                  <li key={item.id}>
                    <motion.a
                      href={item.href}
                      data-motion-drawer=""
                      data-drawer-link={item.id}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => {
                        pendingSearchRef.current = false;
                        onNavigate(item.sectionId);
                        onOpenChange(false);
                      }}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.05 + index * 0.04,
                        duration: 0.24,
                        ease: EASE,
                      }}
                      className={cn(
                        "flex items-center justify-between rounded-panel border px-3.5 py-3 font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none",
                        isActive
                          ? "border-accent-soft/35 bg-elevated text-foreground"
                          : "border-transparent text-muted hover:bg-secondary hover:text-foreground",
                      )}
                    >
                      {item.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full",
                          isActive ? "bg-accent-soft" : "bg-line",
                        )}
                      />
                    </motion.a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-line/70 p-4">
            <button
              type="button"
              onClick={handleSearchEntry}
              className="flex w-full items-center justify-between gap-3 rounded-panel border border-line bg-elevated/60 px-3.5 py-3 text-left transition-colors hover:border-accent-soft/40 hover:bg-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
            >
              <span>
                <span className="block font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-foreground">
                  Search products
                </span>
                <span className="mt-0.5 block text-xs text-muted">
                  Find a product by name, category or keyword
                </span>
              </span>
              <Search aria-hidden="true" className="size-4 shrink-0 text-accent-text" />
            </button>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[0.72rem] uppercase tracking-[0.16em]">
              <span className="text-muted">Need help?</span>
              <a
                href={buildWhatsAppHref(null)}
                target="_blank"
                rel="noreferrer"
                className="text-accent-text transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                WhatsApp
              </a>
              <a
                href={siteConfig.phoneHref}
                className="text-foreground transition-colors hover:text-accent-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
              >
                Call showroom
              </a>
            </div>
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
