import type { Product } from "@/data/products";
import { listPublishedProducts } from "@/lib/commerce/repositories/products";
import { formatPaise } from "@/lib/commerce/types";

/**
 * Server-side mapper from DB catalogue records to the storefront Product shape.
 * Runs per request so admin price/catalogue changes appear without a rebuild.
 */
export function getStorefrontProducts(): Product[] {
  return listPublishedProducts().map((storeProduct) => {
    const variantOptions = storeProduct.variants;
    const purchasable = variantOptions.filter((variant) => variant.purchasable);
    const lowestPaise = purchasable.length
      ? Math.min(...purchasable.map((variant) => variant.sellingPricePaise as number))
      : null;
    return {
      slug: storeProduct.slug,
      name: storeProduct.name,
      categoryId: storeProduct.categoryId,
      shortDescription: storeProduct.shortDescription,
      description: storeProduct.description,
      mediaKey: storeProduct.mediaKey,
      keywords: storeProduct.keywords,
      ...(storeProduct.badge ? { badge: storeProduct.badge } : {}),
      variants: variantOptions.map((variant) => variant.name),
      variantOptions,
      priceLabel:
        lowestPaise !== null
          ? `From ${formatPaise(lowestPaise)}`
          : "Price on request",
    };
  });
}
