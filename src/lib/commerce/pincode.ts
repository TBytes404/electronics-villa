import type Database from "better-sqlite3";

import { getPincodeRule } from "@/lib/commerce/repositories/pincodes";

export type PublicPincodeState =
  | "serviceable"
  | "not_serviceable"
  | "manual_confirmation";

export const PINCODE_FORMAT_ERROR =
  "Enter a valid six-digit pincode (for example 110032).";

export type PincodeLookupResult =
  | { ok: false; error: string }
  | {
      ok: true;
      pincode: string;
      state: PublicPincodeState;
      ruleState: string | null;
      message: string;
      guidance: string;
    };

export function isValidPincode(value: string): boolean {
  return /^[1-9][0-9]{5}$/.test(value);
}

export function lookupPincode(
  rawPincode: string,
  db?: Database.Database,
): PincodeLookupResult {
  const pincode = rawPincode.trim();
  if (!isValidPincode(pincode)) {
    return { ok: false, error: PINCODE_FORMAT_ERROR };
  }
  const rule = getPincodeRule(pincode, db);
  if (rule?.state === "serviceable") {
    return {
      ok: true,
      pincode,
      state: "serviceable",
      ruleState: rule.state,
      message: "Delivery is serviceable for this pincode.",
      guidance:
        "You can submit an order request online. Our showroom will confirm stock and availability.",
    };
  }
  if (rule?.state === "manual") {
    return {
      ok: true,
      pincode,
      state: "manual_confirmation",
      ruleState: rule.state,
      message: "Showroom confirmation is required for this pincode.",
      guidance:
        "Online ordering is not available yet for this pincode. Contact the showroom to confirm delivery.",
    };
  }
  if (rule?.state === "blocked") {
    return {
      ok: true,
      pincode,
      state: "not_serviceable",
      ruleState: rule.state,
      message: "Online ordering is not available for this pincode.",
      guidance:
        "Contact the showroom on WhatsApp or by phone to discuss options.",
    };
  }
  return {
    ok: true,
    pincode,
    state: "not_serviceable",
    ruleState: null,
    message: "Online ordering is not available for this pincode.",
    guidance:
      "We do not have this pincode on the serviceable list yet. Contact the showroom to confirm delivery.",
  };
}
