# 07 — Client Questions and Decision Log

Unanswered questions must remain open rather than being guessed by developers or an AI agent.

## Business and scope
1. Samsung-only or multi-brand retailer?
2. Full ecommerce checkout or catalogue + enquiry with staff closing sales?
3. Online payment at launch or payment links/showroom payment initially?
4. Confirm legal/public business name, address, phone, hours and map pin. Current site says Seelampur, Delhi—is this correct?
5. What locations are served?
6. Who owns product data, photos, pricing and offers?

## Delivery
7. Does “pincode geofencing” mean six-digit pincode allowlist/blocklist or actual radius/polygon geofencing?
8. Supply serviceable pincodes.
9. Do delivery rules vary by product/category?
10. Are delivery and installation separate? Who defines fees and ETA?
11. Are there bulky-item, access, remote-area or installation restrictions?
12. Can customers enquire when pincode is unsupported?

## Products/inventory
13. Supply current catalogue spreadsheet.
14. Unique key: SKU, Samsung model code, EAN or internal code?
15. Which variant attributes are required by category?
16. Does each variant have separate selling price/MRP?
17. Track exact stock, in/out of stock, or showroom availability?
18. Is there POS/ERP inventory sync?
19. Who approves imports and price changes?
20. CSV, XLSX or both? Should import create and update? (Resolved by D-13: CSV only; confirmed import creates and updates by SKU.)

## Orders/payments
21. Guest checkout or customer accounts?
22. Mandatory mobile/email? OTP verification?
23. Showroom pickup required?
24. Who confirms stock and updates fulfilment?
25. Invoice generation required?
26. What are cancellation, return and exchange policies?
27. Is the Pine Labs merchant account active and are UAT/production credentials available?
28. Pine Labs is selected as the single checkout provider; confirm the exact Pine Labs product, enabled payment methods and EMI programmes.
29. Which payment methods and EMI types are required?
30. Which banks, tenures, product categories and subvention rules apply?
31. Who reconciles payments and settlements?
32. What happens on pending payment?

## Refunds/offers
33. What makes an order refundable and who approves?
34. Partial refunds? Original source only? How are cash/offline payments handled?
35. Monthly offer types: discount, bank offer, cashback, bundle, exchange bonus?
36. Can offers combine? Variant-specific? Coupon codes? Usage limits?
37. Who approves offer terms and artwork?

## Cashback/warranty
38. Which exact Samsung cashback programme and current terms?
39. Is an official serial/IMEI validation API or portal available?
40. Who submits claims and who pays cashback?
41. What supporting documents, consent and turnaround apply?
42. Who is warranty provider? Plans, price, duration, coverage and exclusions?
43. How is warranty activated and who handles claims?
44. Can warranty be cancelled/refunded separately?

## Enquiries/AI/marketing
45. Where do enquiries go: dashboard, email, WhatsApp, CRM?
46. Who follows up and within what response time?
47. Popup trigger/frequency?
48. AI channels: website chat, WhatsApp, voice? Which languages?
49. Approved knowledge sources, provider and monthly budget?
50. Is human handoff required? Conversation retention period?
51. Do GA4, Tag Manager, Search Console and Google Business Profile accounts exist?
52. Who owns GBP and responds to reviews?
53. Which campaigns, budget, creatives and conversion events are planned?

## Admin/security/operations
54. Which staff roles and permissions are required?
55. Approval needed for high-value refunds or price changes?
56. Who manages staff access/offboarding?
57. Hosting/backend/database choice and domain ownership?
58. Backup, restore and support expectations?

