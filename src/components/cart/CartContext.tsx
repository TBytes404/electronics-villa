"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Product, ProductVariantOption } from "@/data/products";
import { MAX_CART_QUANTITY } from "@/lib/commerce/types";

export interface CartItem {
  variantId: number;
  productSlug: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPricePaise: number;
  quantity: number;
}

export interface AddToCartResult {
  ok: boolean;
  message?: string;
}

export interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  cartOpen: boolean;
  itemCount: number;
  subtotalPaise: number;
  addItem: (
    product: Pick<Product, "slug" | "name">,
    variant: ProductVariantOption,
    quantity?: number,
  ) => AddToCartResult;
  updateQuantity: (variantId: number, quantity: number) => void;
  removeItem: (variantId: number) => void;
  replaceItems: (items: CartItem[]) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const STORAGE_KEY = "ev_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.variantId === "number" &&
    typeof item.productSlug === "string" &&
    typeof item.productName === "string" &&
    typeof item.variantName === "string" &&
    typeof item.sku === "string" &&
    typeof item.unitPricePaise === "number" &&
    item.unitPricePaise > 0 &&
    typeof item.quantity === "number" &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_CART_QUANTITY
  );
}

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<number>();
    return parsed.filter((entry): entry is CartItem => {
      if (!isCartItem(entry) || seen.has(entry.variantId)) return false;
      seen.add(entry.variantId);
      return true;
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    // Hydrate guest cart from localStorage after mount (client-only storage).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(readStoredCart());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage may be unavailable (private mode/quota); the in-memory cart still works.
    }
  }, [items, ready]);

  const addItem = useCallback(
    (
      product: Pick<Product, "slug" | "name">,
      variant: ProductVariantOption,
      quantity = 1,
    ): AddToCartResult => {
      if (!variant.purchasable || !variant.sellingPricePaise || variant.sellingPricePaise <= 0) {
        return {
          ok: false,
          message: "This option is not available to order online right now.",
        };
      }
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_CART_QUANTITY
      ) {
        return {
          ok: false,
          message: `Choose a quantity between 1 and ${MAX_CART_QUANTITY}.`,
        };
      }
      let result: AddToCartResult = { ok: true };
      setItems((current) => {
        const existing = current.find((item) => item.variantId === variant.id);
        if (existing) {
          const nextQuantity = existing.quantity + quantity;
          if (nextQuantity > MAX_CART_QUANTITY) {
            result = {
              ok: false,
              message: `You can order up to ${MAX_CART_QUANTITY} units of this option.`,
            };
            return current;
          }
          return current.map((item) =>
            item.variantId === variant.id
              ? {
                  ...item,
                  unitPricePaise: variant.sellingPricePaise as number,
                  quantity: nextQuantity,
                }
              : item,
          );
        }
        return [
          ...current,
          {
            variantId: variant.id,
            productSlug: product.slug,
            productName: product.name,
            variantName: variant.name,
            sku: variant.sku,
            unitPricePaise: variant.sellingPricePaise as number,
            quantity,
          },
        ];
      });
      return result;
    },
    [],
  );

  const updateQuantity = useCallback((variantId: number, quantity: number) => {
    if (!Number.isInteger(quantity)) return;
    if (quantity < 1) return;
    const clamped = Math.min(quantity, MAX_CART_QUANTITY);
    setItems((current) =>
      current.map((item) =>
        item.variantId === variantId ? { ...item, quantity: clamped } : item,
      ),
    );
  }, []);

  const removeItem = useCallback((variantId: number) => {
    setItems((current) => current.filter((item) => item.variantId !== variantId));
  }, []);

  const replaceItems = useCallback((next: CartItem[]) => {
    setItems(next);
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const openCart = useCallback(() => setCartOpen(true), []);
  const closeCart = useCallback(() => setCartOpen(false), []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );
  const subtotalPaise = useMemo(
    () =>
      items.reduce((sum, item) => sum + item.unitPricePaise * item.quantity, 0),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      cartOpen,
      itemCount,
      subtotalPaise,
      addItem,
      updateQuantity,
      removeItem,
      replaceItems,
      clearCart,
      openCart,
      closeCart,
    }),
    [
      items,
      ready,
      cartOpen,
      itemCount,
      subtotalPaise,
      addItem,
      updateQuantity,
      removeItem,
      replaceItems,
      clearCart,
      openCart,
      closeCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
