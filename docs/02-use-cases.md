# 02 — Use Cases

## UC-01 Browse product and select variant
**Actor:** Visitor. **Precondition:** Published products/variants exist.
1. Visitor browses/searches a category.
2. Opens a product and views details, images and variants.
3. Selects a variant; system displays its price and availability.
4. Visitor checks delivery or adds it to cart.

**Exceptions:** No results → useful empty state/enquiry. Unavailable variant → prevent checkout. Price changed → refresh and explain before cart/checkout.

## UC-02 Check delivery by pincode
**Actor:** Visitor/customer. **Precondition:** Serviceability rules configured.
1. Customer enters six-digit pincode.
2. System validates format and checks product/category rules.
3. System returns serviceable, not serviceable or manual confirmation.
4. Show delivery/installation estimate only if approved data exists.

**Exceptions:** Unknown pincode must not be assumed serviceable. If lookup fails, offer staff enquiry rather than a false promise. Checkout rechecks serviceability.

## UC-03 Place order and pay
**Actor:** Customer; supporting actor: payment provider.
1. Add variants to cart and review totals.
2. Enter contact and delivery details.
3. Server revalidates price, offer, stock and pincode.
4. Create pending order and payment attempt.
5. Customer selects available method/EMI and completes provider checkout.
6. Server verifies callback/status with provider.
7. Update order/payment state and show appropriate result.

**Exceptions:** Declined → retry if policy permits. Pending/unknown → do not fulfil; reconcile. Browser closes → webhook/status query updates. Duplicate callback → process once.

## UC-04 Admin bulk-imports catalogue
**Actor:** Catalogue manager.
1. Download template and prepare SKU/variant rows.
2. Upload file; system validates headers, types, required fields and duplicate keys.
3. Show row errors and create/update preview.
4. Admin corrects errors or confirms valid rows.
5. System applies batch and records job/outcome.

**Exceptions:** Invalid template → reject without mutation. Duplicate SKU → flag. Partial failure → report exact row outcomes; do not claim full success.

## UC-05 Create monthly offer
**Actor:** Offer manager.
1. Create offer and select target products/variants/categories/brands.
2. Enter discount, dates, eligibility, usage and stacking rules.
3. Preview and publish/schedule.
4. System activates/expires according to dates.
5. Checkout revalidates eligibility.

**Exceptions:** Conflicting offers follow approved stacking policy. Expired offer is recalculated and explained.

## UC-06 Request/process refund
**Actors:** Customer and finance/admin operator.
1. Customer submits request and reason.
2. Staff checks order fulfilment, policy and refundable amount.
3. Authorised staff approves/rejects.
4. Approved refund is initiated against original provider transaction where supported.
5. Store provider reference; fetch/receive status.
6. Show final state to authorised staff/customer.

**Exceptions:** Uncaptured payment → cancellation, not payment refund. Prevent duplicate or over-refund. Provider timeout → pending reconciliation, not success. Cash/offline payment → manual finance workflow.

## UC-07 Submit Samsung cashback details
**Actors:** Customer, sales/admin staff.
1. Show identified programme terms and no-guarantee disclaimer.
2. Customer submits serial, invoice/order and purchase details.
3. Validate fields and duplicate claim.
4. Staff reviews and records submitted/approved/rejected/needs-information state.
5. Customer receives status where available.

**Exceptions:** Expired/ineligible programme → explain. No official verification API → manual review; never claim automatic validation.

## UC-08 Submit contact/product enquiry
**Actor:** Visitor; supporting actor: sales staff.
1. Visitor opens product enquiry or popup.
2. Enters contact and question; consent where required.
3. System validates, rate-limits and stores source/product context.
4. Confirms receipt; staff assigns and follows up.

## UC-09 Ask AI assistant
**Actors:** Visitor, AI assistant, sales staff.
1. Visitor asks product/offer/delivery/policy question.
2. Assistant retrieves approved current data and responds with qualification.
3. If data is missing or uncertain, assistant says so and offers human follow-up.
4. With permission, capture contact details and create lead.

**Safety:** No invented prices/stock/EMI approval/cashback/warranty/delivery promises. No autonomous payment, refund or order mutation.

## UC-10 Add warranty plan
**Actor:** Customer; supporting actor: warranty provider.
1. Show only eligible plans for selected variant.
2. Customer reviews price, duration, coverage, exclusions and provider.
3. Customer explicitly opts in or declines.
4. Store accepted terms version and price with order.
5. Attach certificate/reference after provider activation.

## UC-11 Review analytics
**Actor:** Admin/marketing operator.
1. Open analytics dashboard.
2. Review traffic, acquisition, landing pages and product/enquiry/checkout events.
3. Filter by date/campaign/device where available.
4. Export/report metrics without exposing unnecessary personal data.

## UC-12 Manage serviceable pincodes
**Actor:** Operations/admin.
1. Add/edit pincode or upload validated batch.
2. Set serviceability, applicable category/product restrictions and approved fee/ETA.
3. Preview and confirm changes.
4. System records actor/time and applies rules to future checks.
