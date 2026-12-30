"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { MediaFrame } from "@/components/media/MediaFrame";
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
import { productMedia } from "@/data/media";
import {
  PRICE_LABEL,
  products,
  type Product,
} from "@/data/products";
import { getCategoryLabel } from "@/data/categories";
import { normalizeSearchText, searchProducts } from "@/lib/search";

export interface SearchDialogProps {
  onClosed: () => void;
}

export function SearchDialog({ onClosed }: SearchDialogProps) {
  const { overlay, closeSearch, selectSearchResult } = useStorefront();
  const open = overlay?.kind === "search";
  const [query, setQuery] = useState("");
  const [wasOpen, setWasOpen] = useState(open);
  const inputRef = useRef<HTMLInputElement>(null);
  const selectingRef = useRef(false);
  const openerRef = useRef<HTMLElement | null>(null);

  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setQuery("");
    }
  }

  useEffect(() => {
    if (!open) return;
    selectingRef.current = false;
    if (overlay?.kind === "search") {
      openerRef.current = overlay.opener ?? null;
    }
  }, [open, overlay]);

  const results = useMemo(
    () => searchProducts(products, query),
    [query],
  );

  const trimmedQuery = query.trim();
  const hasQuery = normalizeSearchText(query).length > 0;
  const countMessage = hasQuery
    ? `${results.length} ${results.length === 1 ? "product" : "products"} match “${trimmedQuery}”`
    : `${results.length} products available`;

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        closeSearch();
      }
    },
    [closeSearch],
  );

  const handleFinalFocus = useCallback(() => {
    if (selectingRef.current) {
      return false;
    }
    const opener = openerRef.current;
    if (opener?.isConnected) {
      return opener;
    }
    const trigger = document.querySelector<HTMLElement>(
      "[data-search-trigger]",
    );
    return trigger ?? true;
  }, []);

  function handleSelectResult(product: Product) {
    selectingRef.current = true;
    selectSearchResult(product.slug);
  }

  function handleClearQuery() {
    setQuery("");
    inputRef.current?.focus();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) {
          onClosed();
        }
      }}
    >
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup
          id="search-dialog"
          className="dialog-popup--search flex flex-col"
          initialFocus={() => inputRef.current}
          finalFocus={handleFinalFocus}
        >
          <div className="flex items-start justify-between gap-4 border-b border-line/70 px-5 pb-4 pt-5 sm:px-6">
            <div className="min-w-0">
              <p className="eyebrow text-accent-soft">Product search</p>
              <DialogTitle className="mt-2 text-xl font-semibold sm:text-2xl">
                Search products
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs sm:text-sm">
                Find a product by name, category or keyword — from smartphones
                and TVs to home appliances and wearables.
              </DialogDescription>
            </div>
            <DialogClose aria-label="Close search">
              <X aria-hidden="true" className="size-4" />
            </DialogClose>
          </div>

          <div className="border-b border-line/70 px-5 py-4 sm:px-6">
            <label
              htmlFor="search-dialog-input"
              className="mb-2 block font-mono text-[0.62rem] uppercase tracking-[0.22em] text-muted"
            >
              Search the catalog
            </label>
            <div className="relative">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted"
              />
              <input
                ref={inputRef}
                id="search-dialog-input"
                type="search"
                inputMode="search"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products, categories, keywords…"
                aria-controls="search-dialog-results"
                className="h-11 w-full rounded-pill border border-line bg-background/70 pl-9 pr-11 text-sm text-foreground outline-none transition-colors placeholder:text-muted/70 focus:border-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
              />
              {query ? (
                <button
                  type="button"
                  onClick={handleClearQuery}
                  aria-label="Clear search query"
                  className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
                >
                  <X aria-hidden="true" className="size-3.5" />
                </button>
              ) : null}
            </div>
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-muted"
            >
              {countMessage}
            </p>
          </div>

          <div
            id="search-dialog-results"
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3 sm:px-4"
          >
            {results.length > 0 ? (
              <ul className="flex flex-col gap-1.5" aria-label="Search results">
                {results.map((product) => (
                  <li key={product.slug}>
                    <button
                      type="button"
                      data-search-result={product.slug}
                      onClick={() => handleSelectResult(product)}
                      className="group flex w-full items-center gap-3 rounded-panel border border-transparent bg-transparent p-2 text-left transition-colors hover:border-line hover:bg-elevated/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
                    >
                      <MediaFrame
                        slot={productMedia[product.mediaKey]}
                        aspect="square"
                        sizes="56px"
                        compact
                        className="w-14 shrink-0"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground group-hover:text-accent-soft">
                          {product.name}
                        </span>
                        <span className="mt-0.5 block font-mono text-[0.58rem] uppercase tracking-[0.16em] text-muted">
                          {getCategoryLabel(product.categoryId)}
                        </span>
                        <span className="mt-0.5 block font-mono text-[0.58rem] text-muted">
                          {PRICE_LABEL}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 font-mono text-[0.58rem] uppercase tracking-[0.16em] text-accent-soft opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      >
                        Open →
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-3 rounded-panel border border-dashed border-line px-4 py-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  No products match “{trimmedQuery}”.
                </p>
                <p className="max-w-sm text-xs leading-relaxed text-muted">
                  Try a different product name, category or keyword, or contact
                  our showroom team for help finding what you need.
                </p>
                <button
                  type="button"
                  onClick={handleClearQuery}
                  className="mt-1 inline-flex h-9 items-center justify-center rounded-pill border border-line px-4 font-mono text-[0.62rem] font-medium uppercase tracking-[0.18em] text-foreground transition-colors hover:border-accent-soft/60 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-reduce:transition-none"
                >
                  Clear search
                </button>
              </div>
            )}
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
