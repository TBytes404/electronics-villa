# 05 — Acceptance Criteria

## Catalogue/variants
- [ ] Admin creates product with multiple variants and unique SKUs.
- [ ] Variant selection updates price and availability.
- [ ] Unavailable variant cannot be purchased.
- [ ] Historical order snapshots do not change when catalogue data changes.

## Delivery
- [ ] Invalid pincode is rejected.
- [ ] Configured serviceable and blocked pincodes return correct result.
- [ ] Unknown pincode returns manual confirmation or unavailable per policy, never assumed serviceable.
- [ ] Product/category restrictions apply and checkout rechecks serviceability.

## Cart/checkout
- [ ] Add/update/remove cart items works and totals recalculate.
- [ ] Required contact/address fields validate.
- [ ] Server recalculates price, discounts, fees and total.
- [ ] Changed price/offer/availability requires customer reconfirmation.
- [ ] Browser redirect alone cannot mark order paid.

## Payments/EMI
- [ ] Only configured methods appear.
- [ ] Payment initiation and secrets remain server-side.
- [ ] Valid callback/status updates payment once; invalid signature is rejected.
- [ ] Duplicate callbacks do not duplicate fulfilment.
- [ ] Pending/unknown states remain unfulfilled pending reconciliation.
- [ ] EMI information comes from provider/approved source with conditions.
- [ ] Payment is traceable by provider reference.

## Refunds
- [ ] Only authorised roles can approve/initiate refunds.
- [ ] Cumulative refund cannot exceed refundable captured amount.
- [ ] Duplicate initiation is prevented.
- [ ] Pending/failed refund is not shown as completed.
- [ ] Refund history is visible to authorised staff.

## Offers/imports
- [ ] Offer can be drafted/scheduled and activates/expires correctly.
- [ ] Targeting, stacking and checkout eligibility are enforced server-side.
- [ ] Import template is downloadable; invalid headers/files are rejected.
- [ ] Duplicate SKU rows are flagged.
- [ ] Preview shows create/update and price changes; no mutation before confirmation.
- [ ] Row errors and import history are available.

## Cashback/warranty
- [ ] Cashback terms and no-guarantee disclaimer are shown.
- [ ] Duplicate serial/programme claim is flagged and serial access restricted.
- [ ] Manual review is supported if no official API exists.
- [ ] Warranty plan shows eligibility, terms, exclusions, provider and price.
- [ ] Warranty is opt-in; accepted terms version is stored.
- [ ] Warranty is not marked active before provider confirmation.

## Enquiries/AI
- [ ] Popup is dismissible and respects configured frequency.
- [ ] Enquiry validates, rate-limits and stores source/product context.
- [ ] Staff can assign/update leads.
- [ ] AI answers only from approved data and escalates uncertainty.
- [ ] AI does not invent stock, price, delivery, EMI, cashback or warranty claims.
- [ ] AI asks permission before collecting contact details.
- [ ] AI cannot initiate payment/refund or mutate orders.

## Analytics/security/quality
- [ ] Events are measured without payment credentials.
- [ ] Campaign attribution works where configured/consented.
- [ ] Admin routes/server actions enforce permissions.
- [ ] Sensitive actions create audit records.
- [ ] HTTPS, secure session settings and backup/restore process are verified.
- [ ] Forms are labelled and keyboard accessible; reduced-motion is respected.
- [ ] No broken images/dead buttons; desktop/mobile layouts tested.