## Decision log
| ID | Decision | Status | Why it matters |
|---|---|---|---|
| D-01 | Single-brand vs multi-brand | DECIDED — Samsung-only single brand | Catalogue/navigation |
| D-02 | Enquiry-led vs transactional | DECIDED — transactional ecommerce | Checkout/orders |
| D-03 | Pincode list vs true geofence | DECIDED — pincode allowlist/blocklist only; no GPS/map geofence | Delivery architecture |
| D-04 | Pine Labs, Paytm or both | DECIDED — Pine Labs only (supersedes earlier "both") | Payment architecture |
| D-05 | EMI types/issuers | OPEN — via Pine Labs; exact EMI types/issuers TBD after merchant onboarding | Provider approval |
| D-06 | Cashback API or manual process | DECIDED — Pine Labs cashback API; confirm exact programme, terms and API access | Automation scope |
| D-07 | Warranty provider/terms | DECIDED — Samsung warranty; confirm official warranty display vs paid add-on, terms and activation process | Add-on sales/claims |
| D-08 | Delivery area/fees | OPEN — service area near the store; exact pincode list, fees and ETA TBD | Serviceability data |
| D-09 | Inventory source of truth | DECIDED — admin site is source of truth, plus online-sale automations; define exact automation scope | Overselling risk |
| D-10 | AI channels/languages/budget | DECIDED — minimal scope; recommend read-only website chat with human handoff | Scope and recurring cost |
| D-11 | Admin roles/approvals | DECIDED — one admin for now; audit trail still required | Security and operations |
| D-12 | Production backend/hosting | OPEN — AWS Lightsail is a candidate; confirm runtime, database, persistent storage, backups and secrets | Static site limitation |
| D-13 | Catalogue bulk import format and behaviour | DECIDED — CSV only with template/export, row validation, SKU-keyed create/update preview, explicit atomic confirmation and import history | Admin operations |

## Reference prototype review — `../ElectronicsVilla`

`../ElectronicsVilla` is a functional Next.js Pages Router prototype with a Node/SQLite API, ExcelJS import/export, GSAP/Three.js motion and a static demo snapshot. It is a **reference for commerce/admin interactions and functional scope**, not a visual replacement for the current cinematic storefront unless explicitly chosen.

### Design observations
- Light glass UI base (`#f8f9fc` surface, `#345bff` accent, Manrope), floating pill header, large editorial type and rounded surfaces.
- Cinematic dark hero stage ("Beyond Ordinary.") with scroll-driven phone/TV sequence, followed by chapters: categories, product journey, room scenes, shop grid, offers, showroom and finale.
- Admin is opened through the same dialog/drawer system as shopper flows.
- Assets use paired light/dark product images, 16 numbered image slots and separate high-resolution artwork sources.
- Patterns worth borrowing: category tiles, product grid, compare up to four products, variant selector, offer accordion, showroom/map block, WhatsApp enquiry, admin drawer, bulk import workflow and day-based activity report.
- Keep the current project's dark cinematic visual direction for the public site unless a full visual switch is approved.

### Functional gaps to close in this project
| Requirement | Prototype status | Action for our build |
|---|---|---|
| Pine Labs payment | Uses Razorpay only | Build Pine Labs adapter, server verification, webhooks, idempotency and refunds; do not copy Razorpay code |
| Pincode-only serviceability (D-03) | Allowlist plus optional GPS radius | Disable GPS radius for launch; manage approved pincode list only |
| Daily traffic | Basic visit/browser/product-view counts for one selected day | Add date range, trends, sources and dashboard |
| Daily products viewed | Product view log keyed by anonymous browser ID | Define logged-in customer account vs anonymous session; add privacy/consent and retention rules |
| Cashback offers | Simple per-product cashback plus expiry | Add offer catalogue with terms/eligibility and Pine Labs cashback API mapping |
| Customer-details popup | No automatic popup; enquiry drawers only | Add configurable popup trigger/frequency |
| Samsung details on-site | Illustrative seed data, no live feed | Admin-managed catalogue/CSV import; legal/approved source for Samsung specs and images; no redirect |
| Google profile/login | Google Maps/profile link only; no customer login | Add Google customer sign-in and profile |
| Warranty | Checkbox enquiry only | Add plans, terms, opt-in, accepted terms version and provider confirmation |
| Bulk import | Full Excel workbook replace with fixed IDs/columns | CSV import with preview, row-level validation/errors, atomic SKU-based updates and import history (D-13) |
| AI agent | Minimal read-only catalogue chat, no persistence or lead capture | Keep minimal; add consent-based lead handoff and retention policy |
| Admin | Single password gate and minimal reports | Single admin is acceptable for now (D-11); add audit log and secure sessions |
| Offer design preview | Simple field editor | Add offer/banner preview before publishing |
| Hosting/data | Node server plus SQLite | Lightsail is a candidate (D-12); confirm persistent disk/backups, secrets and database choice |
