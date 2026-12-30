import { getProductBySlug, PRICE_LABEL, type ProductSlug } from "@/data/products";
import { siteConfig } from "@/data/site";

export interface EnquiryReference {
  productSlug: ProductSlug;
  variantLabel?: string;
}

/**
 * Build an encoded mailto draft for product or general showroom enquiries.
 */
export function buildEnquiryMailto(
  reference: EnquiryReference | null,
  email: string = siteConfig.enquiryEmail,
): string {
  const product = reference
    ? getProductBySlug(reference.productSlug)
    : undefined;
  const productName = product?.name;

  const subject = productName
    ? `Product enquiry: ${productName}`
    : "Product enquiry: Electronics Villa";

  const bodyLines = [
    "Hello Electronics Villa,",
    "",
    productName
      ? `I would like to know more about the ${productName} (${PRICE_LABEL}). Please share availability, pricing and any current offers.`
      : "I would like to know more about the Samsung products available at Electronics Villa.",
  ];

  if (productName && reference?.variantLabel) {
    bodyLines.push(`Preferred option: ${reference.variantLabel}`);
  }

  bodyLines.push(
    "",
    "Thank you,",
    "",
  );

  const subjectParam = encodeURIComponent(subject);
  const bodyParam = encodeURIComponent(bodyLines.join("\n"));

  return `mailto:${email}?subject=${subjectParam}&body=${bodyParam}`;
}
