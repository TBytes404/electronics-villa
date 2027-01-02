import { getProductBySlug, type ProductSlug } from "@/data/products";
import { siteConfig } from "@/data/site";

export interface EnquiryReference {
  productSlug: ProductSlug;
  variantLabel?: string;
  productName?: string;
}

/**
 * Plain-text enquiry message shared by the WhatsApp and email channels.
 */
export function buildEnquiryMessage(
  reference: EnquiryReference | null = null,
): string {
  const product = reference
    ? getProductBySlug(reference.productSlug)
    : undefined;
  const productName = reference?.productName ?? product?.name;

  const lines = ["Hello Electronics Villa,"];

  if (productName) {
    const option = reference?.variantLabel
      ? ` (${reference.variantLabel})`
      : "";
    lines.push(
      "",
      `I'm interested in the ${productName}${option}. Please share the showroom price, availability and any current offers.`,
    );
  } else {
    lines.push(
      "",
      "I'd like to know more about the Samsung products at your showroom. Please share availability, pricing and current offers.",
    );
  }

  lines.push("", "Thank you.");
  return lines.join("\n");
}

/**
 * WhatsApp deep link with the enquiry message pre-filled.
 */
export function buildWhatsAppHref(
  reference: EnquiryReference | null = null,
  number: string = siteConfig.whatsappNumber,
): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(
    buildEnquiryMessage(reference),
  )}`;
}

/**
 * Build an encoded mailto draft for product or general showroom enquiries.
 */
export function buildEnquiryMailto(
  reference: EnquiryReference | null = null,
  email: string = siteConfig.enquiryEmail,
): string {
  const product = reference
    ? getProductBySlug(reference.productSlug)
    : undefined;
  const productName = reference?.productName ?? product?.name;

  const subject = productName
    ? `Product enquiry: ${productName}`
    : "Product enquiry: Electronics Villa";

  const subjectParam = encodeURIComponent(subject);
  const bodyParam = encodeURIComponent(buildEnquiryMessage(reference));

  return `mailto:${email}?subject=${subjectParam}&body=${bodyParam}`;
}
