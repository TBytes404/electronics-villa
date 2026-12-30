import { getCategoryLabel } from "@/data/categories";
import type { Product } from "@/data/products";

/** Normalize case, diacritics, and whitespace for catalog search. */
export function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}

/**
 * Pure catalog search. Empty query returns all products. Matches across
 * name, category label, keywords, and descriptions, ignoring case/diacritics.
 */
export function searchProducts(
  products: readonly Product[],
  query: string,
): Product[] {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) {
    return [...products];
  }

  const tokens = normalizedQuery.split(" ").filter(Boolean);

  return products.filter((product) => {
    const haystack = normalizeSearchText(
      [
        product.name,
        getCategoryLabel(product.categoryId),
        product.keywords.join(" "),
        product.shortDescription,
        product.description,
      ].join(" "),
    );

    return tokens.every((token) => haystack.includes(token));
  });
}
