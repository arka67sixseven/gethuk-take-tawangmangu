# Design System — Gethuk Take Tawangmangu

> **Visual Direction:** *Contemporary Javanese Artisanal Culinary*
> Warm, tactile, editorial, high-contrast, mobile-first. Rooted in the real materials of Tawangmangu: warm steamed cassava, roasted firewood embers, harvest amber packaging, golden turmeric, and Mount Lawu's highland cassava leaves.

---

## 1. Aesthetic Thesis & Anti-Slop Rules

### What This Interface IS
- **Editorial Culinary Craft:** Generous whitespace, deliberate Fraunces serif display headlines paired with Indonesian-designed Plus Jakarta Sans body copy, crisp 1px warm-sand borders, and locked photography ratios.
- **Grounded in Subject:** Subtle, low-opacity (`5%`) Javanese *kawung* geometric hairline motifs and a restrained Mount Lawu altitude stamp (`1.200 mdpl · Lereng Lawu · Sejak 2016`) serve as the signature visual anchor without crowding photography.
- **Purposeful Conversion:** Every control maps cleanly to one of two real business actions — building a souvenir WhatsApp order (*Keranjang Oleh-Oleh*) or booking a school field trip (*Reservasi Wisata Edukasi*).

### What This Interface Explicitly Rejects (Anti-UI-Slop Gate)
- **NO** generic purple/blue/indigo gradients, neon glows, floating blurred blobs, or purposeless glassmorphism cards.
- **NO** dated 2000s UMKM brochure clutter, red/yellow flashing banners, or wall-to-wall promo stickers.
- **NO** decorative emojis (`🔥`, `✨`, `🚀`, `🛒`) used as structural UI icons — all icons come from a single vector library (`lucide-react`, uniform `1.75px` stroke).
- **NO** fake vanity counters (`99.9% Satisfaction`, `10,000+ Happy Clients`) — only verified facts (`Sejak 2016`, `Singkong Jalak Towo`, `BPOM RI MD & P-IRT`, `Kirim hingga Hong Kong`).
- **NO** auto-playing carousels, infinite marquees, or scroll-hijacking libraries.

---

## 2. Color Tokens & Verified WCAG 2.1 Contrast Matrix

### 2.1 Core & Semantic Palette

| Token | Hex | Role | Usage Rules |
|---|---|---|---|
| `--surface-canvas` | `#FAF6F0` | Warm Cassava Cream | Primary page background |
| `--surface-subtle` | `#F3EAE0` | Soft Sand | Alternating sections (Trust Strip, Craft Process, Wisata Edukasi) |
| `--surface-card` | `#FFFDF9` | Warm Paper | Product cards, modal, slide-over drawer, form surface |
| `--surface-espresso` | `#231812` | Roasted Espresso | Dark editorial band, footer, primary text ink |
| `--ink-primary` | `#231812` | Roasted Espresso | Headings, primary body copy, prices |
| `--ink-secondary` | `#59483F` | Warm Bark | Supporting paragraphs, captions, metadata |
| `--ink-on-dark` | `#FAF6F0` | Warm Cassava Cream | Primary text on `#231812` surfaces |
| `--ink-muted-on-dark` | `#D7C8BA` | Pale Linen | Secondary links & captions on `#231812` surfaces |
| `--brand-amber` | `#D95D16` | Harvest Amber Orange | Brand accents, large display highlights, warm fills paired with `#231812` ink |
| `--brand-amber-accessible` | `#B5480B` | Deep Harvest Amber | **Primary CTA button fill with `#FFFFFF` text**, inline text links on light surfaces |
| `--brand-amber-hover` | `#9C3C08` | Burnt Amber | Hover/active state for primary CTA buttons |
| `--brand-turmeric` | `#E6A520` | Golden Turmeric | Highlight tags, warm badges (paired with `#231812` ink), focus accents on dark surfaces |
| `--brand-turmeric-text` | `#8A5A00` | Deep Turmeric | Accessible small text/labels on cream/sand surfaces |
| `--brand-lawu` | `#264D36` | Lawu Cassava Leaf Green | Secondary CTA (Wisata Edukasi), legality/WhatsApp badges, focus-visible ring |
| `--brand-lawu-hover` | `#1B3827` | Deep Pine Lawu | Hover/active state for Lawu Green controls |
| `--border-subtle` | `#D6C7B8` | Sand Hairline | Decorative card & section dividers |
| `--border-control` | `#8C7B6D` | Earth Clay | Form input borders & interactive boundaries (≥3:1 non-text contrast) |
| `--state-error` | `#B42318` | Chili Crimson | Validation error messages & invalid field borders |

