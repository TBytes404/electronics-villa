# Proposal

## Why

Electronics Villa currently has a working single-page showcase, but its presentation is a restrained product grid with a single detail dialog and does not deliver the premium, cinematic brand experience the storefront demo should demonstrate. This change replaces that page with a presentation-ready, motion-rich, dark editorial storefront for desktop and mobile built around a fixed 12-product demo catalog, an explicit media-slot contract, and polished placeholders that stay in place until final imagery is supplied. It adds no backend, authentication, payments, database, or CMS.

## What Changes

- **BREAKING**: Replace the current showcase page, catalog data modules, and storefront components with a richer, single-page animated storefront built on the existing Next.js 16 App Router static export, React 19, TypeScript, Tailwind CSS v4, Motion, Base UI/shadcn primitives, and `lucide-react`. No legacy `product-links.json` catalog or `public/<key>/screen.jpeg` renders are used by the new storefront; those files are left untouched unless a later cleanup is requested.
- Establish a cohesive dark editorial design system ("Midnight Gallery"): CSS-first Tailwind tokens, layered near-black surfaces, electric-blue lighting, fine hairlines/dot markers, oversized fluid display typography, Geist/Geist Mono hierarchy, restrictive radii, consistent page gutters, and forced-dark metadata and manifest.
- Deliver a deliberate, high-craft motion language across the page: choreographed hero entrance, bounded scroll-linked parallax/depth, pointer-reactive lighting on fine pointers, viewport reveals with stagger, shared-layout active indicators, card hover/press feedback, and smooth dialog/drawer transitions. Motion must remain non-blocking, performant, reduced-motion safe, and no-JavaScript visible.
- Build a fixed, typed 12-product demo catalog replacing the supplied JSON catalog as the display source: Smartphones (3), TVs (2), Laptops (2), Home Appliances (3), Wearables (2), with filters All / Smartphones / TVs / Laptops / Home Appliances / Wearables. Product names, descriptions, demo labels, demo variants, and a constant "Price on request" placeholder come from local modules; no invented numeric prices, discounts, specifications, availability, or retailer claims.
- Add a six-card category showcase (Smartphones, Televisions, Laptops, Air Conditioners, Refrigerators, Wearables) with responsive hover/pointer feedback and filter handoffs into the catalog.
- Add an upgraded header/navigation experience: transparent to dark-glass scroll state, five primary anchor sections with an animated active-section indicator, accessible mobile drawer, and product search dialog.
- Add an asymmetric three-banner promotional showcase ("Experience Galaxy AI", "Upgrade your home entertainment", "Discover intelligent home appliances"), a restrained About section, an enquiry-aware Contact section with a working demo email draft, and a complete footer with real links or clearly labeled non-link placeholders.
- Add an explicit media asset contract in `src/data/media.ts` for 12 product slots, 3 promotional slots, and optional brand/hero assets, with exact directories, filenames, aspect ratios, and dimensions documented in `design.md` and `public/images/README.md`. Until the owner supplies files, a shared media frame renders polished, clearly labeled placeholders at locked aspect ratios with no broken image UI, no layout shift, and no generated imagery; swapping in real media must require only manifest path changes.
- Keep the route statically exportable and deployable under a configurable `basePath` with unoptimized images: no runtime data, no route segment config, no test runner dependency, and no new npm packages.

## Capabilities

### New Capabilities

- `storefront-navigation`: Persistent header, anchor destinations, scroll-reactive appearance, active-section state, responsive mobile drawer, and product search dialog.
- `brand-hero`: First-viewport Samsung-inspired brand hero, Electronics Villa identity, layered media composition, entrance choreography, scroll parallax, and pointer-reactive depth.
- `product-catalog`: Six-card category showcase, 12-product demo catalog, filter controls, responsive animated product grid and cards, media-slot placeholders, and local demo data.
- `product-detail`: Accessible product detail modal with media, optional demo variants, smooth transitions, dismissal/focus restoration, and enquiry handoff.
- `storefront-editorial`: Promotional showcase, About section, enquiry-aware Contact section, footer wayfinding, and honest demo placeholders.
- `motion-system`: Shared motion vocabulary, reveal/interaction choreography, reduced-motion parity, animation containment, performance rules, and scripts-unavailable visibility.

### Modified Capabilities

None. No durable capability specs exist under `openspec/specs/` yet.

## Impact

- **Code:** Replaces the storefront presentation under `src/app/page.tsx`, `src/app/globals.css`, current `src/components/{hero,catalog,product-card,product-detail-dialog}.tsx`, and `src/data/catalog.ts` with new layout, section, catalog, media, animation, data, and helper modules under `src/components`, `src/data`, and `src/lib`. Updates `src/app/layout.tsx` and `src/app/manifest.json`; retains reusable shadcn/Base UI primitives and `src/lib/utils.ts` where suitable.
- **Media:** Adds the `public/images/products/`, `public/images/promotions/`, and optional `public/images/brand/` contract plus `public/images/README.md`. No image files are generated; every required slot renders an intentional placeholder until the owner supplies media. Legacy `src/lib/product-links.json` and `public/<key>/screen.jpeg` assets remain on disk, unreferenced by the new page.
- **Data & helpers:** Adds local `src/data/{media,products,categories,promotions,site}.ts` modules and `src/lib/{search,enquiry}.ts` helpers. Demo contact details use reserved placeholder patterns and are visibly labeled as demo.
- **Dependencies:** None added. Reuses installed Next.js 16.5.3, React 19.3.1, Tailwind CSS 4.3.3, Motion 15.0.3, `@base-ui/react` 1.10.0, `lucide-react`, `class-variance-authority`, `cn`, `tw-animate-css`, and Geist fonts. No GSAP, Three.js, or second animation library.
- **Build/deploy:** Preserves static export (`output: "export"`), `NEXT_PUBLIC_BASE_PATH` support, and `images.unoptimized: true` in `next.config.ts`; CI continues to publish the prebuilt `out/` directory. No config change is expected unless verification reveals a static-export constraint.
- **Out of scope:** Backend APIs, authentication, cart/checkout/payment, database, CMS, inventory, real pricing/specifications, analytics, real-time data, URL state for filters/modals, generated or stock imagery, and public-launch content verification. Existing `openspec/changes/electronics-villa-showcase/` artifacts are left on disk untouched by this planning pass.
