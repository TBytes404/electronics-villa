"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";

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
import { getCategoryLabel } from "@/data/categories";
import { productMedia } from "@/data/media";
import {
  getProductBySlug,
  PRICE_LABEL,
  type ProductSlug,
} from "@/data/products";

export interface ProductDetailDialogProps {
  onClosed: () => void;
}

export function ProductDetailDialog({ onClosed }: ProductDetailDialogProps) {
  const { overlay, closeDetail, enquire } = useStorefront();
  const detailOverlay = overlay?.kind === "detail" ? overlay : null;
  const open = detailOverlay !== null;
  const openSlug = detailOverlay?.slug ?? null;
  const openOpener = detailOverlay?.opener ?? null;

  const [renderedSlug, setRenderedSlug] = useState<ProductSlug | null>(
    openSlug,
  );
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null);
  const lastOpenerRef = useRef<HTMLElement | null>(null);
  const enquiringRef = useRef(false);

  if (openSlug && openSlug !== renderedSlug) {
    setRenderedSlug(openSlug);
    setSelectedVariant(null);
  }

  useEffect(() => {
    if (!openSlug) return;
    lastOpenerRef.current = openOpener;
    enquiringRef.current = false;
  }, [openSlug, openOpener]);

  const displayedSlug = openSlug ?? renderedSlug;
  const product = displayedSlug ? getProductBySlug(displayedSlug) : undefined;

  const handleOpenChange = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen) {
        closeDetail();
      }
    },
    [closeDetail],
  );

  const handleFinalFocus = useCallback(() => {
    if (enquiringRef.current) {
      return false;
    }
    const opener = lastOpenerRef.current;
    if (opener?.isConnected) {
      return opener;
    }
    if (renderedSlug) {
      const card = document.querySelector<HTMLElement>(
        `[data-product-slug="${renderedSlug}"]`,
      );
      if (card) {
        return card;
      }
    }
    return true;
  }, [renderedSlug]);

  function handleEnquire() {
    if (!product) return;
    enquiringRef.current = true;
    enquire(product.slug, selectedVariant ?? undefined);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) {
          setSelectedVariant(null);
          onClosed();
        }
      }}
    >
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup
          className="dialog-popup--detail"
          initialFocus={() => true}
          finalFocus={handleFinalFocus}
        >
          {product ? (
            <>
              <DialogClose
                aria-label={`Close ${product.name} details`}
                className="absolute right-3 top-3 z-30 bg-surface/90 shadow-lg shadow-black/30"
              >
                <X aria-hidden="true" className="size-4" />
              </DialogClose>

              <div className="max-h-[90dvh] overflow-y-auto overscroll-contain md:max-h-[calc(100dvh-2rem)]">
                <div className="grid md:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
                  <div className="border-b border-line/70 bg-background/40 p-4 sm:p-5 md:border-b-0 md:border-r md:p-6">
                    <MediaFrame
                      slot={productMedia[product.mediaKey]}
                      aspect="product"
                      sizes="(min-width: 768px) 50vw, 94vw"
                      className="w-full"
                    />
                    <p className="mt-3 hidden font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted md:block">
                      Electronics Villa · Samsung Authorised Brand Showroom
                    </p>
                  </div>

                  <div className="flex flex-col p-5 pr-14 sm:p-6 sm:pr-14 md:p-8 md:pr-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-line bg-background/60 px-2.5 py-1 font-mono text-[0.56rem] font-medium uppercase tracking-[0.18em] text-muted">
                        Samsung
                      </span>
                      <span className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-accent-soft">
                        {getCategoryLabel(product.categoryId)}
                      </span>
                    </div>

                    <DialogTitle className="mt-4 text-2xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-3xl">
                      {product.name}
                    </DialogTitle>

                    <p className="mt-4 font-mono text-sm uppercase tracking-[0.12em] text-foreground">
                      {product.priceLabel ?? PRICE_LABEL}
                    </p>

                    <DialogDescription className="mt-4 text-sm leading-relaxed text-muted">
                      {product.description}
                    </DialogDescription>

                    {product.variants && product.variants.length > 0 ? (
                      <fieldset className="mt-6 border-t border-line/70 pt-5">
                        <legend className="font-mono text-[0.62rem] font-medium uppercase tracking-[0.22em] text-muted">
                          Choose your option
                        </legend>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">
                          Tell us your preferred finish or size and we&apos;ll
                          include it in your enquiry.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {product.variants.map((variant) => (
                            <label
                              key={variant}
                              className="cursor-pointer"
                              data-variant-option={variant}
                            >
                              <input
                                type="radio"
                                name={`variant-${product.slug}`}
                                value={variant}
                                checked={selectedVariant === variant}
                                onChange={() => setSelectedVariant(variant)}
                                className="peer sr-only"
                              />
                              <span className="inline-flex min-h-9 items-center justify-center rounded-pill border border-line bg-background/50 px-3.5 py-1.5 font-mono text-[0.62rem] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent-soft/40 hover:text-foreground peer-checked:border-accent-soft peer-checked:bg-elevated peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-soft motion-reduce:transition-none">
                                {variant}
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ) : null}

                    <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line/70 pt-5">
                      <a
                        href="#contact"
                        onClick={(event) => {
                          event.preventDefault();
                          handleEnquire();
                        }}
                        className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 font-mono text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-colors hover:bg-accent-soft hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
                      >
                        Contact / Enquire
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                        />
                      </a>
                    </div>

                    <p className="mt-5 text-xs leading-relaxed text-muted">
                      Pricing and availability are confirmed on enquiry. Contact
                      our showroom team for current Samsung offers and
                      benefits.
                    </p>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