### 2.2 Calculated WCAG 2.1 Contrast Audit

All ratios below are computed directly from relative luminance:

| Foreground | Background | Ratio | WCAG 2.1 Verdict | Allowed Scope |
|---|---|---|---|---|
| `#231812` (Espresso) | `#FAF6F0` (Cream) | **16.11:1** | **AAA** | All text sizes & icons |
| `#231812` (Espresso) | `#F3EAE0` (Sand) | **14.58:1** | **AAA** | All text sizes & icons |
| `#59483F` (Warm Bark) | `#FAF6F0` (Cream) | **8.05:1** | **AAA** | Secondary body & captions |
| `#59483F` (Warm Bark) | `#F3EAE0` (Sand) | **7.29:1** | **AAA** | Secondary body & captions |
| `#FFFFFF` (White) | `#B5480B` (Deep Amber CTA) | **5.39:1** | **AA** | **Primary CTA buttons (all text sizes)** |
| `#B5480B` (Deep Amber) | `#FAF6F0` (Cream) | **5.01:1** | **AA** | Links, eyebrows, inline accents |
| `#B5480B` (Deep Amber) | `#F3EAE0` (Sand) | **4.53:1** | **AA** | Links & accents on Sand |
| `#231812` (Espresso) | `#D95D16` (Harvest Amber) | **4.57:1** | **AA** | Badges & chips on `#D95D16` fill |
| `#FFFFFF` (White) | `#D95D16` (Harvest Amber) | **3.80:1** | **AA Large Only** | **DO NOT use for normal `<18.66px` white button text**; use `#B5480B` for white-text buttons or `#231812` ink on `#D95D16`! |
| `#D95D16` (Harvest Amber) | `#FAF6F0` (Cream) | **3.53:1** | **AA Large / UI** | Large headings (≥24px), icons, active borders only |
| `#231812` (Espresso) | `#E6A520` (Turmeric) | **8.07:1** | **AAA** | Promo/feature chips & dark-ink badges |
| `#8A5A00` (Deep Turmeric) | `#FAF6F0` (Cream) | **5.51:1** | **AA** | Small warm-gold labels on light surfaces |
| `#FFFFFF` (White) | `#264D36` (Lawu Green) | **9.56:1** | **AAA** | Wisata Edukasi CTA, WhatsApp badges, active pills |
| `#264D36` (Lawu Green) | `#FAF6F0` (Cream) | **8.88:1** | **AAA** | Eyebrows, badges, links, focus ring |
| `#FAF6F0` (Cream) | `#231812` (Espresso) | **16.11:1** | **AAA** | Footer & dark band headings/body |
| `#D7C8BA` (Pale Linen) | `#231812` (Espresso) | **10.62:1** | **AAA** | Footer secondary copy |
| `#E6A520` (Turmeric) | `#231812` (Espresso) | **8.07:1** | **AAA** | Footer accents & dark-surface focus ring |
| `#B42318` (Error) | `#FAF6F0` (Cream) | **6.11:1** | **AA** | Form validation messages |
| `#8C7B6D` (Control Border) | `#FFFDF9` (Paper) | **4.00:1** | **AA Non-Text** | Form input & button borders (WCAG 1.4.11 ≥ 3:1) |

---

## 3. Typography System (100% Self-Hosted via `@fontsource`)

Zero external Google Fonts requests — fonts are bundled locally into `dist/` so `font-src 'self'` remains strict and the site works offline.

