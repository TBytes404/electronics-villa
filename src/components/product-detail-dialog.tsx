"use client";

import Image from "next/image";
import { X } from "lucide-react";
import type { RefObject } from "react";
import type { CatalogProduct } from "@/data/catalog";
import { formatPrice } from "@/data/catalog";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";

interface ProductDetailDialogProps {
  product: CatalogProduct | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenChangeComplete: (open: boolean) => void;
  finalFocusRef: RefObject<HTMLElement | null>;
}

export function ProductDetailDialog({
  product,
  open,
  onOpenChange,
  onOpenChangeComplete,
  finalFocusRef,
}: ProductDetailDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup finalFocus={finalFocusRef}>
          {product ? (
            <div className="grid max-h-[inherit] overflow-y-auto md:grid-cols-2">
              <div className="relative aspect-square overflow-hidden bg-[#14171d] md:aspect-auto md:min-h-[32rem]">
                <Image
                  src={product.image}
                  alt={product.alt}
                  fill
                  sizes="(min-width: 768px) 28rem, 92vw"
                  className="object-cover"
                />
                <DialogClose
                  aria-label="Close product details"
                  className="absolute right-4 top-4 z-10"
                >
                  <X className="size-4" aria-hidden="true" />
                </DialogClose>
              </div>

              <div className="flex flex-col gap-5 p-6 sm:p-8 md:p-10">
                <div className="space-y-2">
                  <p className="text-xs font-medium text-accent-soft">
                    Demo product
                  </p>
                  <DialogTitle className="text-balance text-2xl font-semibold leading-tight tracking-[-0.03em] sm:text-3xl">
                    {product.name}
                  </DialogTitle>
                </div>

                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="text-xl font-medium tabular-nums text-foreground">
                    {formatPrice(product.price, product.currency)}
                  </span>
                  {product.mrp !== undefined ? (
                    <span className="text-sm text-muted-foreground">
                      MRP {formatPrice(product.mrp, product.currency)}
                    </span>
                  ) : null}
                </div>

                <DialogDescription className="text-sm leading-6 text-muted-foreground">
                  {product.description}
                </DialogDescription>

                <p className="mt-auto border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
                  Demo catalog entry. Product data and imagery are shown for
                  demonstration only; confirm details with the retailer before
                  purchase.
                </p>
              </div>
            </div>
          ) : null}
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}
