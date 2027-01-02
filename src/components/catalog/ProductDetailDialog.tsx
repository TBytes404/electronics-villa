"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, Phone, ShoppingBag, X } from "lucide-react";

import { useCart } from "@/components/cart/CartContext";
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
import { PRICE_LABEL, type ProductSlug } from "@/data/products";
import { siteConfig } from "@/data/site";
import { buildWhatsAppHref } from "@/lib/enquiry";

export interface ProductDetailDialogProps {
  onClosed: () => void;
}

export function ProductDetailDialog({ onClosed }: ProductDetailDialogProps) {
  const { overlay, closeDetail, enquire, products } = useStorefront();
  const { addItem, openCart } = useCart();
  const detailOverlay = overlay?.kind === "detail" ? overlay : null;
  const open = detailOverlay !== null;
  const openSlug = detailOverlay?.slug ?? null;
  const openOpener = detailOverlay?.opener ?? null;

  const [renderedSlug, setRenderedSlug] = useState<ProductSlug | null>(
    openSlug,
  );
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    null,
  );
  const [cartMessage, setCartMessage] = useState<string | null>(null);
  const lastOpenerRef = useRef<HTMLElement | null>(null);
  const enquiringRef = useRef(false);

  if (openSlug && openSlug !== renderedSlug) {
    setRenderedSlug(openSlug);
    setSelectedVariantId(null);
    setCartMessage(null);
  }

  useEffect(() => {
    if (!openSlug) return;
    lastOpenerRef.current = openOpener;
    enquiringRef.current = false;
  }, [openSlug, openOpener]);

  const displayedSlug = openSlug ?? renderedSlug;
  const product = displayedSlug
    ? products.find((item) => item.slug === displayedSlug)
    : undefined;
  const variantOptions = product?.variantOptions ?? [];
  const selectedVariant =
    variantOptions.find((variant) => variant.id === selectedVariantId) ??
    variantOptions[0] ??
    null;

  const selectedPriceLabel = selectedVariant
    ? selectedVariant.priceLabel
    : (product?.priceLabel ?? PRICE_LABEL);

  const availabilityNote = !selectedVariant
    ? "No active options are available right now. Contact the showroom for details."
    : selectedVariant.purchasable
      ? "In stock — available to order online."
      : selectedVariant.sellingPricePaise === null ||
          selectedVariant.sellingPricePaise <= 0
        ? "Price on request — online ordering opens once the showroom publishes a price."
        : selectedVariant.stockStatus === "out_of_stock"
          ? "Currently unavailable for online ordering."
          : "This option is not available to order online.";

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
    enquire(
      product.slug,
      selectedVariant?.name ?? undefined,
      product.name,
    );
  }

  function handleAddToCart() {
    if (!product || !selectedVariant) return;
    const result = addItem(product, selectedVariant, 1);
    if (!result.ok) {
      setCartMessage(result.message ?? "Could not add this option to your cart.");
      return;
    }
    setCartMessage(null);
    closeDetail();
    openCart();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={(nextOpen) => {
        if (!nextOpen) {
          setSelectedVariantId(null);
          setCartMessage(null);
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
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-2 z-30 h-1 w-10 -translate-x-1/2 rounded-full bg-white/25 md:hidden"
          />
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
                    <p className="mt-3 hidden font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted md:block">
                      Electronics Villa · Samsung Authorised Brand Showroom
                    </p>
                  </div>

                  <div className="flex flex-col p-5 pr-14 sm:p-6 sm:pr-14 md:p-8 md:pr-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full border border-line bg-background/60 px-2.5 py-1 font-mono text-[0.72rem] font-medium uppercase tracking-[0.18em] text-muted">
                        Samsung
                      </span>
                      <span className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-accent-text">
                        {getCategoryLabel(product.categoryId)}
                      </span>
                    </div>

                    <DialogTitle className="mt-4 text-2xl font-semibold leading-[1.08] tracking-[-0.03em] sm:text-3xl">
                      {product.name}
                    </DialogTitle>

                    <p
                      data-variant-price=""
                      className="mt-4 font-mono text-sm uppercase tracking-[0.12em] text-foreground"
                    >
                      {selectedPriceLabel}
                    </p>

                    <DialogDescription className="mt-4 text-sm leading-relaxed text-muted">
                      {product.description}
                    </DialogDescription>

                    {variantOptions.length > 0 ? (
                      <fieldset className="mt-6 border-t border-line/70 pt-5">
                        <legend className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.22em] text-muted">
                          Choose your option
                        </legend>
                        <p
                          data-variant-availability=""
                          className="mt-1.5 text-xs leading-relaxed text-muted"
                        >
                          {availabilityNote}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {variantOptions.map((variant) => (
                            <label
                              key={variant.id}
                              className="cursor-pointer"
                              data-variant-option={variant.name}
                              data-variant-sku={variant.sku}
                              data-variant-purchasable={
                                variant.purchasable ? "true" : "false"
                              }
                            >
                              <input
                                type="radio"
                                name={`variant-${product.slug}`}
                                value={variant.id}
                                checked={selectedVariant?.id === variant.id}
                                onChange={() => {
                                  setSelectedVariantId(variant.id);
                                  setCartMessage(null);
                                }}
                                className="peer sr-only"
                              />
                              <span className="inline-flex min-h-9 flex-col items-start justify-center border border-line bg-background/50 px-3.5 py-1.5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:border-accent-soft/40 hover:text-foreground peer-checked:border-accent-soft peer-checked:bg-elevated peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent-soft motion-reduce:transition-none">
                                <span>{variant.name}</span>
                                <span className="mt-0.5 text-[0.62rem] tracking-[0.1em] text-muted">
                                  {variant.priceLabel}
                                  {variant.purchasable ? "" : " · unavailable"}
                                </span>
                              </span>
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ) : null}

                    <div className="mt-7 flex flex-col gap-3 border-t border-line/70 pt-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={!selectedVariant?.purchasable}
                          onClick={handleAddToCart}
                          data-add-to-cart={product.slug}
                          className="btn btn-solid w-full disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                        >
                          <ShoppingBag aria-hidden="true" className="size-4" />
                          {selectedVariant?.purchasable
                            ? "Add to cart"
                            : "Not available to order"}
                        </button>
                        <a
                          href={buildWhatsAppHref({
                            productSlug: product.slug,
                            productName: product.name,
                            variantLabel: selectedVariant?.name,
                          })}
                          target="_blank"
                          rel="noreferrer"
                          data-product-whatsapp=""
                          className="btn btn-whatsapp"
                        >
                          <MessageCircle aria-hidden="true" className="size-4" />
                          Ask price on WhatsApp
                        </a>
                      </div>
                      {cartMessage ? (
                        <p
                          role="status"
                          className="text-xs leading-relaxed text-amber-200"
                        >
                          {cartMessage}
                        </p>
                      ) : null}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                        <a
                          href={siteConfig.phoneHref}
                          className="btn btn-outline group"
                        >
                          <Phone aria-hidden="true" className="size-4" />
                          Call showroom
                        </a>
                        <a
                          href="#contact"
                          onClick={(event) => {
                            event.preventDefault();
                            handleEnquire();
                          }}
                          className="group inline-flex min-h-11 items-center gap-2 px-1 font-mono text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-accent-text transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none"
                        >
                          Contact / Enquire
                          <ArrowUpRight
                            aria-hidden="true"
                            className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 motion-reduce:group-hover:translate-y-0"
                          />
                        </a>
                      </div>
                    </div>

                    <p className="mt-5 text-xs leading-relaxed text-muted">
                      WhatsApp opens with this product
                      {selectedVariant ? ` (${selectedVariant.name})` : ""} and
                      your message pre-filled — you choose when to send. Showroom
                      pricing, availability and current Samsung offers are
                      confirmed by our team.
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
