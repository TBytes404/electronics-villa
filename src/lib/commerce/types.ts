import type { ProductCategoryId } from "@/data/categories";
import type { ProductMediaKey } from "@/data/media";

export const PRICE_ON_REQUEST = "Price on request" as const;
export const MAX_CART_QUANTITY = 10;

export type ProductStatus = "draft" | "published" | "archived";
export type StockStatus = "in_stock" | "out_of_stock";
export type PincodeState = "serviceable" | "blocked" | "manual";
export type OrderStatus =
  | "new"
  | "contacted"
  | "confirmed"
  | "cancelled"
  | "expired";

export const PRODUCT_STATUSES: readonly ProductStatus[] = [
  "draft",
  "published",
  "archived",
];
export const STOCK_STATUSES: readonly StockStatus[] = [
  "in_stock",
  "out_of_stock",
];
export const PINCODE_STATES: readonly PincodeState[] = [
  "serviceable",
  "blocked",
  "manual",
];
export const ORDER_STATUSES: readonly OrderStatus[] = [
  "new",
  "contacted",
  "confirmed",
  "cancelled",
  "expired",
];

export interface StoreVariant {
  id: number;
  sku: string;
  name: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: StockStatus;
  stockQuantity: number;
  active: boolean;
  /** Active, in stock and carrying a positive selling price. */
  purchasable: boolean;
  priceLabel: string;
}

export interface StoreProduct {
  slug: string;
  name: string;
  categoryId: ProductCategoryId;
  shortDescription: string;
  description: string;
  mediaKey: ProductMediaKey;
  keywords: readonly string[];
  badge?: string;
  variants: readonly StoreVariant[];
}

export interface AdminProductRecord {
  id: number;
  slug: string;
  name: string;
  category: ProductCategoryId;
  shortDescription: string;
  description: string;
  mediaKey: ProductMediaKey;
  keywords: readonly string[];
  badge: string | null;
  status: ProductStatus;
  createdAt: string;
  updatedAt: string;
  variants: readonly AdminVariantRecord[];
}

export interface AdminVariantRecord {
  id: number;
  productId: number;
  sku: string;
  name: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: StockStatus;
  stockQuantity: number;
  active: boolean;
  position: number;
}

export interface PincodeRule {
  pincode: string;
  state: PincodeState;
  note: string | null;
  updatedAt: string;
}

export interface OrderSummary {
  reference: string;
  createdAt: string;
  customerName: string;
  customerMobile: string;
  pincode: string;
  itemCount: number;
  totalPaise: number;
  status: OrderStatus;
  paymentStatus: "unpaid";
}

export interface OrderItemRecord {
  id: number;
  productId: number | null;
  variantId: number | null;
  productName: string;
  productSlug: string;
  variantName: string;
  sku: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export interface OrderDetail extends OrderSummary {
  customerEmail: string | null;
  deliveryAddress: string;
  note: string | null;
  consentAt: string;
  subtotalPaise: number;
  items: readonly OrderItemRecord[];
}

export interface AuditEntry {
  id: number;
  at: string;
  actor: string;
  action: string;
  entityType: string;
  entityRef: string | null;
  outcome: string;
  metadata: Record<string, unknown> | null;
}

export function formatPaise(paise: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export function variantPriceLabel(sellingPricePaise: number | null): string {
  return sellingPricePaise !== null && sellingPricePaise > 0
    ? formatPaise(sellingPricePaise)
    : PRICE_ON_REQUEST;
}

export function isVariantPurchasable(
  variant: Pick<
    AdminVariantRecord,
    "active" | "stockStatus" | "sellingPricePaise"
  >,
): boolean {
  return (
    variant.active &&
    variant.stockStatus === "in_stock" &&
    variant.sellingPricePaise !== null &&
    variant.sellingPricePaise > 0
  );
}
