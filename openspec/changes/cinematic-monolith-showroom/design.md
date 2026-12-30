# Design — Anti-AI-Slop Architectural Showroom

## 1. The 10 Noqode Rules (Hard Design Guardrails)

Every layout, color, animation, and copy decision in this change is checked against Noqode's 10 signs of generic AI design ([design-ia-generique](https://www.noqode.fr/en/blog/design-ia-generique)):

| # | AI-Slop Trap (Banned Here) | What Electronic Villa Does Instead |
| :--- | :--- | :--- |
| 1 | Indigo/violet blurry blobs on dark navy | **Matte obsidian `#070709`** + **warm architectural stone `#F5F4F1`**. Electric blue (`#1B64F2`) and violet (`#6D28D9`) are used **surgically** (razor accents, single-hue full-bleed feature bands, active indicator bars) — never as blurry background soup. |
| 2 | Thin hairline giant headings | **Dense, confident bold display typography** with tight negative tracking (`-0.045em`) and heavy editorial contrast. |
| 3 | Card grid for every piece of content | **Full-bleed photography, open asymmetric splits, and flush hairline indexes.** Reserve borders only where structure genuinely demands them. |
| 4 | Same section layout repeated down the page | Every chapter has a **distinct spatial rhythm**: full-bleed hero → asymmetric split manifesto → pinned full-bleed scroll theater → stark light-mode appliance room → edge-to-edge audio/computing rail → open catalog index. |
| 5 | Flat visual weight (every block equally loud) | **Extreme scale & density contrast:** one monumental hero subject, generous quiet breathing room, crisp tiny monospaced labels (`0.625rem`). |
| 6 | Gratuitous decoration (grids, dots, floating badges, tooltips) | Remove dot/grid backgrounds, floating glow orbs, corner badges over photos, and helper cards (`"Select a category below"`). If it doesn't help the visitor see or buy, delete it. |
| 7 | Fake synthetic visuals | Use the **19 real dark/architectural studio renders** already optimized to WebP (`0.97 MB` total). Never replace hardware with AI hallucinations. |
| 8 | Interchangeable SaaS fluff copy | **Plain, specific, showroom-grade copy** referencing real categories, real product formats, and Electronics Villa's actual demo/enquiry purpose. |
| 9 | Invented metrics, ratings, or testimonials | Strictly zero fake stats, stars, discounts, or customer counts. Keep `Price on request` and honest demo labels. |
| 10 | Fails the Logo Test | Ground every page band in **Samsung consumer hardware scale & showroom utility** (product-index navigation, category rooms, direct enquiry rail) — unmistakable as a flagship electronics retailer. |

---

## 2. Visual Language & Token System

### Deliberate Palette Discipline
| Role | Dark Rooms (Hero, Cinema, Audio, Footer) | Light Rooms (Bespoke Home, Editorial Breather) |
| :--- | :--- | :--- |
| Canvas | Matte Obsidian `#070709` | Architectural Stone `#F5F4F1` |
| Secondary Plane | Charcoal `#101114` | Warm Alabaster `#EAE8E3` |
| Primary Ink | Crisp White `#F5F5F2` | Carbon `#0B0C0E` |
| Muted Ink | Neutral Silver `#9A9CA3` | Graphite `#52545B` |
| Structural Hairline | `rgba(255, 255, 255, 0.14)` | `rgba(11, 12, 14, 0.14)` |
| Surgical Accent Blue | `#1B64F2` (active bar / key CTA focus only) | `#1B64F2` |
| Surgical Accent Violet | `#6D28D9` (reserved for **one** intentional editorial highlight / Vision chapter) | `#5B21B6` |

- **Geometry:** Sharp rectilinear framing (`0px` on full-bleed stages & editorial plates; `2px–4px` on hairline buttons and subtle thumbnails; **no bloated `28px` rounded cards around product photos**).
- **Header:** Clean, transparent architectural top bar transitioning to solid matte obsidian (or solid warm stone over light rooms) with a **single `1px` bottom hairline** — no chunky nested floating pill chrome competing with the hero.

---

## 3. Re-Architected Hero Stage (`StageHero` v2)

### Desktop & Laptop (`>= 1024px`)
- **Full-Bleed Photography Canvas:** The active studio render fills **100% of the stage right/center edge-to-edge** (masked seamlessly into matte obsidian `#070709` on the left text side via a crisp directional gradient — **NO rounded square card box!**).
- **Architectural Type Column (Left):**
  - Tiny hairline index: `01 / 06`
  - Monumental tight-grotesk uppercase title spanning boldly across the seam between typography and hardware (`GALAXY`, `VISION`, `SOUND`, `STUDIO`, `PULSE`, `LIVING`)
  - One short, honest single-sentence description (no fluff adjectives)
  - Direct sharp CTA link (`Explore Smartphones →`) + quiet secondary link (`Search Catalog`)
- **Bottom Category Index Bar (Full-Width Hairline Strip):**
  - Replaces the bubbly floating pill dock with an **architectural 6-column bottom hairline bar**:
    `01 Mobile` | `02 TVs` | `03 Audio` | `04 Computing` | `05 Wearables` | `06 Home`
  - Active item gets a crisp **`2px` electric-blue (or chapter-accent) top/bottom progress line** (`layoutId` animated). Clicking, arrow keys, or swiping transitions the full-bleed photograph (smooth `clip-path` curtain wipe + subtle scale `1.06 → 1.0`) and updates the title & CTA immediately.
