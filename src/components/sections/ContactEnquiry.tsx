"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Mail, MessageCircle, Phone, X } from "lucide-react";

import { useStorefront } from "@/components/storefront/StorefrontContext";
import { getCategoryLabel } from "@/data/categories";
import { getProductBySlug, PRICE_LABEL } from "@/data/products";
import { siteConfig } from "@/data/site";
import {
  buildEnquiryMailto,
  buildEnquiryMessage,
  buildWhatsAppHref,
} from "@/lib/enquiry";

export function ContactEnquiry() {
  const { enquiry, clearEnquiry } = useStorefront();
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  const product = enquiry ? getProductBySlug(enquiry.productSlug) : undefined;
  const message = buildEnquiryMessage(enquiry);
  const mailtoHref = buildEnquiryMailto(enquiry);
  const whatsappHref = buildWhatsAppHref(enquiry);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      if (copiedTimerRef.current) {
        window.clearTimeout(copiedTimerRef.current);
      }
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      id="contact-enquiry"
      className="relative overflow-hidden rounded-panel border border-line/80 bg-surface p-5 shadow-[0_24px_70px_rgba(0,0,0,0.28)] sm:p-7"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative">
        <p className="eyebrow">
          <span aria-hidden="true" className="h-px w-5 bg-line" />
          Enquiry desk
        </p>
        <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-2xl">
          {product ? "Your enquiry is ready" : "Start your enquiry"}
        </h3>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="relative mt-5 rounded-card border border-line/70 bg-background/60 p-4 sm:p-5"
      >
        {product ? (
          <>
            <div className="flex items-start justify-between gap-3">
              <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
                Selected product
              </p>
              <button
                type="button"
                data-remove-enquiry=""
                onClick={clearEnquiry}
                className="-mr-1 -mt-1 inline-flex min-h-8 items-center gap-1.5 px-2 font-mono text-[0.72rem] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none"
              >
                <X aria-hidden="true" className="size-3.5" />
                Remove
              </button>
            </div>
            <p className="mt-1.5 text-lg font-medium leading-snug text-foreground">
              {product.name}
            </p>
            <p className="mt-1.5 font-mono text-[0.72rem] uppercase tracking-[0.16em] text-muted">
              {getCategoryLabel(product.categoryId)}
              {enquiry?.variantLabel ? " · " : ""}
              {enquiry?.variantLabel ? (
                <span
                  data-enquiry-variant=""
                  className="text-foreground"
                >
                  {enquiry.variantLabel}
                </span>
              ) : (
                PRICE_LABEL
              )}
            </p>
          </>
        ) : (
          <p className="text-sm leading-relaxed text-muted">
            No product attached yet — ask a general question below, or open
            any product and choose{" "}
            <span className="text-foreground">Contact / Enquire</span> to
            attach its details.
          </p>
        )}
      </div>

      {/* Message preview shared by every channel */}
      <div className="relative mt-4 border border-line/70 bg-background/40 p-4">
        <p className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-muted">
          Message preview
        </p>
        <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-foreground/90">
          {message}
        </p>
      </div>

      <div className="relative mt-5 flex flex-col gap-2.5">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noreferrer"
          data-enquiry-whatsapp=""
          className="btn btn-whatsapp w-full"
        >
          <MessageCircle aria-hidden="true" className="size-4" />
          {product ? "Send enquiry on WhatsApp" : "Chat on WhatsApp"}
        </a>

        <div className="flex flex-col gap-2.5 sm:flex-row">
          <a
            href={siteConfig.phoneHref}
            data-enquiry-call=""
            className="btn btn-outline flex-1"
          >
            <Phone aria-hidden="true" className="size-4" />
            Call showroom
          </a>
          <a
            href={mailtoHref}
            data-enquiry-mailto=""
            className="btn btn-outline flex-1"
          >
            <Mail aria-hidden="true" className="size-4" />
            Compose email
          </a>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          data-copy-enquiry=""
          className="inline-flex min-h-9 items-center gap-2 self-start px-1 font-mono text-[0.72rem] font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text motion-reduce:transition-none"
        >
          {copied ? (
            <Check aria-hidden="true" className="size-3.5 text-emerald-400" />
          ) : (
            <Copy aria-hidden="true" className="size-3.5" />
          )}
          {copied ? "Message copied" : "Copy message"}
        </button>
      </div>

      <p className="relative mt-4 text-xs leading-relaxed text-muted">
        WhatsApp and email open with this message pre-filled — you choose when
        to send. Prefer to talk? Call{" "}
        <a
          href={siteConfig.phoneHref}
          className="text-foreground underline decoration-line underline-offset-4 transition-colors hover:text-accent-text"
        >
          {siteConfig.phoneDisplay}
        </a>{" "}
        or email{" "}
        <span className="text-foreground">{siteConfig.enquiryEmail}</span>.
      </p>
    </div>
  );
}
