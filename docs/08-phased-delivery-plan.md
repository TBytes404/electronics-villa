# 08 — Phased Delivery Plan

This is a sequencing proposal, not an estimate. Estimate after client decisions and codebase/backend assessment.

## Phase 0 — Discovery
Approve PRD/use cases; confirm business model, delivery geography, product spreadsheet, pincode list, payment accounts/EMI capability, refund policy, cashback terms/API, warranty provider, admin roles and hosting/backend.

**Exit:** No critical MVP business rule remains ambiguous.

## Phase 1 — Commerce foundation
Backend/database/admin auth; products/variants/pricing; bulk import with validation/preview; search/categories; pincode configuration/check; cart/checkout data capture; order creation and staff order view.

**Exit:** Staff manage catalogue and customer can build an order without live payment.

## Phase 2 — Payments and fulfilment
Pine Labs integration only (D-04); payment initiation/callback/webhook verification/reconciliation; EMI if enabled by the Pine Labs account; order payment states; refund workflow; fulfilment statuses and customer notifications.

**Exit:** Pine Labs UAT covers successful, failed, pending and refunded payment paths.

## Phase 3 — Promotions and after-sales
Monthly offers; checkout eligibility; warranty plans/opt-in; warranty activation references; cashback claim intake/manual review unless official API exists.

**Exit:** Terms and workflows approved and testable.

## Phase 4 — Enquiries, AI and analytics
Contact popup/product enquiries; lead assignment; read-only AI assistant with human escalation; analytics events/dashboard; campaign attribution.

**Exit:** AI uses approved data and safely escalates uncertainty.

## Phase 5 — Marketing and growth
Google Business Profile; Search Console/analytics; campaign landing pages; tracking/reporting; content and review-response routine.

## Suggested MVP boundary
1. Product/variant catalogue.
2. Admin bulk import.
3. Pincode serviceability.
4. Cart and checkout.
5. One payment gateway.
6. Order management.
7. Basic refund workflow.
8. Basic enquiry capture.

Defer advanced AI, automated Samsung cashback, complex warranty integration and marketing automation until external dependencies and commercial rules are confirmed. Pine Labs is the only checkout provider for now; do not build multi-gateway orchestration.

## Risks
| Risk | Impact | Mitigation |
|---|---|---|
| No Pine Labs merchant/UAT credentials | Payment cannot be completed | Client obtains onboarding early |
| Unknown service area | Cannot populate pincodes | Client supplies approved list |
| No stock source | Overselling | Decide manual availability vs POS sync |
| No cashback API | Automation may be impossible | Manual claim workflow first |
| No warranty terms | Cannot accurately sell add-on | Obtain provider agreement |
| Unclear variant pricing | Incorrect charge | Approve SKU/variant sheet |
| Stale AI knowledge | Misleading answers | Approved live sources + escalation |
| Static-only hosting | No secure commerce backend | Select backend/database hosting |
| Scope expansion | Cost/time overrun | Phase delivery and change control |
