import { jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import {
  createOrder,
  type CheckoutCustomerInput,
  type CheckoutItemInput,
} from "@/lib/commerce/repositories/orders";
import { MAX_CART_QUANTITY } from "@/lib/commerce/types";

function parseItems(raw: unknown): CheckoutItemInput[] | null {
  if (!Array.isArray(raw)) return null;
  const items: CheckoutItemInput[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return null;
    const candidate = entry as Record<string, unknown>;
    if (
      typeof candidate.variantId !== "number" ||
      !Number.isInteger(candidate.variantId) ||
      typeof candidate.quantity !== "number" ||
      !Number.isInteger(candidate.quantity) ||
      candidate.quantity < 1 ||
      candidate.quantity > MAX_CART_QUANTITY
    ) {
      return null;
    }
    items.push({
      variantId: candidate.variantId,
      quantity: candidate.quantity,
      expectedUnitPricePaise:
        typeof candidate.expectedUnitPricePaise === "number" &&
        Number.isInteger(candidate.expectedUnitPricePaise)
          ? candidate.expectedUnitPricePaise
          : null,
    });
  }
  return items;
}

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request);
  if (!body.ok) return jsonNoStore({ error: "Invalid request body." }, 400);
  const data = body.data as Record<string, unknown>;
  const items = parseItems(data?.items);
  if (!items || items.length === 0) {
    return jsonNoStore(
      { error: "Add at least one available product to your cart first." },
      422,
    );
  }
  const rawCustomer = (data?.customer ?? {}) as Record<string, unknown>;
  if (rawCustomer.consent !== true) {
    return jsonNoStore(
      {
        error: "Please provide consent to store your details for this order request.",
        fieldErrors: {
          consent: "Consent is required to submit an order request.",
        },
      },
      422,
    );
  }

  const customer: CheckoutCustomerInput = {
    name: typeof rawCustomer.name === "string" ? rawCustomer.name : "",
    mobile: typeof rawCustomer.mobile === "string" ? rawCustomer.mobile : "",
    email: typeof rawCustomer.email === "string" ? rawCustomer.email : null,
    address: typeof rawCustomer.address === "string" ? rawCustomer.address : "",
    pincode: typeof rawCustomer.pincode === "string" ? rawCustomer.pincode : "",
    note: typeof rawCustomer.note === "string" ? rawCustomer.note : null,
  };

  const result = createOrder({
    items,
    customer,
    requiredPriceReview: data?.priceReviewed === false,
  });

  if (!result.ok) {
    const status =
      result.code === "server"
        ? 500
        : result.code === "unavailable" || result.code === "price_changed"
          ? 409
          : 422;
    return jsonNoStore(
      {
        error: result.error,
        code: result.code,
        ...(result.guidance ? { guidance: result.guidance } : {}),
        ...(result.fieldErrors ? { fieldErrors: result.fieldErrors } : {}),
        ...(result.lines ? { lines: result.lines } : {}),
        ...(result.subtotalPaise !== undefined
          ? { subtotalPaise: result.subtotalPaise }
          : {}),
      },
      status,
    );
  }

  const { order } = result;
  return jsonNoStore(
    {
      ok: true,
      order: {
        reference: order.reference,
        createdAt: order.createdAt,
        status: order.status,
        paymentStatus: order.paymentStatus,
        customerName: order.customerName,
        pincode: order.pincode,
        itemCount: order.itemCount,
        subtotalPaise: order.subtotalPaise,
        totalPaise: order.totalPaise,
        items: order.items,
      },
    },
    201,
  );
}
