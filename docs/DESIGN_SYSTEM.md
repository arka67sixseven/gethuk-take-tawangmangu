# Design System — Gethuk Take Tawangmangu

**Direction: Highland Culinary Atelier.** Warm paper, banana-leaf green, harvest orange and turmeric, taken from the real box and the way gethuk is served. Tokens and shared classes live in `src/styles/global.css`.

## Colour

| Token | Hex | Role |
|---|---|---|
| `cream` | `#FBF8F3` | Paper canvas |
| `sand` | `#F2ECE1` | Photo plinths, tonal bands |
| `espresso` | `#17120F` | Primary ink |
| `bark` | `#5E534B` | Secondary ink |
| `lawu` | `#182E24` | Craft stage, footer, selected segments, focus ring |
| `linen` | `#C3CBBF` | Muted text on `lawu` |
| `turmeric` | `#E6A520` | Accents on `lawu` only |
| `amber-cta` | `#D95D16` | Primary action fill, active tab line |
| `amber-hover` | `#A53F0D` | Action hover, small accent text |
| `control` | `#8C7B6D` | Input and button edges |
| `crimson` | `#B42318` | Errors |

| Pair | Ratio | Use |
|---|---|---|
| espresso on cream / sand | 17.5 / 15.8 | All text |
| bark on cream / sand | 7.04 / 6.35 | Secondary text |
| **espresso on amber-cta** | **4.89** | Primary buttons |
| white on amber-cta | 3.80 | **Never for button text** |
| white on amber-hover | 6.33 | Button hover |
| amber-hover on cream / sand | 5.98 / 5.39 | Small accent text |
| cream / linen / turmeric on lawu | 13.62 / 8.67 / 6.71 | Dark band |
| control on cream / sand | 3.83 / 3.46 | Non-text edges (3:1) |

Dividers are `espresso` at 10% (light) and `cream` at 12% (dark). They are decorative, so never the only edge of a control.

## Type
Self-hosted through `@fontsource`. Fraunces (600, 700) for headings, always upright; Plus Jakarta Sans for everything else; JetBrains Mono only in `.type-label`.

- `.type-display`: `clamp(1.4rem, 7.4vw, 2rem)` on phones, `clamp(2.5rem, 5.2vw, 4.2rem)` from 768px, 1.08, -0.03em. Sized so the hero headline never passes three lines
- `.type-h2`: `clamp(1.55rem, 3.6vw, 3.1rem)`, 1.08, -0.025em
- `.type-body`: 15px, 1.65, max 58ch
- `tabular-nums` on every price, quantity, hour and index

## Shape and layout
- Photos 6–8px, buttons and inputs 4px. `rounded-full` only for the cart count, status dot and mobile cart bar.
- No cards, eyebrow labels above headings, icon squares, shadows, or badges on food photos.
- Neighbouring sections never share a layout.
- Signature motif: Lawu contour lines (`TopoLines.astro`), 4.5% in the hero and 7% on the green stage.

## Spacing
- Sections: `py-9 sm:py-12 md:py-20`. Heading to content: `mb-5 md:mb-10` or the matching top margin.
- On phones, fold or scroll sideways before stacking: Paket Kurasi snaps in one row, the catalogue starts with six, the WhatsApp preview starts closed.
- An E2E guard fails if the page passes 11,300px at 375px wide.

## Order form
Name, WhatsApp and address are optional for pickup; address is required for delivery. Values live in React state only and are sanitized in `src/lib/validation.ts`. Only the submit and copy buttons are pinned, so the keyboard never hides the fields.

## Motion and CSP
- Dynamic visuals use classes or `data-*` attributes, never `style`. `sync-csp-hashes.mjs` fails the build otherwise.
- `src/scripts/page.ts` hides only blocks still below the fold, so nothing is hidden without JavaScript.
- `prefers-reduced-motion` removes reveal, zoom, slide and the scroll-progress line.

## Interaction patterns
| Pattern | How | Used in |
|---|---|---|
| Swap panels | `.swap-stack` > `.swap-panel[data-active]`: all panels share one grid cell, so switching never moves the page | Packaging tabs, journey simulator, edu stages, map info |
| Selected chip | `bg-lawu text-cream` with `aria-pressed` | Box size, journey mode, group type, participant count |
| Selected item | 2px `amber-cta` line with `aria-pressed` | Catalogue tabs, edu photos, map points |
| Press | `.btn-press`, scale 0.98 | Every control |
| Cart feedback | `useCartBump` sets `data-bump`; `CartToast` stays 3.5s, pausing on hover or focus | Any add to cart |
| Scroll-spy | `page.ts` sets `data-active` and `aria-current` | Navbar |
| Route map | Buttons under the map are the accessible controls; pins are a pointer shortcut. The pulse runs three times, then stops | Lokasi |

Adding several products goes through `addProductsToCart()` in `src/lib/cartActions.ts`, which shows one summary toast.

**Unconfirmed figures**, always labelled as estimates in the UI: stage durations and `SESSION_TIERS` in `src/data/eduTour.ts`, access guidance in `src/data/accessPoints.ts`, pin positions in `LocationMapSvg.tsx`.

## Media
22 WebP photos are registered in `src/data/media.ts`; replace a file under the same name to swap it. `location-map` has no `src` and is drawn locally by `LocationMapSvg.tsx`.
