# 01 — Product Requirements Document

## Product summary
Electronics Villa is to evolve from a Samsung-focused product catalogue into a retail platform supporting product discovery, variant-specific pricing, pincode delivery checks, cart/checkout, online payment and EMI, promotions, enquiries and administration. It also needs refund operations, Samsung serial-number cashback intake, optional warranty add-ons, visitor analytics and marketing integrations.

## Goals
1. Show accurate products, variants, prices and offers.
2. Let customers check delivery eligibility.
3. Support an agreed checkout/payment provider configuration.
4. Make refunds and payment reconciliation traceable.
5. Let staff manage catalogue, variants, prices, offers and imports.
6. Capture enquiries and route them to staff or an AI-assisted workflow.
7. Measure site activity and campaign outcomes.

## Actors
Visitor; Customer; Sales staff; Catalogue manager; Offer manager; Order operator; Finance/admin operator; Super administrator; AI enquiry assistant; Payment provider; Samsung/cashback programme; Warranty provider.

## Functional requirements
Priority is provisional: P0 launch blocker, P1 important, P2 later.

### Catalogue and variants
- FR-CAT-01 (P0): Staff can create, edit, publish, unpublish and archive products.
- FR-CAT-02 (P0): A product can have multiple variants, each with a unique SKU/internal identifier.
- FR-CAT-03 (P0): Variant attributes support category-specific values such as colour, storage, capacity, model and finish.
- FR-CAT-04 (P0): Each variant has its own selling price, MRP, availability and optional promotional price.
- FR-CAT-05 (P0): Selecting a variant updates displayed price and availability.
- FR-CAT-06 (P1): Product supports brand, category, description, specifications, images and warranty information.
- FR-CAT-07 (P1): Search and category filters.

### Pincode delivery serviceability
- FR-DEL-01 (P0): Customer can enter a six-digit Indian pincode.
- FR-DEL-02 (P0): System returns serviceable / not serviceable / manual confirmation.
- FR-DEL-03 (P0): Authorised staff can manage serviceability rules.
- FR-DEL-04 (P1): Rules may vary by product/category for bulky goods or installation.
- FR-DEL-05 (P1): Show delivery fee, ETA and installation only when supported by approved rules.
- FR-DEL-06 (P0): Checkout revalidates serviceability.
- FR-DEL-07 (P1): Bulk import/export of serviceable pincodes.

**Clarification:** Pincode lookup is not GPS geofencing. If the client literally requires radius/polygon geofencing, define map data and boundary rules separately.

### Cart, checkout and orders
- FR-ORD-01 (P0): Add, remove and update cart quantities.
- FR-ORD-02 (P0): Show line prices, discounts, fees and totals.
- FR-ORD-03 (P0): Capture customer contact and delivery address.
- FR-ORD-04 (P0): Revalidate price, stock, offer and serviceability before payment.
- FR-ORD-05 (P0): Create pending order/payment attempt before provider checkout.
- FR-ORD-06 (P0): Mark paid only after trusted server-side provider verification.
- FR-ORD-07 (P0): Show confirmation and order reference after verified success.
- FR-ORD-08 (P1): Customer order updates through approved channels.
- FR-ORD-09 (P1): Staff can update fulfilment status with audit history.

### Payment and EMI
- FR-PAY-01 (P0): Integrate provider(s) explicitly selected by the client.
- FR-PAY-02 (P0): Store provider, merchant order reference, transaction reference, amount, currency, status and timestamps.
- FR-PAY-03 (P0): Handle success, failure, pending, timeout, duplicate callback and abandoned checkout.
- FR-PAY-04 (P0): Authenticate callbacks/webhooks and process idempotently.
- FR-PAY-05 (P1): Show EMI only when provider confirms availability for the transaction/customer context.
- FR-PAY-06 (P1): Display tenure, instalment, interest, fee and issuer conditions from approved provider data.
- FR-PAY-07 (P0): Admin can inspect/reconcile payment status.
- FR-PAY-08 (P0): Secrets remain server-side.

**Decision:** Pine Labs is selected as the single checkout provider (D-04). Paytm is out of scope for now. EMI types/issuers remain open (D-05) pending Pine Labs merchant onboarding.

### Refunds and cancellations
- FR-REF-01 (P0): Customer can request cancellation/refund subject to policy.
- FR-REF-02 (P0): Staff can review, approve, reject or request information.
- FR-REF-03 (P0): Only authorised staff can initiate provider refunds.
- FR-REF-04 (P0): Cumulative refund cannot exceed captured refundable amount.
- FR-REF-05 (P0): Full/partial refund only if supported by provider/account.
- FR-REF-06 (P0): Store provider refund reference, amount, reason, status and timestamps.
- FR-REF-07 (P0): Refresh refund status from trusted provider data.
- FR-REF-08 (P1): Audit trail and customer communication history.

### Monthly offers
- FR-OFF-01 (P0): Create, edit, schedule, activate, pause and expire offers.
- FR-OFF-02 (P0): Target products, variants, categories or brands.
- FR-OFF-03 (P0): Define dates, discount, eligibility, usage and stacking rules.
- FR-OFF-04 (P0): Show offer terms/dates to customers.
- FR-OFF-05 (P0): Recalculate eligibility server-side at checkout.
- FR-OFF-06 (P1): Promotional landing pages and featured sections.
- FR-OFF-07 (P1): Campaign attribution where consent/configuration permits.

