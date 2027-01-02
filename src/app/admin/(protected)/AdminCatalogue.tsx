"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { getCategoryLabel, PRODUCT_CATEGORY_IDS } from "@/data/categories";
import { productMedia } from "@/data/media";
import type { AdminProductRecord } from "@/lib/commerce/types";

interface DraftVariant {
  id?: number;
  sku: string;
  name: string;
  colour: string;
  capacity: string;
  modelNumber: string;
  mrp: string;
  price: string;
  stockStatus: "in_stock" | "out_of_stock";
  stockQuantity: string;
  active: boolean;
}

interface DraftProduct {
  id?: number;
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  mediaKey: string;
  keywords: string;
  badge: string;
  status: "draft" | "published" | "archived";
  variants: DraftVariant[];
}

const inputClass =
  "min-h-9 w-full border border-line bg-background/70 px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted focus:border-accent-soft";
const labelClass =
  "mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted";

function paiseToRupees(paise: number | null): string {
  return paise === null ? "" : String(paise / 100);
}

function parseRupees(raw: string): number | null | "invalid" {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return "invalid";
  const [whole, fraction = ""] = trimmed.split(".");
  const paise =
    Number(whole) * 100 + Number(`${fraction}00`.slice(0, 2));
  return Number.isSafeInteger(paise) && paise >= 0 ? paise : "invalid";
}

function toDraftVariant(variant: AdminProductRecord["variants"][number]): DraftVariant {
  return {
    id: variant.id,
    sku: variant.sku,
    name: variant.name,
    colour: variant.colour ?? "",
    capacity: variant.capacity ?? "",
    modelNumber: variant.modelNumber ?? "",
    mrp: paiseToRupees(variant.mrpPaise),
    price: paiseToRupees(variant.sellingPricePaise),
    stockStatus: variant.stockStatus,
    stockQuantity: String(variant.stockQuantity),
    active: variant.active,
  };
}

function toDraft(product: AdminProductRecord): DraftProduct {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    category: product.category,
    shortDescription: product.shortDescription,
    description: product.description,
    mediaKey: product.mediaKey,
    keywords: product.keywords.join(", "),
    badge: product.badge ?? "",
    status: product.status,
    variants: product.variants.map(toDraftVariant),
  };
}

function newDraft(): DraftProduct {
  return {
    slug: "",
    name: "",
    category: "smartphones",
    shortDescription: "",
    description: "",
    mediaKey: "galaxy-s-series",
    keywords: "",
    badge: "",
    status: "draft",
    variants: [
      {
        sku: "",
        name: "Standard",
        colour: "",
        capacity: "",
        modelNumber: "",
        mrp: "",
        price: "",
        stockStatus: "out_of_stock",
        stockQuantity: "0",
        active: true,
      },
    ],
  };
}

