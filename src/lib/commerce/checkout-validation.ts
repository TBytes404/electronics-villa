export interface CheckoutFormFields {
  name: string;
  mobile: string;
  email: string;
  address: string;
  pincode: string;
  note: string;
  consent: boolean;
}

export function validateCheckoutFields(
  fields: CheckoutFormFields,
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (fields.name.trim().length < 2) {
    errors.name = "Enter your full name.";
  }
  if (!/^[6-9][0-9]{9}$/.test(fields.mobile.replace(/\s+/g, ""))) {
    errors.mobile = "Enter a valid 10-digit Indian mobile number.";
  }
  const email = fields.email.trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address or leave it blank.";
  }
  if (fields.address.trim().length < 10) {
    errors.address = "Enter your full delivery address (at least 10 characters).";
  }
  if (!/^[1-9][0-9]{5}$/.test(fields.pincode.trim())) {
    errors.pincode = "Enter a valid six-digit pincode.";
  }
  if (fields.note.trim().length > 500) {
    errors.note = "Note must be 500 characters or fewer.";
  }
  if (!fields.consent) {
    errors.consent = "Consent is required to submit an order request.";
  }
  return errors;
}