- **What is Removed:**
  - `AmbientField` purple/indigo WebGL blob shader (**deleted from hero** — let real studio photography and crisp `#070709` matte black provide true drama!).
  - Floating rounded secondary thumbnail card (**deleted**).
  - Floating `"INTERACTIVE STAGE"` instructional card (**deleted**).
  - Floating `BESPOKE 4-DOOR...` / `06 / 06` badges stamped over the photo (**deleted**).

### Tablet (`768px–1023px`) & Mobile (`< 768px`)
- Full-bleed edge-to-edge top/center product frame bleeding straight into the viewport edges (zero side card padding!).
- Bold oversized title overlapping cleanly at the bottom horizon gradient of the photo.
- Direct CTA right below the title.
- Bottom edge-anchored **horizontal swipeable index rail** (`touch-action: pan-y` on the photo stage so horizontal swipe switches categories smoothly without blocking vertical scrolling).

---

## 4. Five Signature Chapters (Phase 3 Preview)

1. **Chapter 01 — Full-Bleed Showroom Stage (`StageHero` v2):** Zero-box edge-to-edge interactive switcher across 6 Samsung rooms.
2. **Chapter 02 — Pinned Scroll Scale & Reveal (`HardwareSequence`):** Desktop `GSAP ScrollTrigger` pinned full-bleed sequence (`scrub: 0.7`) moving cleanly from flagship Smartphone → Foldable → Laptop → TV/Soundbar using **full-bleed directional clip-path wipes and typographic counter-scroll** (zero neon glow orbs). Mobile renders crisp non-pinned vertical scroll-scrubbed plates.
3. **Chapter 03 — The Stone Room (`HomeAtelierChapter`):** Hard full-bleed luminance cut from `#070709` matte obsidian to **`#F5F4F1` warm architectural stone** showcasing `WindFree AC` (which is already shot on a warm stone wall!), `Bespoke Refrigerators`, and home essentials with generous gallery margins and zero dark borders.
4. **Chapter 04 — Audio & Computing Runway (`ShowroomRunway`):** Desktop horizontal ScrollTrigger filmstrip showcasing `Galaxy Buds`, `Q-Series Soundbar`, `Sound Tower`, `Galaxy Tab`, and `Galaxy Book` at dramatic alternating aspect ratios; native `scroll-snap` horizontal gallery on tablet/mobile.
5. **Chapter 05 — Open Architectural Catalog (`CatalogGallery`):** Preserves the exact 16-product catalog, search dialog, filter state, detail dialog, and enquiry handoff — upgraded from heavy rounded boxes to **flush hairline gallery rows / crisp edge-to-edge thumbnails** with subtle hover scale, honest `Price on request` labels, and quiet typography.

---

## 5. Motion & Interaction Discipline

- **Motion ownership:**
  - `GSAP + ScrollTrigger` owns **scroll-scrubbed timelines, full-bleed clip wipes, pinning, and horizontal runway**.
  - `Motion` owns **interactive UI state** (`layoutId` active hairline bars, `AnimatePresence` hero photo curtain wipes, search/detail dialogs, tap feedback).
  - **Optional dependencies dropped unless genuinely earned:** Do *not* ship a purple WebGL blob shader just to say WebGL is installed. Add WebGL/Canvas *only* if a real hardware sequence or optical lens effect requires it.
- **Restrained pointer craft (desktop only):**
  - Subtle `1–2%` photographic pan/scale tracking cursor over the hero stage.
  - Crisp magnetic pull on the single primary CTA button (`±4–6px`).
  - Zero glowing cursor spotlights sweeping over card borders.
- **Reduced motion & `<noscript>`:** Instant crossfades / visible final states, zero pinning, zero parallax, zero hydration mismatches.

---

## 6. Copywriting Rewrite Rules (Honest Retail Voice)

- Replace vague AI adjectives (*"Sculpted glass, titanium presence..."*, *"Discover technology designed around your life"*) with concise, grounded showroom copy:
  - Mobile: `Flagship smartphones and foldables. Browse the current range or request pricing.`
  - TVs: `Large-format screens built for living rooms. Neo QLED and OLED options.`
  - Audio: `Wireless earbuds, soundbars, and freestanding towers for home and travel.`
  - Computing: `Galaxy Book laptops and Galaxy Tab slates for everyday work and study.`
  - Wearables: `Smartwatches for daily tracking and outdoor use.`
  - Home: `Refrigerators and climate systems designed for modern interiors.`
- Keep every disclaimer honest: demo storefront, `Price on request`, no invented specs or fake reviews.

---

## 7. Production Performance & Quality Gates

- Keep Phase 1's **95.7% image optimization win** (`22.78 MB -> 0.97 MB` WebP pool).
- Removing the hero WebGL `<canvas>` reduces idle GPU usage to **0%**.
- Verify **0 console errors / 0 hydration warnings / 0 failed requests** across `1440px`, `1280px`, `768px`, and `390px`.
- Verify visually against all 10 Noqode anti-AI-slop rules before moving to Phase 3.
