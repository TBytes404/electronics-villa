# Design

## Context

See `proposal.md` for motivation and the six specs under `specs/` for required behavior.

- The repository is a fresh Create Next App project. `src/app/page.tsx`, `layout.tsx`, and `globals.css` are still the starter; no storefront components or product assets exist.
- Installed runtime: Next.js 16.5.3 (App Router, `cacheComponents`, `partialPrefetching`, React Compiler), React 19.3.1, TypeScript strict mode, Tailwind CSS 4.3.3 through `@tailwindcss/turbopack`, and Motion 15.0.3 (`motion/react`). Geist and Geist Mono are already loaded through `next/font/google`.
- Not installed/configured: shadcn/ui, Radix, `lucide-react`, GSAP, Three.js, a test runner. `sharp` and `cwebp` are available locally for preparing WebP assets.
- `AGENTS.md` requires consulting the bundled Next.js docs in `node_modules/next/dist/docs/` before writing framework code.
- The two reference screenshots were not supplied in the repository or session, and there are no licensed brand or product images. The written brief is therefore the visual source of truth, and all imagery will be local, replaceable demo media.

## Goals / Non-Goals

**Goals:**

- A single statically prerenderable route with strong first-viewport art direction and a dark, restrained Samsung-inspired identity.
- One shared visual and motion language implemented with existing stack packages plus `lucide-react`.
- Fully working local interactions: anchor navigation, mobile drawer, search, category handoffs, filtering, product detail, variants, and enquiry handoff.
- Accessible overlays, keyboard/focus support, reduced-motion parity, no horizontal overflow, and no layout shift.
- Local mock data and media that are easy to replace with authorized assets and verified business details.

**Non-Goals:**

- Backend endpoints, real search indexing, persistence, deep links for filters or products, CMS integration, cart, checkout, payments, or analytics.
- A full shadcn/ui component library, a new design-system package, or additional animation/3D libraries.
- Public brand licensing, verified contact information, or real product claims/pricing.

## Decisions

### 1. Keep the existing stack and add only `lucide-react`

Use the installed Next.js, React, Tailwind, and Motion versions as-is. Add `lucide-react` for icons and keep Next config flags unchanged. Do not initialize shadcn/ui: its CLI would add Radix, `clsx`, `tailwind-merge`, `class-variance-authority`, and generated primitives for one dialog/drawer use case. A small local `Dialog` primitive and simple `cn` helper cover the need without new UI dependencies.

- **Alternative considered:** initialize shadcn/ui and use its Radix dialog/sheet. Rejected because the project has no shadcn configuration, the needed overlay behavior is available from native `<dialog>`, and the added dependency surface is disproportionate for a single-page demo.
- **Alternative considered:** add GSAP for promotional scroll sequences. Rejected because Motion's `useScroll`, `useTransform`, variants, and `AnimatePresence` cover every required effect without a second animation system.

### 2. Visual system and page composition

Define the design tokens CSS-first in `src/app/globals.css` with Tailwind v4 `@theme`:

| Token | Value | Use |
| --- | --- | --- |
| `--color-background` | `#080B10` | Page base |
| `--color-surface` | `#111720` | Cards, panels, header scrolled surface |
| `--color-elevated` | `#19212D` | Hovered cards, raised controls |
| `--color-foreground` | `#F5F7FA` | Primary text |
| `--color-muted` | `#9BA6B5` | Secondary text |
| `--color-line` | `#253041` | Hairline borders |
| `--color-accent` | `#2F7DFF` | Primary actions, active states, lighting |
| `--color-accent-soft` | `#8AB4FF` | Highlights on dark surfaces |

- Keep the existing Geist and Geist Mono variable fonts; create hierarchy through weight, uppercase eyebrows, tight display tracking, and fluid sizes rather than adding another font download.
- Use a centered `max-w-[1320px]` shell with responsive gutters (`1.25rem` mobile, `2rem` tablet, `3rem` desktop), generous vertical section spacing, small radii (mostly square or `0.25–0.75rem`), hairline borders, and restrained radial blue light. The overlapping hero identity is circular; avoid rounded cards everywhere, heavy glass blur, purple gradients, or glowing borders.
- Force the dark art direction rather than following `prefers-color-scheme`. Set metadata title/description, `lang="en"`, and a dark `themeColor`. Add a skip link, `<main id="main-content">`, and visible focus rings.
- Use a fixed header that is transparent over the hero and gains the surface/border on scroll. Section anchors get `scroll-mt-24 md:scroll-mt-28`; do not set global `scroll-behavior: smooth`, so hash navigation and scrolling remain immediate and user-controlled.
- Page order and IDs:

| Order | Section | Element ID | Nav item |
| --- | --- | --- | --- |
| 1 | Brand hero | `home` | Home |
| 2 | Category showcase | `brands` | Brands |
| 3 | Product showcase | `products` | Products |
| 4 | Promotional showcase | `promotions` | — |
| 5 | About Electronics Villa | `about` | About |
| 6 | Contact / enquiry | `contact` | Contact |
| 7 | Footer | `site-footer` | — |

- Hero: typographic "SAMSUNG" wordmark with accessible name, static blue radial atmosphere plus subtle grid/noise (no continuous animation), overlapping circular "EV" identity card built as an inline SVG/CSS mark, retailer name, tagline, and "Explore Products" link. No hero image is required, keeping the LCP element as text. Desktop uses an offset editorial composition; mobile stacks the identity card over the wordmark with fluid `clamp()` type.
- Category showcase: six cards in a 1/2/3-column responsive grid, reusing selected product renders. Each card exposes its CTA on touch; hover only enhances it.
- Product gallery: responsive grid at `1 / 2 / 3` columns for `<440px / 440–1023px / ≥1024px`. Cards are `<article>` elements containing one full-card `<button>` so there are no nested interactive elements.
- Promotional showcase: a 12-column editorial layout (for example 7/5 split for the first row, offset/full-width third banner) that collapses to a single column on mobile; each banner ends in a filter anchor.
- Footer: brand mark, anchor/category links, placeholder contact entries, static placeholder social entries when no URL is configured, and server-supplied copyright year.

### 3. Server-first rendering with one focused client storefront boundary

`src/app/page.tsx` remains a Server Component. It imports local data and renders a client `StorefrontProvider` that wraps the page sections. The provider renders `MotionConfig`, the storefront context, and the two root overlays (`SearchDialog`, `ProductDetailModal`). Static sections such as the About copy can stay Server Components passed as children; interactive leaves opt in with `"use client"`.

Storefront context owns only state shared across sections:

- `activeCategory: CategoryFilter` — default `"all"`.
- `selectedProductId: string | null` — presence drives the product detail dialog.
- `searchOpen: boolean`.
- `enquiry: { productId: string; variantLabel?: string; variantValue?: string } | null` — always the most recent product enquiry.
- Actions: `setCategory`, `filterAndScroll` (sets category; the anchor's native `#products` navigation performs the scroll), `openProduct`, `closeProduct`, `openSearch`, `closeSearch`, `enquire`, and `clearEnquiry`.

Key choices:

- **No URL state for filters/modals.** Keeping filter, search, and modal state in memory avoids `useSearchParams`/dynamic rendering under `cacheComponents`, keeps the route static, and avoids touching browser history for ephemeral UI. Hash fragments still update for real section navigation.
- **Single modal instance.** Product detail and search are rendered once at the provider root, so cards, search results, and future entry points cannot create duplicate dialogs.
- **Native anchors for handoffs.** Category cards, promo CTAs, footer category links, and hero CTA render as `<a href="#products">` (or `#contact`). Click handlers update the desired filter/reference, and the browser performs immediate hash navigation with sticky-header offset. This preserves a useful no-JS fallback. Hero "Explore Products" resets the filter to All.
- **Active section tracking.** A `useActiveSection` hook observes `home`, `brands`, `products`, `about`, `contact` with a narrow IntersectionObserver band around the upper-middle of the viewport. Because `promotions` is intentionally outside the list, no nav item is active while only the promo section occupies that band. Clicking a nav link updates active state immediately; the observer reconciles after scroll. The desktop indicator uses a shared `layoutId` underline; mobile uses `aria-current="location"`.
- **Search.** A pure `searchProducts(products, query)` helper normalizes case and diacritics and matches name, category label, keywords, and description. Results render as listbox-like buttons with an `aria-live` count and a clearable empty state. Search has no network or debounce requirements for the 12-item local catalog.
- **Responsive Drawer.** The mobile drawer reuses the shared `Dialog` primitive with a side-panel variant and is only reachable below the desktop breakpoint.

### 4. Overlay primitive built on native `<dialog>`

Create `src/components/ui/Dialog.tsx` as the shared modal foundation for search, product detail, and the mobile drawer:

- Mount a native `<dialog>` and call `showModal()` when opened, gaining top-layer rendering, background inertness, native focus containment, and Escape handling.
- Intercept `cancel` and backdrop pointer events to run the controlled exit transition instead of closing abruptly. Backdrop dismissal only triggers when the event target is the dialog element itself.
- Keep the dialog mounted through `AnimatePresence`; call `dialog.close()` after exit completes. Lock document scrolling while open and compensate for scrollbar width with `scrollbar-gutter: stable` to avoid layout shift.
- Accept an opener element or ref; restore focus on normal dismissal. The provider's product detail flow opens with the product card as opener, or falls back to the matching card when launched from search.
- Escape returns focus to the opener; the enquiry handoff intentionally skips opener restoration, closes the dialog, scrolls to `#contact`, and moves focus to the Contact enquiry region.
- Position variants: centered dialog on desktop that becomes a near-full-height bottom sheet/panel on mobile for product detail; centered top-layer panel for search; right-side drawer for mobile navigation.
- Search selection closes search and opens product detail in the same state update, so two modal dialogs are never stacked.

### 5. Shared motion system

`src/lib/motion.ts` exports typed constants so timing cannot drift between sections:

- Easing: `[0.22, 1, 0.36, 1]` for entrances and reveals.
- Durations: fast `0.16–0.2s` control feedback, base `0.45s` reveals, slow `0.7–0.8s` wordmark/background.
- Stagger: `0.06s` for text/cards; gallery filter updates use `0.03–0.04s` and run immediately instead of waiting for viewport entry.
- Spring: one identity-card spring (`stiffness ~220`, `damping ~18`, `mass ~0.9`), reused nowhere else.

`src/components/animations/Reveal.tsx` and `StaggerContainer.tsx` wrap Motion viewport reveals: offset `18–24px` plus opacity, `viewport={{ once: true, amount: 0.2 }}`. Above-the-fold hero elements orchestrate with variants and delays (background fade, wordmark `clipPath` from `inset(0 100% 0 0)`, lighting fade, identity spring, then name/tagline; total under 2.5s). Promotional images use a bounded `useScroll`/`useTransform` parallax (roughly `-6%` to `6%` inside `overflow-hidden` frames).

Motion safeguards:

- `MotionConfig reducedMotion="user"` at the provider disables transform/layout animation for reduced-motion users.
- Parallax components read `useReducedMotion()` and zero their transform ranges.
- CSS `@media (prefers-reduced-motion: reduce)` overrides `[data-motion-reveal]` and hero motion elements to `opacity: 1 !important; transform: none !important; clip-path: none !important`, so content is immediately in final position even before hydration.
- A `<noscript>` style block in `layout.tsx` applies the same visible fallback when scripts do not run.
- Only transform, opacity, and the wordmark mask (plus color/border/background transitions) animate. No layout-triggering properties, no Lenis/scroll hijacking, no scroll pinning, and no continuously running background animation. Hero section uses `overflow-hidden`.
- Hover effects use short CSS transitions for card elevation/image scale/lighting and Motion `whileTap`/`whileHover` on buttons; all have `motion-reduce` equivalents. Navigation and modal transitions never wait on other animations.
- The active nav indicator and filter pill use `layoutId`; because reduced-motion is handled by `MotionConfig`, they snap instead of sliding.

### 6. Data, content honesty, and local media

Data lives in `src/data/` separate from components:

- `categories.ts`: filter definitions and six showcase entries, including `catalogFilter` mapping (`Televisions → tvs`, `Air Conditioners` and `Refrigerators → home-appliances`).
- `products.ts`: 12 demo products — Smartphones (3): Galaxy S Series, Galaxy Z Fold, Galaxy Z Flip; TVs (2): Neo QLED, OLED; Laptops (2): Galaxy Book Pro, Galaxy Book 360; Home Appliances (3): Bespoke 4-Door Flex Refrigerator, Bespoke French Door Refrigerator, WindFree Wall-Mount Air Conditioner; Wearables (2): Galaxy Watch, Galaxy Watch Ultra. Each product has id, category, name, short description, demo description, image key, alt text, keywords, optional non-claim badge ("Featured demo"), optional demo variant group, and always a constant `priceLabel: "Price on request"`. No numeric prices, discounts, availability, or specifications.
- `promotions.ts`: three banners with title, eyebrow, supporting copy, image key, alt text, and target filter.
- `site.ts`: navigation items, brand/tagline, contact placeholders, social entries, and copyright name. Placeholder values use reserved demo patterns (`enquiries@electronicsvilla.example`, `+1 555 0100`, "Address to be confirmed") and are rendered with visible "Demo placeholder" labeling. Social entries have `href: null` by default and render as labeled non-link placeholders; adding a URL turns them into real links.
- `media.ts`: static imports of local images. Static imports let `next/image` infer dimensions and blur placeholders and keep paths type-checked and replaceable.
- `lib/enquiry.ts`: builds the `mailto:` URL and subject/body from the current enquiry and `siteConfig`, including the selected product and demo variant. The Contact section labels the action as a demo email draft and never claims a message was sent.

Media plan:

- Prepare local demo assets in a consistent dark-studio product-render style: 12 product images (1200×900, 4:3) and 3 promotional images (1600×1000, 16:10), exported as WebP. Category cards reuse six product images; no screenshots are used as product cards.
- Use `next/image` inside fixed aspect-ratio containers with `sizes` matching the column breakpoints, blur placeholders from static imports, and default lazy loading for below-fold imagery. No `priority` image is needed because the hero is typographic.
- Alt text identifies images as demo product visuals (for example, "Demo render of a Galaxy S Series smartphone"). `public/images/README.md` records that assets are illustrative placeholders, their intended replacement sizes, and that authorized assets are required before public or commercial use.

### 7. Interaction flow summary

- **Navbar:** anchor links close the drawer if needed, update the hash, and let the active-section hook settle; search opens the overlay; Escape/outside restores focus.
- **Hero:** "Explore Products" resets the catalog filter to All and follows `#products`; entrance sequence never blocks clicks or scroll.
- **Categories/promos/footer shortcuts:** set the mapped catalog filter and follow `#products`.
- **Catalog:** filter buttons update the active filter and grid immediately; cards open the single detail dialog; the result count is announced.
- **Detail:** variant buttons update local selection; "Contact / Enquire" records the product and selected variant, closes the dialog, scrolls to `#contact`, and focuses the enquiry region.
- **Contact:** reflects the latest enquiry reference, exposes a "Remove reference" action, and renders a working demo `mailto:` draft action plus labeled placeholder contact channels.
- **Footer:** anchor/category links work as above; social entries without URLs are non-link placeholders; server passes the current year to avoid hydration drift.

### 8. Verification approach

No test runner exists in the repository. Keep the committed setup unchanged and verify in layers:

1. Static checks: `npm run lint`, TypeScript through `next build`, and `npm run build` (also verifies static prerendering under the experimental compiler/cache flags).
2. Browser smoke checks in a production build at 390×844, 768×1024, and 1280×900: all nav/footer links, scroll spy, drawer open/close/focus return, search match/empty/result-open, category and promo filter handoffs, all filters, card keyboard activation, modal Escape/backdrop/close/focus trap, variant selection, enquiry handoff, placeholder labeling, image responses, console errors, and horizontal overflow.
3. Reduced-motion pass using browser emulation across the same flows; verify no transform/parallax/stagger travel and all content immediately visible. Also check with JavaScript disabled for visible fallback content.
4. Accessibility pass: keyboard-only traversal, accessible names on icon buttons, heading order, visible focus, and dialog focus containment. Optionally run an ephemeral Lighthouse/axe check.

Use existing local browser tooling if available; otherwise run an ephemeral Playwright script (not committed as a project dependency). If browser automation cannot be installed, perform the same checks manually in a local browser and record the limitation.

## Risks / Trade-offs

- **No reference screenshots or licensed assets** → Follow the brief's detailed composition, keep sections modular, and centralize media in `media.ts` so reference alignment or authorized replacements are localized changes.
- **Demo renders may look less authentic than official product photography** → Use a consistent dark-studio style, label images and data as demo, reserve exact aspect ratios, and document replacement. Public launch requires authorized Samsung and Electronics Villa assets.
- **Placeholder contact data cannot receive real enquiries** → Use reserved `.example` email and fictional phone range, visibly label them as demo, and make the email-draft behavior honest about not transmitting or delivering to the retailer.
- **Native `<dialog>` exit animations and focus restoration are subtle** → Centralize behavior in one primitive, close search before opening detail, test Escape/backdrop/close paths, and skip opener focus restoration only for the Contact handoff.
- **Reveal animations can hide content if scripts fail** → Render visible fallbacks via `<noscript>` and reduced-motion CSS overrides; verify with JavaScript disabled and reduced motion enabled.
- **Motion and imagery could hurt performance** → No hero image, local WebP with `sizes` and lazy loading, transforms/opacity only, bounded parallax, and no continuous background animation.
- **Tailwind v4 CSS-first tokens differ from v3 config conventions** → Define tokens in `globals.css` via `@theme`, avoid adding a legacy `tailwind.config`, and validate with a production build.
- **Client boundary can grow unintentionally** → Keep only stateful sections and overlays as Client Components; pass static content as children where practical.

## Migration Plan

No data migration is required. Implement in the staged order from the brief: foundation → hero → catalog/detail → remaining sections/navigation → polish/verification. All changes replace starter content only; rolling back the implementation commit(s) restores the original Create Next App page.

## Open Questions

- Reference screenshots and final brand/product assets are not available yet. If supplied before implementation, they can refine layout and media without changing the capability specs; if supplied later, adjustments stay localized to section components and `src/data/media.ts`.
- Real contact channels, social profile URLs, and authorized product claims/pricing remain deferred placeholders to be filled in `src/data/site.ts` and `src/data/products.ts` before public launch.