| Role | Font Family | Weights | Character & Rationale |
|---|---|---|---|
| **Display / Headings** | `Fraunces` (Variable, soft optical serif) | 500, 600, 700 | Warm artisanal character with soft organic terminals that echo hand-crafted Javanese culinary heritage without feeling stiff. |
| **Body / UI** | `Plus Jakarta Sans` (Variable) | 400, 500, 600, 700 | Designed in Indonesia (Tokotype); crisp legibility for longer Indonesian words, generous x-height, modern editorial balance. |
| **Utility / Data** | `JetBrains Mono` | 400, 500 | Used strictly with restraint for IDR prices (`Rp 25.000`), operating hours (`07.00 – 19.00 WIB`), altitude stamps, and dummy slot labels. Always paired with `font-variant-numeric: tabular-nums`. |

### Responsive Type Scale

| Token | Element | Fluid Size | Line Height | Tracking | Notes |
|---|---|---|---|---|---|
| `text-display` | Hero `<h1>` | `clamp(2.25rem, 4.5vw + 1rem, 4rem)` (36–64px) | `1.08` | `-0.025em` | `Fraunces`, `text-wrap: balance` |
| `text-h2` | Section `<h2>` | `clamp(1.75rem, 2.5vw + 1rem, 2.75rem)` (28–44px) | `1.15` | `-0.02em` | `Fraunces`, `text-wrap: balance` |
| `text-h3` | Card / Feature `<h3>` | `clamp(1.25rem, 1vw + 0.9rem, 1.5rem)` (20–24px) | `1.25` | `-0.01em` | `Fraunces` (600) |
| `text-lead` | Hero / Section intro | `clamp(1.0625rem, 0.5vw + 0.95rem, 1.25rem)` (17–20px) | `1.6` | `0` | `Plus Jakarta Sans` (400), `max-w-[58ch]` |
| `text-body` | Standard body | `1rem` (16px) | `1.65` | `0` | `Plus Jakarta Sans` (400), `max-w-[65ch]` |
| `text-sm` | Card descriptions, form hints | `0.875rem` (14px) | `1.55` | `0` | `Plus Jakarta Sans` |
| `text-eyebrow` | Section overlines | `0.75rem` (12px) | `1.3` | `0.12em` | `Plus Jakarta Sans` (700), uppercase |
| `text-price` | IDR price & slot tags | `0.9375rem–1.125rem` | `1.2` | `-0.01em` | `JetBrains Mono` (500), `tabular-nums` |

---

## 4. Layout Grid, Spacing, Elevation & Accessibility Rules

- **Container Width:** `max-w-[1200px]` centered with responsive horizontal gutters: `16px` (`<640px`), `24px` (`640px–1023px`), `32px` (`≥1024px`).
- **Spacing Rhythm (8px Base):**
  - Section vertical padding: `64px` mobile (`py-16`), `96px` desktop (`lg:py-24`).
  - Component gaps: `16px` / `24px` / `32px` (`gap-4`, `gap-6`, `gap-8`).
  - Card internal padding: `20px` mobile, `24px` desktop.
- **Border Radius Discipline:**
  - Cards & Media frames: `16px` (`rounded-2xl`) — soft, approachable, not overly bubbly.
  - Buttons & Inputs: `10px` (`rounded-[10px]`) — structured and crisp.
  - Category Filter Pills & Badges: `9999px` (`rounded-full`) only for true tags/chips.
- **Tactile Elevation (Warm Espresso Shadow Tint, Never Pure Black):**
  - `shadow-card`: `0 1px 2px rgba(35, 24, 18, 0.06), 0 8px 24px -12px rgba(35, 24, 18, 0.10)`
  - `shadow-drawer`: `0 24px 64px -16px rgba(35, 24, 18, 0.28)`
