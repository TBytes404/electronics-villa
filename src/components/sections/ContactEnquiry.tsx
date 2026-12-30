"use client";

import { Mail, X } from "lucide-react";

import { useStorefront } from "@/components/storefront/StorefrontContext";
import { getCategoryLabel } from "@/data/categories";
import { getProductBySlug, PRICE_LABEL } from "@/data/products";
import { siteConfig } from "@/data/site";
import { buildEnquiryMailto } from "@/lib/enquiry";

export function ContactEnquiry() {
  const { enquiry, clearEnquiry } = useStorefront();
  const product = enquiry ? getProductBySlug(enquiry.productSlug) : undefined;
  const mailtoHref = buildEnquiryMailto(enquiry);

  return (
    <div
      id="contact-enquiry"
      className="relative overflow-hidden rounded-panel border border-line/80 bg-surface p-5 shadow-[0_24px_70px_rgba(0,0,0,0.28)] sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            <span aria-hidden="true" className="h-px w-5 bg-line" />
            Enquiry desk
          </p>
          <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
            {product ? "Product enquiry ready" : "Start your enquiry"}
          </h3>
        </div>
        <span className="shrink-0 rounded-full border border-line bg-background/60 px-2.5 py-1 font-mono text-[0.54rem] font-medium uppercase tracking-[0.18em] text-muted">
          We&apos;re here to help
        </span>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="relative mt-5 rounded-card border border-line/70 bg-background/60 p-4 sm:p-5"
      >
        {product ? (
          <>
            <p className="font-mono text-[0.56rem] font-medium uppercase tracking-[0.22em] text-accent-soft">
              Selected product
            </p>
            <p className="mt-2 text-lg font-medium leading-snug text-foreground">
              {product.name}
            </p>
            <p className="mt-1.5 font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted">
              {getCategoryLabel(product.categoryId)} · {PRICE_LABEL}
            </p>
            {enquiry?.variantLabel ? (
              <p
                data-enquiry-variant=""
                className="mt-3 inline-flex items-center rounded-pill border border-accent-soft/35 bg-elevated px-3 py-1.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-foreground"
              >
                {enquiry.variantLabel}
              </p>
            ) : null}
            <p className="mt-3 text-xs leading-relaxed text-muted">
              Your selected product will be included in the email. Choose
              another product to replace it.
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-medium text-foreground">
              No product reference selected
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
              Browse our catalog and choose{" "}
              <span className="text-foreground/90">Contact / Enquire</span> on
              any product to attach its details here, or compose a general
              enquiry below.
            </p>
          </>
        )}
      </div>

      <div className="relative mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <a
          href={mailtoHref}
          data-enquiry-mailto=""
          className="group inline-flex min-h-11 items-center justify-center gap-2 rounded-pill bg-primary px-5 py-2.5 font-mono text-[0.64rem] font-semibold uppercase tracking-[0.16em] text-primary-foreground transition-[background-color,color] duration-200 hover:bg-accent-soft hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
        >
          <Mail aria-hidden="true" className="size-3.5" />
          {product ? "Email your enquiry" : "Compose an email"}
        </a>

        {product ? (
          <button
            type="button"
            data-remove-enquiry=""
            onClick={clearEnquiry}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-line px-5 py-2.5 font-mono text-[0.64rem] font-medium uppercase tracking-[0.16em] text-foreground transition-[background-color,border-color] duration-200 hover:border-accent-soft/50 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-soft motion-safe:active:scale-[0.98] motion-reduce:transition-none"
          >
            <X aria-hidden="true" className="size-3.5" />
            Remove reference
          </button>
        ) : null}
      </div>

      <p className="relative mt-5 text-xs leading-relaxed text-muted">
        Opens your email app with a pre-addressed message to{" "}
        <span className="text-foreground/85">{siteConfig.enquiryEmail}</span>,
        including your selected product details. You can review and send it
        yourself.
      </p>
    </div>
  );
}