### Bulk product upload
- FR-IMP-01 (P0): Download documented CSV/XLSX template.
- FR-IMP-02 (P0): Import products, variants, SKU, price, availability/stock, categories and image references as agreed.
- FR-IMP-03 (P0): Validate before changing data.
- FR-IMP-04 (P0): Preview create/update actions and row-level errors.
- FR-IMP-05 (P0): Require explicit admin confirmation.
- FR-IMP-06 (P0): Use stable SKU/unique key for idempotent updates.
- FR-IMP-07 (P1): Record uploader, file, time, row counts and outcome.
- FR-IMP-08 (P1): Define rollback/compensating correction policy.

### Visitor analytics
- FR-ANA-01 (P1): Track page views and events: product view, search, variant selection, pincode check, add-to-cart, checkout, purchase and enquiry.
- FR-ANA-02 (P1): Provide agreed analytics dashboard.
- FR-ANA-03 (P1): Analyse campaign source and landing pages.
- FR-ANA-04 (P0): Never collect payment credentials or unnecessary sensitive data.
- FR-ANA-05 (P0): Review cookie/consent/privacy requirements for selected tools.

### Samsung serial-number cashback
- FR-CB-01 (P1): Customer can submit serial number and required purchase details for an identified programme.
- FR-CB-02 (P1): Capture invoice/order reference, product/variant, serial, purchase date and contact details as required.
- FR-CB-03 (P0): Restrict access to serial/claim data.
- FR-CB-04 (P1): Staff can mark pending, needs information, submitted, approved or rejected and record reason/reference.
- FR-CB-05 (P1): Detect duplicate serial/programme claims.
- FR-CB-06 (P1): State that submission does not guarantee eligibility or payout.
- FR-CB-07 (P0): Confirm programme terms, API/portal access, claim owner and payer.

### Contact popup and enquiries
- FR-ENQ-01 (P0): Product/general enquiry forms.
- FR-ENQ-02 (P1): Configurable popup trigger/frequency.
- FR-ENQ-03 (P0): Capture name, contact, question, product context and required consent.
- FR-ENQ-04 (P0): Validate and rate-limit submissions.
- FR-ENQ-05 (P0): Store source, product context, time and lead status.
- FR-ENQ-06 (P1): Staff can assign, follow up, note and close leads.
- FR-ENQ-07 (P1): Send acknowledgement through approved channel.

### AI enquiry agent
- FR-AI-01 (P1): Answer using approved current catalogue, offers, delivery rules and FAQs.
- FR-AI-02 (P0): Never invent stock, price, cashback, EMI approval, warranty or delivery promises.
- FR-AI-03 (P0): Escalate uncertainty to a human.
- FR-AI-04 (P0): Collect contact details only with clear explanation/consent.
- FR-AI-05 (P0): Cannot initiate payment/refund/cancellation or mutate orders without a separate authenticated workflow and explicit confirmation.
- FR-AI-06 (P1): Admin can review conversations under a retention/access policy.
- FR-AI-07 (P1): Staff can update approved knowledge sources.

### Warranty add-ons
- FR-WAR-01 (P1): Associate optional plans with eligible products/variants.
- FR-WAR-02 (P1): Show price, duration, coverage, exclusions, provider and claim instructions.
- FR-WAR-03 (P0): Explicit opt-in; no preselected paid add-on.
- FR-WAR-04 (P0): Store accepted terms/version with order.
- FR-WAR-05 (P1): Store certificate/reference and coverage dates when issued.
- FR-WAR-06 (P0): Confirm provider and who is responsible for activation/claims.

### Google Business Profile and campaigns
- FR-MKT-01: Verify profile ownership/access.
- FR-MKT-02: Maintain approved name, address, phone, hours, category, website and service details.
- FR-MKT-03: Use campaign landing pages and tracking where appropriate.
- FR-MKT-04: Assign review/post/customer-question responsibility.
- FR-MKT-05: Report impressions, clicks, calls, enquiries and attributable sales where measurable.
- FR-MKT-06: Do not promise rankings or campaign conversions.

## Non-functional requirements
- Security: HTTPS, secure sessions, server-side secrets, role-based permissions.
- Payment integrity: signature/status verification, idempotent callbacks and reconciliation.
- Privacy: minimum necessary data, defined purpose, access and retention.
- Accessibility: keyboard navigation, labels, focus states, contrast and reduced motion.
- Performance: optimised images, limited client JS and Core Web Vitals checks.
- Reliability: logs and retry/reconciliation for integrations and imports.
- Auditability: record changes to prices, offers, orders, refunds, warranty and cashback.
- Responsive: current mobile, tablet and desktop browsers.
- Recovery: documented backups and restoration test.
- Maintainability: provider adapters and business rules separate from UI.

## Success measures
Agree targets with client: catalogue completeness/import error rate; serviceability-to-checkout conversion; cart/checkout completion; payment success and pending rates; refund resolution time; enquiry response/lead conversion; product engagement; campaign-attributed enquiries and purchases.