- **Interactive Ergonomics:**
  - Every interactive button, stepper, filter pill, close icon, and accordion header has a minimum hit area of **`44px × 44px`** (`min-h-11 min-w-11`).
  - Visible keyboard focus ring on all focusable elements: `outline: 2px solid #264D36; outline-offset: 2px;` (and `#E6A520` on dark Espresso surfaces).
  - Sticky navbar height (`72px`) accounted for via `scroll-margin-top: 88px` on all anchor targets (`#produk`, `#kisah`, `#wisata-edukasi`, `#lokasi`).

---

## 5. Motion Rules & Tiered `prefers-reduced-motion` System

All motion uses **GPU-composited properties only (`transform`, `opacity`)** — zero animated `width`, `height`, `top`, `left`, or `box-shadow` repaints.

- **Easing Tokens:**
  - `--ease-artisan`: `cubic-bezier(0.22, 1, 0.36, 1)` (calm, organic deceleration for entrances and drawer slide)
  - `--ease-snappy`: `cubic-bezier(0.2, 0, 0, 1)` (120–180ms button/tab feedback)

### Tiered Reduced-Motion Degradation (WCAG 2.3.3 / C39)

| Motion Element | Normal Motion (`no-preference`) | Tier | Reduced Motion (`reduce`) |
|---|---|---|---|
| Section reveal on scroll | `opacity: 0 → 1`, `translateY(16px → 0)`, `420ms` | **Tier 2** | Strip `translateY`; `opacity: 0 → 1` in `150ms` |
| Cart Drawer slide-over | `translateX(100% → 0)`, `280ms` | **Tier 2** | Strip slide; `opacity: 0 → 1` in `150ms` |
| Product Detail Modal | `scale(0.97 → 1)` + `opacity`, `200ms` | **Tier 2** | Strip scale; `opacity: 0 → 1` in `140ms` |
| Product card image hover | Subtle `scale(1.03)` inside `overflow-hidden`, `350ms` | **Tier 1** | Disabled (`transform: none`) |
| Button hover/focus/active & badge color | Background & border color transition, `150ms` | **Tier 3** | **Preserved** (orientation & feedback cue) |
| Focus ring appearance | Crisp transition | **Tier 3** | **Preserved** |
| Global fallback safety net | — | Safety Net | `animation-duration: 0.01ms` & `scroll-behavior: auto` (never `0s` so `transitionend` listeners still fire) |

---

## 6. Centralized Dummy Media Layer (`src/data/media.ts`)

### Architecture Principle
- **Zero External Stock URLs:** No Unsplash, Pexels, or remote image hotlinks anywhere in code. Guarantees 100% offline stability, zero broken URLs, and strict `img-src 'self' data:` CSP.
- **Single-File Swap to Real Photography:** Every image slot is defined once in `src/data/media.ts` with shape:
  ```ts
  export interface MediaSlot {
    id: MediaSlotId;
    section: string;
    aspectRatio: '16/10' | '16/9' | '4/3' | '3/2' | '1/1';
    label: string;          // Subtle art-directed badge e.g. "hero-main (16:10)"
    captionHint: string;    // Photo brief for future real shoot
    alt: string;            // Natural Indonesian alt text
    palette: 'amber' | 'lawu' | 'turmeric' | 'espresso' | 'sand';
    motif: 'platter' | 'crispy' | 'frozen' | 'snack' | 'craft' | 'box' | 'edu' | 'map';
    src?: string;           // Undefined while dummy active; swap to "/images/hero-main.webp" later!
    width: number;
    height: number;
  }
  ```
- When `src` is `undefined`, `<ArtisanMedia />` renders a tasteful, palette-harmonized local SVG/CSS editorial placeholder card with locked `aspect-ratio` (`CLS = 0`), warm illustrated silhouette motif, subtle grain/kawung accent, and a quiet corner mono tag (`hero-main · 16:10`) so stakeholders can inspect exact framing before shooting/dropping real photos.

### Complete Dummy Image Slot Registry (23 Locked-Ratio Slots)

