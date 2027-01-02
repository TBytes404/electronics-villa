"use client";

import { useCallback, useEffect, useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";

import { useCart, type CartItem } from "@/components/cart/CartContext";
import { PincodeChecker } from "@/components/commerce/PincodeChecker";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteConfig } from "@/data/site";
import {
  validateCheckoutFields,
  type CheckoutFormFields,
} from "@/lib/commerce/checkout-validation";
import { formatPaise, MAX_CART_QUANTITY } from "@/lib/commerce/types";

interface ServerLine {
  variantId: number;
  productSlug: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

interface OrderConfirmation {
  reference: string;
  createdAt: string;
  status: string;
  paymentStatus: "unpaid";
  customerName: string;
  pincode: string;
  itemCount: number;
  subtotalPaise: number;
  totalPaise: number;
  items: {
    id: number;
    productName: string;
    variantName: string;
    sku: string;
    unitPricePaise: number;
    quantity: number;
    lineTotalPaise: number;
  }[];
}

const EMPTY_FIELDS: CheckoutFormFields = {
  name: "",
  mobile: "",
  email: "",
  address: "",
  pincode: "",
  note: "",
  consent: false,
};

function linesToCartItems(lines: ServerLine[]): CartItem[] {
  return lines.map((line) => ({
    variantId: line.variantId,
    productSlug: line.productSlug,
    productName: line.productName,
    variantName: line.variantName,
    sku: line.sku,
    unitPricePaise: line.unitPricePaise,
    quantity: line.quantity,
  }));
}

const fieldClass =
  "min-h-10 w-full border border-line bg-background/70 px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-accent-soft";
const labelClass =
  "mb-1.5 block font-mono text-[0.68rem] uppercase tracking-[0.18em] text-muted";

export function CartDialog() {
  const {
    items,
    cartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    replaceItems,
    clearCart,
    subtotalPaise: localSubtotal,
  } = useCart();

  const [serverLines, setServerLines] = useState<ServerLine[] | null>(null);
  const [serverSubtotal, setServerSubtotal] = useState<number | null>(null);
  const [pricingError, setPricingError] = useState<string | null>(null);
  const [issues, setIssues] = useState<{ variantId: number; message: string }[]>(
    [],
  );
  const [loadingPrice, setLoadingPrice] = useState(false);
  const [needsReview, setNeedsReview] = useState(false);

  const [fields, setFields] = useState<CheckoutFormFields>(EMPTY_FIELDS);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [formGuidance, setFormGuidance] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(
    null,
  );

  const refreshPricing = useCallback(async () => {
    if (items.length === 0) {
      setServerLines(null);
      setServerSubtotal(null);
      setPricingError(null);
      setIssues([]);
      setLoadingPrice(false);
      return;
    }
    setLoadingPrice(true);
    try {
      const response = await fetch("/api/cart/price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            expectedUnitPricePaise: item.unitPricePaise,
          })),
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        lines?: ServerLine[];
        subtotalPaise?: number;
        drift?: boolean;
        issues?: { variantId: number; message: string }[];
      };
      if (!response.ok || !data.ok || !data.lines) {
        setServerLines(null);
        setServerSubtotal(null);
        setPricingError(
          data.error ?? "Some items in your cart are no longer available.",
        );
        setIssues(data.issues ?? []);
        return;
      }
      setServerLines(data.lines);
      setServerSubtotal(data.subtotalPaise ?? 0);
      setPricingError(null);
      setIssues([]);
      if (data.drift) {
        setNeedsReview(true);
        replaceItems(linesToCartItems(data.lines));
      }
    } catch {
      setServerLines(null);
      setServerSubtotal(null);
      setPricingError(
        "Could not refresh cart pricing. Please retry or call the showroom.",
      );
    } finally {
      setLoadingPrice(false);
    }
  }, [items, replaceItems]);

  useEffect(() => {
    if (!cartOpen || confirmation) return;
    let cancelled = false;
    // Defer the pricing request to the next tick so state updates happen
    // outside the effect body.
    const timer = window.setTimeout(() => {
      if (!cancelled) void refreshPricing();
    }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [cartOpen, confirmation, refreshPricing]);

  const displayLines: ServerLine[] =
    serverLines ??
    items.map((item) => ({
      variantId: item.variantId,
      productSlug: item.productSlug,
      productName: item.productName,
      variantName: item.variantName,
      sku: item.sku,
      unitPricePaise: item.unitPricePaise,
      quantity: item.quantity,
      lineTotalPaise: item.unitPricePaise * item.quantity,
    }));
  const subtotal = serverSubtotal ?? localSubtotal;
  const hasBlockingIssue = Boolean(pricingError) || issues.length > 0;

  function updateField<K extends keyof CheckoutFormFields>(
    key: K,
    value: CheckoutFormFields[K],
  ) {
    setFields((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      closeCart();
      setConfirmation(null);
      setFormError(null);
      setFormGuidance(null);
      setFieldErrors({});
      setNeedsReview(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormGuidance(null);
    setFieldErrors({});
    const clientErrors = validateCheckoutFields(fields);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      setFormError("Please correct the highlighted fields.");
      return;
    }
    if (needsReview) {
      setFormError(
        "Prices in your cart changed. Review and accept the updated total before submitting.",
      );
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          items: items.map((item) => ({
            variantId: item.variantId,
            quantity: item.quantity,
            expectedUnitPricePaise: item.unitPricePaise,
          })),
          customer: {
            name: fields.name,
            mobile: fields.mobile,
            email: fields.email || null,
            address: fields.address,
            pincode: fields.pincode,
            note: fields.note || null,
            consent: fields.consent,
          },
          priceReviewed: !needsReview,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        code?: string;
        guidance?: string;
        fieldErrors?: Record<string, string>;
        lines?: ServerLine[];
        order?: OrderConfirmation;
      };
      if (!response.ok || !data.ok || !data.order) {
        setFormError(data.error ?? "Could not submit the order request.");
        if (data.guidance) setFormGuidance(data.guidance);
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        if (data.code === "price_changed" && data.lines) {
          setServerLines(data.lines);
          setServerSubtotal(
            data.lines.reduce((sum, line) => sum + line.lineTotalPaise, 0),
          );
          replaceItems(linesToCartItems(data.lines));
          setNeedsReview(true);
        }
        return;
      }
      // Clear the cart only after the server confirms the order was saved.
      setConfirmation(data.order);
      setFields(EMPTY_FIELDS);
      setFieldErrors({});
      setNeedsReview(false);
      setServerLines(null);
      setServerSubtotal(null);
      clearCart();
    } catch {
      setFormError(
        "Could not reach the server. Your cart is intact — please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={cartOpen} onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogBackdrop />
        <DialogPopup className="dialog-popup--cart flex flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-line/70 px-5 py-5 sm:px-6">
            <div>
              <p className="eyebrow text-accent-text">
                <ShoppingBag aria-hidden="true" className="size-3.5" />
                Order request
              </p>
              <DialogTitle className="mt-2 text-xl font-semibold">
                {confirmation ? "Order request received" : "Your cart"}
              </DialogTitle>
              <DialogDescription className="mt-1 text-xs sm:text-sm">
                {confirmation
                  ? "Save your reference — no payment has been collected."
                  : "Guest cart — no account needed. Prices are rechecked by the showroom server."}
              </DialogDescription>
            </div>
            <DialogClose aria-label="Close cart">
              <X aria-hidden="true" className="size-4" />
            </DialogClose>
          </div>

          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            {confirmation ? (
              <ConfirmationView
                confirmation={confirmation}
                onContinue={() => handleOpenChange(false)}
              />
            ) : items.length === 0 ? (
              <div className="border-t border-line/70 pt-8 text-center">
                <p className="text-sm text-muted">
                  Your cart is empty. Priced variants that are in stock can be
                  added from the product details dialog.
                </p>
                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="btn btn-outline mt-5"
                >
                  Continue browsing
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <section aria-label="Cart items" className="space-y-3">
                  {displayLines.map((line) => (
                    <div
                      key={line.variantId}
                      data-cart-line={line.sku}
                      className="border border-line/70 bg-background/50 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-snug text-foreground">
                            {line.productName}
                          </p>
                          <p className="mt-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                            {line.variantName} · {line.sku}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatPaise(line.unitPricePaise)} each
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Remove ${line.productName} ${line.variantName}`}
                          onClick={() => removeItem(line.variantId)}
                          className="inline-flex size-8 shrink-0 items-center justify-center border border-line text-muted transition-colors hover:border-rose-400/50 hover:text-rose-200"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-line">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            disabled={line.quantity <= 1}
                            onClick={() =>
                              updateQuantity(line.variantId, line.quantity - 1)
                            }
                            className="inline-flex size-8 items-center justify-center text-foreground disabled:opacity-40"
                          >
                            <Minus aria-hidden="true" className="size-3.5" />
                          </button>
                          <span
                            data-cart-quantity={line.variantId}
                            className="inline-flex min-w-8 justify-center font-mono text-xs text-foreground"
                          >
                            {line.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            disabled={line.quantity >= MAX_CART_QUANTITY}
                            onClick={() =>
                              updateQuantity(line.variantId, line.quantity + 1)
                            }
                            className="inline-flex size-8 items-center justify-center text-foreground disabled:opacity-40"
                          >
                            <Plus aria-hidden="true" className="size-3.5" />
                          </button>
                        </div>
                        <p className="font-mono text-sm text-foreground">
                          {formatPaise(line.lineTotalPaise)}
                        </p>
                      </div>
                    </div>
                  ))}
                </section>

                {issues.length > 0 ? (
                  <div
                    role="alert"
                    className="border border-rose-400/40 bg-rose-950/20 p-3 text-xs text-rose-100"
                  >
                    {issues.map((issue) => (
                      <p key={issue.variantId}>{issue.message}</p>
                    ))}
                  </div>
                ) : null}
                {pricingError && issues.length === 0 ? (
                  <p role="alert" className="text-xs text-rose-200">
                    {pricingError}{" "}
                    <button
                      type="button"
                      onClick={() => void refreshPricing()}
                      className="underline underline-offset-4"
                    >
                      Retry
                    </button>
                  </p>
                ) : null}

                <div className="flex items-center justify-between border-t border-line/70 pt-4">
                  <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted">
                    Subtotal{loadingPrice ? " · checking…" : ""}
                  </span>
                  <span className="text-lg font-semibold text-foreground">
                    {formatPaise(subtotal)}
                  </span>
                </div>

                {needsReview ? (
                  <div
                    role="alert"
                    className="border border-amber-400/40 bg-amber-950/20 p-3 text-xs leading-relaxed text-amber-100"
                  >
                    <p>
                      Prices were updated by the showroom. Review the new total
                      above before submitting your order request.
                    </p>
                    <button
                      type="button"
                      onClick={() => setNeedsReview(false)}
                      className="btn btn-outline mt-3 min-h-9 px-3 py-0 text-xs"
                    >
                      Accept updated total
                    </button>
                  </div>
                ) : null}

                <div className="border-t border-line/70 pt-4">
                  <PincodeChecker />
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
                    Contact &amp; delivery details
                  </h3>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="checkout-name" className={labelClass}>
                        Full name *
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        autoComplete="name"
                        value={fields.name}
                        onChange={(event) =>
                          updateField("name", event.target.value)
                        }
                        className={fieldClass}
                        aria-invalid={Boolean(fieldErrors.name)}
                      />
                      {fieldErrors.name ? (
                        <p className="mt-1 text-xs text-rose-200">
                          {fieldErrors.name}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="checkout-mobile" className={labelClass}>
                        Mobile number *
                      </label>
                      <input
                        id="checkout-mobile"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={10}
                        value={fields.mobile}
                        onChange={(event) =>
                          updateField(
                            "mobile",
                            event.target.value.replace(/[^0-9]/g, "").slice(0, 10),
                          )
                        }
                        className={fieldClass}
                        aria-invalid={Boolean(fieldErrors.mobile)}
                      />
                      {fieldErrors.mobile ? (
                        <p className="mt-1 text-xs text-rose-200">
                          {fieldErrors.mobile}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="checkout-email" className={labelClass}>
                      Email (optional)
                    </label>
                    <input
                      id="checkout-email"
                      type="email"
                      autoComplete="email"
                      value={fields.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      className={fieldClass}
                      aria-invalid={Boolean(fieldErrors.email)}
                    />
                    {fieldErrors.email ? (
                      <p className="mt-1 text-xs text-rose-200">
                        {fieldErrors.email}
                      </p>
                    ) : null}
                  </div>

                  <div>
                    <label htmlFor="checkout-address" className={labelClass}>
                      Delivery address *
                    </label>
                    <textarea
                      id="checkout-address"
                      rows={3}
                      autoComplete="street-address"
                      value={fields.address}
                      onChange={(event) =>
                        updateField("address", event.target.value)
                      }
                      className={fieldClass}
                      aria-invalid={Boolean(fieldErrors.address)}
                    />
                    {fieldErrors.address ? (
                      <p className="mt-1 text-xs text-rose-200">
                        {fieldErrors.address}
                      </p>
                    ) : null}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="checkout-pincode" className={labelClass}>
                        Delivery pincode *
                      </label>
                      <input
                        id="checkout-pincode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        value={fields.pincode}
                        onChange={(event) =>
                          updateField(
                            "pincode",
                            event.target.value.replace(/[^0-9]/g, "").slice(0, 6),
                          )
                        }
                        className={fieldClass}
                        aria-invalid={Boolean(fieldErrors.pincode)}
                      />
                      {fieldErrors.pincode ? (
                        <p className="mt-1 text-xs text-rose-200">
                          {fieldErrors.pincode}
                        </p>
                      ) : null}
                    </div>
                    <div>
                      <label htmlFor="checkout-note" className={labelClass}>
                        Note (optional)
                      </label>
                      <input
                        id="checkout-note"
                        type="text"
                        maxLength={500}
                        value={fields.note}
                        onChange={(event) =>
                          updateField("note", event.target.value)
                        }
                        className={fieldClass}
                        aria-invalid={Boolean(fieldErrors.note)}
                      />
                      {fieldErrors.note ? (
                        <p className="mt-1 text-xs text-rose-200">
                          {fieldErrors.note}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
                    <input
                      type="checkbox"
                      checked={fields.consent}
                      onChange={(event) =>
                        updateField("consent", event.target.checked)
                      }
                      className="mt-0.5 size-4 accent-[var(--primary)]"
                      aria-invalid={Boolean(fieldErrors.consent)}
                    />
                    <span>
                      I consent to Electronics Villa storing my name, mobile
                      number and delivery details to contact me about this order
                      request. No payment is collected online. *
                    </span>
                  </label>
                  {fieldErrors.consent ? (
                    <p className="text-xs text-rose-200">{fieldErrors.consent}</p>
                  ) : null}

                  {formError ? (
                    <div
                      role="alert"
                      className="border border-rose-400/40 bg-rose-950/20 p-3 text-xs leading-relaxed text-rose-100"
                    >
                      <p>{formError}</p>
                      {formGuidance ? (
                        <p className="mt-1.5 text-muted">
                          {formGuidance}{" "}
                          <a
                            href={siteConfig.phoneHref}
                            className="text-foreground underline decoration-line underline-offset-4"
                          >
                            Call {siteConfig.phoneDisplay}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <p className="text-xs leading-relaxed text-muted">
                    Submitting sends an unpaid order request. Our showroom team
                    will confirm availability, final price and delivery with you
                    by phone — no online payment is taken in this step.
                  </p>

                  <button
                    type="submit"
                    disabled={
                      submitting ||
                      loadingPrice ||
                      hasBlockingIssue ||
                      needsReview ||
                      displayLines.length === 0
                    }
                    className="btn btn-solid w-full disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {submitting
                      ? "Submitting request…"
                      : "Submit unpaid order request"}
                  </button>
                </form>
              </div>
            )}
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  );
}

function ConfirmationView({
  confirmation,
  onContinue,
}: {
  confirmation: OrderConfirmation;
  onContinue: () => void;
}) {
  return (
    <div data-order-confirmation="" className="space-y-5">
      <div className="border border-line/70 bg-background/60 p-4">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-muted">
          Order reference
        </p>
        <p
          data-order-reference=""
          className="mt-1.5 font-mono text-xl font-semibold tracking-[0.06em] text-foreground"
        >
          {confirmation.reference}
        </p>
        <p
          data-order-payment-status=""
          className="mt-3 inline-flex border border-amber-400/40 px-2.5 py-1 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-amber-200"
        >
          Unpaid · Pending showroom confirmation
        </p>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Thank you, {confirmation.customerName}. No payment has been collected.
          Our showroom team will call you to confirm stock, final pricing and
          delivery for pincode {confirmation.pincode}.
        </p>
      </div>

      <div>
        <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
          Request summary
        </h3>
        <ul className="mt-3 divide-y divide-line/70 border-y border-line/70">
          {confirmation.items.map((item) => (
            <li
              key={item.id}
              className="flex items-start justify-between gap-4 py-2.5 text-sm"
            >
              <div className="min-w-0">
                <p className="text-foreground">{item.productName}</p>
                <p className="mt-0.5 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted">
                  {item.variantName} · {item.sku} · Qty {item.quantity}
                </p>
              </div>
              <span className="shrink-0 font-mono text-foreground">
                {formatPaise(item.lineTotalPaise)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.18em] text-muted">
            Order total (payable later)
          </span>
          <span className="text-lg font-semibold text-foreground">
            {formatPaise(confirmation.totalPaise)}
          </span>
        </div>
      </div>

      <button type="button" onClick={onContinue} className="btn btn-solid w-full">
        Continue browsing
      </button>
    </div>
  );
}
