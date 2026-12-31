# 04 — Initial Domain Data Model

Conceptual model only; confirm inventory, checkout and fulfilment rules before migrations.

## Catalogue
- **Product:** id, brand_id, category_id, name, slug, description, status, attributes, timestamps.
- **ProductVariant:** id, product_id, unique SKU, variant_name, attributes (colour/storage/capacity/model), MRP, selling_price, optional promo price, stock/availability, active flag.
- **Category / Brand / ProductImage:** hierarchical category optional; manufacturer brand; image reference, alt text, sort order and optional variant link.

## Delivery
- **ServiceArea:** id, name, status, notes.
- **ServiceablePincode:** pincode key, service_area_id, serviceability state, optional fee/ETA/installation flag, updated_by/time.
- **ProductDeliveryRule:** optional product/category override and handling/installation notes.

## Commerce
- **Customer:** id, name, mobile, optional email, timestamps.
- **CustomerAddress:** customer reference, recipient/contact, address lines, locality, city, state, pincode, optional landmark.
- **Cart / CartItem:** customer or anonymous session; variant, quantity and display price snapshot. Recalculate authoritative values server-side.
- **Order:** order number, customer, status, currency, address snapshot, subtotal, discount, delivery fee, add-on total, grand total, timestamps.
- **OrderItem:** variant reference plus SKU/name/variant/price/tax/discount snapshots, quantity and line total.

## Payments and refunds
- **PaymentAttempt:** order, provider, provider order/transaction IDs, amount/currency/status, idempotency key and timestamps.
- **ProviderEvent:** provider event ID, payment reference, event type, received time, verification result and safe metadata.
- **Refund:** order/payment reference, amount, reason, status, provider refund ID, requested/approved by and timestamps.

## Offers
- **Offer:** name, status, discount type/value, start/end, minimum order, max discount, usage limit, stacking policy and terms.
- **OfferTarget:** offer and target type/id (product/variant/category/brand).
- **OfferRedemption:** offer, order and customer reference if policy permits, applied discount.

## Warranty and cashback
- **WarrantyPlan:** provider, name, duration, price, coverage, exclusions, eligibility, terms version and status.
- **OrderWarranty:** order item, plan, accepted terms version, price snapshot, provider certificate/reference and activation status.
- **CashbackClaim:** order/item, programme, restricted serial number, invoice reference, purchase date, customer reference, status, review notes, external claim reference, reviewer and timestamps. Restrict access and define retention.

## Enquiries and AI
- **Lead:** name/contact, optional product/variant, source (popup/product/chat/campaign/manual), consent metadata, status, assignee and created time.
- **LeadActivity:** lead, actor, activity, note, timestamp.
- **Conversation / ConversationMessage:** channel, optional lead, status/timestamps; role, content, source/retrieval metadata. Avoid unnecessary sensitive transcript data.

## Admin and imports
- **AdminUser / Role / Permission:** role-based server-side access control.
- **ImportJob:** type, file name/hash, uploader, status, row counts and timestamps.
- **ImportRowError:** job, row number, field, error code/message.
- **AuditLog:** actor, action, entity type/id, before/after summary, timestamp, correlation ID.

## Relationships
```mermaid
erDiagram
 PRODUCT ||--o{ PRODUCT_VARIANT : has
 PRODUCT ||--o{ PRODUCT_IMAGE : displays
 CATEGORY ||--o{ PRODUCT : groups
 PRODUCT_VARIANT ||--o{ ORDER_ITEM : purchased_as
 CUSTOMER ||--o{ ORDER : places
 ORDER ||--|{ ORDER_ITEM : contains
 ORDER ||--o{ PAYMENT_ATTEMPT : paid_by
 PAYMENT_ATTEMPT ||--o{ REFUND : refunded_by
 OFFER ||--o{ OFFER_REDEMPTION : redeemed
 ORDER ||--o{ OFFER_REDEMPTION : applies
 ORDER_ITEM ||--o{ ORDER_WARRANTY : adds
 ORDER_ITEM ||--o{ CASHBACK_CLAIM : claimed_for
 CUSTOMER ||--o{ CUSTOMER_ADDRESS : has
 SERVICE_AREA ||--o{ SERVICEABLE_PINCODE : includes
 LEAD ||--o{ LEAD_ACTIVITY : tracked_by
 CONVERSATION ||--o{ CONVERSATION_MESSAGE : contains
```

Use a dedicated analytics platform for visitor/session behaviour. Store only operational events needed by the app; do not build visitor fingerprinting.