| # | Slot ID | Section | Ratio | Target Photo Size | Art Direction / Real Photo Brief |
|---|---|---|---|---|---|
| 1 | `hero-main` | Hero | `16/10` | `1600×1000` | Hero spread of warm Gethuk Take variants on woven bamboo/ceramic tray with Tawangmangu mist lighting |
| 2 | `prod-original` | Catalog (Klasik) | `4/3` | `800×600` | Gethuk Take Original — golden-cream hand-pounded cassava texture with grated coconut |
| 3 | `prod-jahe` | Catalog (Klasik) | `4/3` | `800×600` | Gethuk Take Jahe — warm ginger-infused gethuk with fresh ginger slices accent |
| 4 | `prod-gula-merah` | Catalog (Klasik) | `4/3` | `800×600` | Gethuk Take Gula Merah — rich caramelized palm sugar hue |
| 5 | `prod-nangka` | Catalog (Klasik) | `4/3` | `800×600` | Gethuk Take Nangka — golden jackfruit bits layered into soft cassava dough |
| 6 | `prod-durian` | Catalog (Klasik) | `4/3` | `800×600` | Gethuk Take Durian — creamy aromatic durian topping variant |
| 7 | `prod-keju` | Catalog (Klasik/Crispy) | `4/3` | `800×600` | Gethuk Take Keju — generous cheddar shreds over warm gethuk |
| 8 | `prod-keju-melt` | Catalog (Crispy/Frozen) | `4/3` | `800×600` | Gethuk Take Keju Melt — golden fried crispy crust broken open showing melted cheese |
| 9 | `prod-cokelat-kacang` | Catalog (Klasik/Crispy) | `4/3` | `800×600` | Gethuk Take Cokelat Kacang — dark cocoa glaze & roasted crushed peanuts |
| 10 | `prod-cokelat-lumer` | Catalog (Crispy/Frozen) | `4/3` | `800×600` | Gethuk Take Cokelat Lumer — crispy exterior with flowing warm chocolate center |
| 11 | `prod-cothot` | Catalog (Camilan) | `4/3` | `800×600` | Cothot Tawangmangu — golden fried cassava parcels filled with melted palm sugar |
| 12 | `prod-timus-ubi` | Catalog (Camilan) | `4/3` | `800×600` | Timus Ubi — traditional caramelized sweet-potato fritters |
| 13 | `prod-pisang-pasir` | Catalog (Camilan) | `4/3` | `800×600` | Pisang Pasir — crispy panko-coated banana bites with drizzle |
| 14 | `prod-pisang-crispy` | Catalog (Camilan) | `4/3` | `800×600` | Pisang Crispy — golden thin-crunch banana snack |
| 15 | `story-founders` | Heritage Story | `4/3` | `1000×750` | Portrait of founders Edy Susanto (Edy Blangkon) & Tri Suharsi at Tawangmangu kitchen |
| 16 | `craft-steaming` | Craft Timeline (02) | `4/3` | `800×600` | Singkong Jalak Towo steaming in traditional *dandang* over firewood (*kayu bakar*) |
| 17 | `craft-pounding` | Craft Timeline (03) | `4/3` | `800×600` | Traditional manual pounding (*tumbuk manual*) producing chewy artisanal texture |
| 18 | `craft-harvest` | Craft Timeline (01) | `4/3` | `800×600` | Freshly harvested Singkong Jalak Towo on the misty slopes of Mount Lawu |
| 19 | `packaging-box` | Packaging & Legality | `16/10` | `1200×750` | Official orange-gold Gethuk Take retail box & vacuum frozen pack showing BPOM RI MD / P-IRT |
| 20 | `edu-harvest` | Wisata Edukasi | `4/3` | `800×600` | Elementary students learning cassava farming in Tawangmangu fields |
| 21 | `edu-making` | Wisata Edukasi | `4/3` | `800×600` | Students trying hands-on gethuk pounding and shaping with local guides |
| 22 | `edu-group` | Wisata Edukasi | `4/3` | `800×600` | Happy school outing class group photo holding Gethuk Take souvenirs |
| 23 | `location-map` | Location & Visit Us | `16/9` | `1200×675` | Local stylized vector map illustrating Ngunut RT 04/06, Tawangmangu landmarks (zero external iframe) |