export function AdminCatalogue({
  initialProducts,
}: {
  initialProducts: AdminProductRecord[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<DraftProduct | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function startEdit(product: AdminProductRecord) {
    setEditing(toDraft(product));
    setFieldErrors({});
    setFormError(null);
    setMessage(null);
  }

  function startNew() {
    setEditing(newDraft());
    setFieldErrors({});
    setFormError(null);
    setMessage(null);
  }

  function updateDraft(patch: Partial<DraftProduct>) {
    setEditing((current) => (current ? { ...current, ...patch } : current));
  }

  function updateVariant(index: number, patch: Partial<DraftVariant>) {
    setEditing((current) => {
      if (!current) return current;
      return {
        ...current,
        variants: current.variants.map((variant, i) =>
          i === index ? { ...variant, ...patch } : variant,
        ),
      };
    });
  }

  function addVariant() {
    setEditing((current) =>
      current
        ? {
            ...current,
            variants: [
              ...current.variants,
              {
                sku: "",
                name: "",
                colour: "",
                capacity: "",
                modelNumber: "",
                mrp: "",
                price: "",
                stockStatus: "out_of_stock",
                stockQuantity: "0",
                active: true,
              },
            ],
          }
        : current,
    );
  }

  function removeVariant(index: number) {
    setEditing((current) =>
      current
        ? {
            ...current,
            variants: current.variants.filter((_, i) => i !== index),
          }
        : current,
    );
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setFormError(null);
    setFieldErrors({});
    const localErrors: Record<string, string> = {};
    const variants = editing.variants.map((variant, index) => {
      const mrpPaise = parseRupees(variant.mrp);
      if (mrpPaise === "invalid") {
        localErrors[`variants.${index}.mrpPaise`] = "Enter a non-negative amount with up to 2 decimals, or leave blank.";
      }
      const pricePaise = parseRupees(variant.price);
      if (pricePaise === "invalid") {
        localErrors[`variants.${index}.sellingPricePaise`] = "Enter a non-negative amount with up to 2 decimals, or leave blank.";
      }
      const quantity = Number(variant.stockQuantity);
      if (!Number.isInteger(quantity) || quantity < 0) {
        localErrors[`variants.${index}.stockQuantity`] = "Enter a whole number of 0 or more.";
      }
      return {
        ...(variant.id !== undefined ? { id: variant.id } : {}),
        sku: variant.sku,
        name: variant.name,
        colour: variant.colour || null,
        capacity: variant.capacity || null,
        modelNumber: variant.modelNumber || null,
        mrpPaise: mrpPaise === "invalid" ? null : mrpPaise,
        sellingPricePaise: pricePaise === "invalid" ? null : pricePaise,
        stockStatus: variant.stockStatus,
        stockQuantity: Number.isInteger(quantity) && quantity >= 0 ? quantity : 0,
        active: variant.active,
      };
    });
    if (Object.keys(localErrors).length > 0) {
      setFieldErrors(localErrors);
      setFormError("Please correct the highlighted fields.");
      return;
    }

    setSaving(true);
    try {
      const isEdit = editing.id !== undefined;
      const response = await fetch(
        isEdit ? `/api/admin/products/${editing.id}` : "/api/admin/products",
        {
          method: isEdit ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            slug: editing.slug,
            name: editing.name,
            category: editing.category,
            shortDescription: editing.shortDescription,
            description: editing.description,
            mediaKey: editing.mediaKey,
            keywords: editing.keywords
              .split(",")
              .map((keyword) => keyword.trim())
              .filter(Boolean),
            badge: editing.badge || null,
            status: editing.status,
            variants,
          }),
        },
      );
      const data = (await response.json()) as {
        error?: string;
        fieldErrors?: Record<string, string>;
        product?: AdminProductRecord;
      };
      if (!response.ok || !data.product) {
        setFormError(data.error ?? "Could not save the product.");
        setFieldErrors(data.fieldErrors ?? {});
        return;
      }
      setMessage(`Saved ${data.product.name}. Storefront reads the published catalogue on the next load.`);
      setEditing(null);
      router.refresh();
    } catch {
      setFormError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
            Products &amp; variants
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted">
            Publish products and set variant-level selling prices and stock.
            Only published products with a positive price and in-stock variant
            can be added to the storefront cart.
          </p>
        </div>
        <button type="button" onClick={startNew} className="btn btn-solid min-h-9 px-4 py-0 text-xs">
          New product
        </button>
      </div>

      {message ? (
        <p role="status" className="border border-emerald-400/40 bg-emerald-950/20 p-3 text-sm text-emerald-100">
          {message}
        </p>
      ) : null}

      {editing ? (
        <form
          onSubmit={handleSave}
          noValidate
          className="space-y-5 border border-line/70 bg-surface/50 p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 pb-4">
            <h2 className="text-lg font-semibold">
              {editing.id !== undefined ? `Edit product #${editing.id}` : "New product"}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setFieldErrors({});
                setFormError(null);
              }}
              className="btn btn-outline min-h-8 px-3 py-0 text-xs"
            >
              Cancel
            </button>
          </div>

          {formError ? (
            <p role="alert" className="border border-rose-400/40 bg-rose-950/20 p-3 text-sm text-rose-100">
              {formError}
            </p>
          ) : null}

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="product-name" className={labelClass}>Name *</label>
              <input id="product-name" value={editing.name} onChange={(e) => updateDraft({ name: e.target.value })} className={inputClass} />
              {fieldErrors.name ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.name}</p> : null}
            </div>
            <div>
              <label htmlFor="product-slug" className={labelClass}>Slug *</label>
              <input id="product-slug" value={editing.slug} onChange={(e) => updateDraft({ slug: e.target.value })} className={inputClass} placeholder="galaxy-s-series" />
              {fieldErrors.slug ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.slug}</p> : null}
            </div>
            <div>
              <label htmlFor="product-category" className={labelClass}>Category *</label>
              <select id="product-category" value={editing.category} onChange={(e) => updateDraft({ category: e.target.value })} className={inputClass}>
                {PRODUCT_CATEGORY_IDS.map((category) => (
                  <option key={category} value={category}>{getCategoryLabel(category)}</option>
                ))}
              </select>
              {fieldErrors.category ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.category}</p> : null}
            </div>
            <div>
              <label htmlFor="product-media" className={labelClass}>Media reference *</label>
              <select id="product-media" value={editing.mediaKey} onChange={(e) => updateDraft({ mediaKey: e.target.value })} className={inputClass}>
                {Object.keys(productMedia).map((key) => (
                  <option key={key} value={key}>{key}</option>
                ))}
              </select>
              {fieldErrors.mediaKey ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.mediaKey}</p> : null}
            </div>
            <div>
              <label htmlFor="product-status" className={labelClass}>Status *</label>
              <select id="product-status" value={editing.status} onChange={(e) => updateDraft({ status: e.target.value as DraftProduct["status"] })} className={inputClass}>
                <option value="draft">Draft (hidden)</option>
                <option value="published">Published (live)</option>
                <option value="archived">Archived (hidden)</option>
              </select>
            </div>
            <div>
              <label htmlFor="product-badge" className={labelClass}>Badge (optional)</label>
              <input id="product-badge" value={editing.badge} onChange={(e) => updateDraft({ badge: e.target.value })} className={inputClass} placeholder="Featured" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="product-short" className={labelClass}>Short description</label>
              <input id="product-short" value={editing.shortDescription} onChange={(e) => updateDraft({ shortDescription: e.target.value })} className={inputClass} />
              {fieldErrors.shortDescription ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.shortDescription}</p> : null}
            </div>
            <div>
              <label htmlFor="product-keywords" className={labelClass}>Keywords (comma separated)</label>
              <input id="product-keywords" value={editing.keywords} onChange={(e) => updateDraft({ keywords: e.target.value })} className={inputClass} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="product-description" className={labelClass}>Description</label>
              <textarea id="product-description" rows={3} value={editing.description} onChange={(e) => updateDraft({ description: e.target.value })} className={inputClass} />
              {fieldErrors.description ? <p className="mt-1 text-xs text-rose-200">{fieldErrors.description}</p> : null}
            </div>
          </div>

          <div className="space-y-4 border-t border-line/70 pt-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
                Variants
              </h3>
              <button type="button" onClick={addVariant} className="btn btn-outline min-h-8 px-3 py-0 text-xs">
                Add variant
              </button>
            </div>
            {fieldErrors.variants ? <p className="text-xs text-rose-200">{fieldErrors.variants}</p> : null}

            {editing.variants.map((variant, index) => (
              <div key={variant.id ?? `new-${index}`} className="space-y-3 border border-line/70 bg-background/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-muted">
                    Variant {index + 1}{variant.id ? ` · #${variant.id}` : ""}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeVariant(index)}
                    disabled={editing.variants.length <= 1}
                    className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-rose-200 disabled:opacity-40"
                  >
                    Remove
                  </button>
                </div>
                <div className="grid gap-3 md:grid-cols-4">
                  <div>
                    <label htmlFor={`variant-sku-${index}`} className={labelClass}>SKU *</label>
                    <input id={`variant-sku-${index}`} value={variant.sku} onChange={(e) => updateVariant(index, { sku: e.target.value })} className={inputClass} placeholder="EV-GALAXY-S-BLACK" />
                    {fieldErrors[`variants.${index}.sku`] ? <p className="mt-1 text-xs text-rose-200">{fieldErrors[`variants.${index}.sku`]}</p> : null}
                  </div>
                  <div>
                    <label htmlFor={`variant-name-${index}`} className={labelClass}>Variant name *</label>
                    <input id={`variant-name-${index}`} value={variant.name} onChange={(e) => updateVariant(index, { name: e.target.value })} className={inputClass} placeholder="Phantom Black 256GB" />
                    {fieldErrors[`variants.${index}.name`] ? <p className="mt-1 text-xs text-rose-200">{fieldErrors[`variants.${index}.name`]}</p> : null}
                  </div>
                  <div>
                    <label htmlFor={`variant-colour-${index}`} className={labelClass}>Colour</label>
                    <input id={`variant-colour-${index}`} value={variant.colour} onChange={(e) => updateVariant(index, { colour: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor={`variant-capacity-${index}`} className={labelClass}>Capacity / storage</label>
                    <input id={`variant-capacity-${index}`} value={variant.capacity} onChange={(e) => updateVariant(index, { capacity: e.target.value })} className={inputClass} placeholder="256GB / 65-inch" />
                  </div>
                  <div>
                    <label htmlFor={`variant-model-${index}`} className={labelClass}>Model number</label>
                    <input id={`variant-model-${index}`} value={variant.modelNumber} onChange={(e) => updateVariant(index, { modelNumber: e.target.value })} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor={`variant-mrp-${index}`} className={labelClass}>MRP (₹)</label>
                    <input id={`variant-mrp-${index}`} inputMode="decimal" value={variant.mrp} onChange={(e) => updateVariant(index, { mrp: e.target.value })} className={inputClass} placeholder="Optional" />
                    {fieldErrors[`variants.${index}.mrpPaise`] ? <p className="mt-1 text-xs text-rose-200">{fieldErrors[`variants.${index}.mrpPaise`]}</p> : null}
                  </div>
                  <div>
                    <label htmlFor={`variant-price-${index}`} className={labelClass}>Selling price (₹)</label>
                    <input id={`variant-price-${index}`} inputMode="decimal" value={variant.price} onChange={(e) => updateVariant(index, { price: e.target.value })} className={inputClass} placeholder="Blank = Price on request" />
                    {fieldErrors[`variants.${index}.sellingPricePaise`] ? <p className="mt-1 text-xs text-rose-200">{fieldErrors[`variants.${index}.sellingPricePaise`]}</p> : null}
                  </div>
                  <div>
                    <label htmlFor={`variant-stock-${index}`} className={labelClass}>Stock status</label>
                    <select id={`variant-stock-${index}`} value={variant.stockStatus} onChange={(e) => updateVariant(index, { stockStatus: e.target.value as DraftVariant["stockStatus"] })} className={inputClass}>
                      <option value="out_of_stock">Out of stock / unavailable</option>
                      <option value="in_stock">In stock</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor={`variant-qty-${index}`} className={labelClass}>Stock quantity</label>
                    <input id={`variant-qty-${index}`} inputMode="numeric" value={variant.stockQuantity} onChange={(e) => updateVariant(index, { stockQuantity: e.target.value })} className={inputClass} />
                    {fieldErrors[`variants.${index}.stockQuantity`] ? <p className="mt-1 text-xs text-rose-200">{fieldErrors[`variants.${index}.stockQuantity`]}</p> : null}
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-muted">
                  <input type="checkbox" checked={variant.active} onChange={(e) => updateVariant(index, { active: e.target.checked })} className="size-4 accent-[var(--primary)]" />
                  Active (visible on storefront)
                </label>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-line/70 pt-5">
            <button type="submit" disabled={saving} className="btn btn-solid min-h-10 disabled:opacity-60">
              {saving ? "Saving…" : "Save product"}
            </button>
            <p className="text-xs text-muted">
              Selling price blank or 0 shows &ldquo;Price on request&rdquo; and cannot be added to cart.
            </p>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto border border-line/70">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead className="bg-surface/70 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Category</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Variants</th>
              <th className="px-4 py-3 font-medium">Priced &amp; in stock</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {initialProducts.map((product) => {
              const purchasable = product.variants.filter(
                (variant) =>
                  variant.active &&
                  variant.stockStatus === "in_stock" &&
                  variant.sellingPricePaise !== null &&
                  variant.sellingPricePaise > 0,
              ).length;
              return (
                <tr key={product.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-foreground">{product.name}</p>
                    <p className="font-mono text-[0.68rem] text-muted">{product.slug}</p>
                  </td>
                  <td className="px-4 py-3 text-muted">{getCategoryLabel(product.category)}</td>
                  <td className="px-4 py-3">
                    <span className="border border-line px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-foreground">
                      {product.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted">{product.variants.length}</td>
                  <td className="px-4 py-3 text-muted">{purchasable}</td>
                  <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{product.updatedAt}</td>
                  <td className="px-4 py-3">
                    <button type="button" onClick={() => startEdit(product)} className="btn btn-outline min-h-8 px-3 py-0 text-xs">
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
