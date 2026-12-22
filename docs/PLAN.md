# Architectural Plan — Gethuk Take Tawangmangu Landing Page

> **Project:** Production-grade UMKM Landing Page for **Gethuk Take Tawangmangu** (*"Oleh-oleh Khas Tawangmangu"*)
> **Competition:** VibeIT: Vibe Coding Landing Page UMKM — **Informatics Expo UII 2026** (Submission Deadline: 31 Dec 2026 · Expo: 7 Jan 2027)
> **Status:** Step 1 — Architecture & Blueprint (Awaiting User Approval; no code or packages installed yet)

---

## 1. Workspace & Local Environment Audit

Inspected `/home/arkana/Downloads/coding/gethukTake` on `2026-12-22`:

| Check | Result |
|---|---|
| **Working Directory State** | **Completely empty** (`0` files, no `package.json`, no `.git`, no scaffolded folders) |
| **Workspace-Level Skills** | **0** (no `.agents/skills`, `.agent/skills`, or `.opencode/skills` in workspace) |
| **Global User Skills** | **267** directories in `/home/arkana/.agents/skills/` (**153** direct specialist skills + **114** category-pointer skills) |
| **Antigravity Built-in Skills** | **21** directories in `/home/arkana/.gemini/antigravity-cli/builtin/skills/` |
| **Total Installed Skills Discovered** | **288** |
| **Local Toolchain** | `node v26.14.0`, `npm 12.2.3`, `git` available (`pnpm` and `bun` not installed; will use `npm` with `package-lock.json`) |

---

## 2. Complete Installed Skills Audit (288 Total)

### 2.1 Selected Skills (20 Active Skills)

These skills directly serve the quality, craft, accessibility, security, and competition-readiness of Gethuk Take Tawangmangu's landing page:

| # | Skill | Source | Planned Phase(s) | Exact Role in This Project |
|---|---|---|---|---|
| 1 | `frontend-design` | Global | Phase 1, 3 | Define the *"Contemporary Javanese Artisanal Culinary"* direction, distinctive signature hero, anti-template choices, and natural Indonesian UI microcopy. |
| 2 | `ui-ux-pro-max` | Global | Phase 1, 3, 5 | Enforce visual hierarchy, mobile-first layout, ≥44px touch targets, consistent vector icon system (no structural emojis), and form UX states. |
| 3 | `design-system` | Global | Phase 1, 4 | Author semantic CSS/Tailwind design tokens, verify WCAG AA contrast pairings, and run the 10-dimension visual consistency & AI-slop audit. |
| 4 | `ui-designer` | Global | Phase 1, 3 | Specify interaction states (default, hover, focus, empty, error, success), modal/drawer focus management, and keyboard flows. |
| 5 | `frontend-developer` | Global | Phase 2, 3 | Implement clean semantic HTML, Astro static layout, Tailwind CSS v4 styling, and responsive mobile-first composition. |
| 6 | `react-specialist` | Global | Phase 3 | Build lean React 19 interactive islands (Product Catalog + Modal, Slide-over Cart Drawer, Wisata Edukasi Form, FAQ Accordion) without unnecessary re-renders. |
| 7 | `typescript-pro` | Global | Phase 2, 3 | Model strict TypeScript contracts (`SiteConfig`, `Product`, `MediaSlot`, `CartItem`, `EduBooking`) with discriminated unions and zero `any`. |
| 8 | `zod-validation-expert` | Global | Phase 3 | Enforce strict runtime validation & sanitization schemas for both WhatsApp builders (bounds `1..99`, date windows, URL-injection rejection). |
| 9 | `accessible-animation` | Global | Phase 1, 3 | Implement tiered `prefers-reduced-motion` degradation (WCAG 2.3.3 / C39): remove large displacement, soften transitions to ≤200ms opacity fades, keep focus rings. |
| 10 | `60fps-animation` | Global | Phase 3 | Restrict animations to GPU-composited `transform` and `opacity`; prevent layout thrashing on drawer, modal, and filter transitions. |
| 11 | `micro-interaction` | Global | Phase 3 | Craft subtle, tactile feedback for cart additions, filter switching, quantity steppers, and drawer/modal entrances. |
| 12 | `security-auditor` | Global | Phase 1, 5 | Author `SECURITY_SPEC.md`, define strict CSP/HSTS headers, audit `wa.me` encoding boundaries, and verify zero-PII storage compliance. |
| 13 | `secure-code-guardian` | Global | Phase 3, 5 | Guard implementation against DOM XSS, `dangerouslySetInnerHTML`, `javascript:` URLs, prototype pollution, and unsafe external links. |
| 14 | `seo-specialist` | Global | Phase 3, 5 | Implement Indonesian SEO metadata, `FoodEstablishment`/`LocalBusiness` JSON-LD, Open Graph tags, canonical URLs, `robots.txt`, and `sitemap.xml`. |
| 15 | `accessibility-tester` | Global | Phase 5 | Audit WCAG 2.1 AA contrast, focus traps in Cart Drawer & Detail Modal, ARIA live regions for cart/errors, and full keyboard navigation. |
| 16 | `anti-ui-slop-reviewer` | Global | Phase 5 | Run an adversarial finish-gate check against generic AI patterns, dead controls, missing states, mobile overflow, and token drift. |
| 17 | `performance-engineer` | Global | Phase 5 | Verify zero-JS static sections, bundle budgets, `CLS = 0` via locked aspect ratios, and self-hosted `@fontsource` loading. |
| 18 | `test-automator` | Global | Phase 4, 5 | Write Vitest unit tests covering Zod schemas, price lookup integrity, sanitization edge cases, and WhatsApp URL generation. |
| 19 | `playwright-expert` | Global | Phase 5 | Run automated desktop (`1440px`) and mobile (`375px`) E2E tests covering filtering, cart checkout flow, EduTour form, reduced-motion, and zero CSP/console errors. |
| 20 | `ui-ux-tester` | Global | Phase 5 | Execute structured end-to-end user-flow QA across both business pillars (Oleh-Oleh checkout & Wisata Edukasi reservation) before release. |

*(Optional for Phase 6 post-launch showcase: `ui-demo` can be activated if the user later asks to record the VibeIT 2026 Video Showcase walkthrough.)*

### 2.2 Skipped Skills (268 Skipped Skills)

Every remaining installed skill is accounted for below and skipped because it is outside the scope of a zero-backend static UMKM landing page:

- **Other Frontend Frameworks & Native/Mobile/Desktop Runtimes (18):** `angular-architect`, `vue-expert`, `vue-expert-js`, `nextjs-developer` *(Astro SSG selected over Next.js for stricter CSP & zero-JS default)*, `react-expert` *(covered by `react-specialist`)*, `flutter-expert`, `expo-react-native-expert`, `react-native-expert`, `mobile-developer`, `swift-expert`, `kotlin-specialist`, `electron-pro`, `wordpress-pro`, `shopify-expert`, `salesforce-developer`, `laravel-specialist`, `rails-expert`, `django-expert`.
- **Backend, APIs, Databases & Distributed Systems (28):** `backend-developer`, `fullstack-developer`, `fullstack-guardian`, `node-specialist`, `fastapi-expert`, `spring-boot-engineer`, `java-architect`, `dotnet-core-expert`, `csharp-developer`, `nestjs-expert`, `golang-pro`, `php-pro`, `python-pro`, `rust-engineer`, `cpp-pro`, `embedded-systems`, `api-designer`, `api-documenter`, `graphql-architect`, `websocket-engineer`, `microservices-architect`, `database-administrator`, `database-optimizer`, `postgres-best-practices`, `postgres-pro`, `sql-pro`, `payment-integration`, `fintech-engineer`.
- **Cloud, DevOps, Infra & Data/ML Engineering (22):** `cloud-architect`, `cloudflare` *(deployment headers are simple static `_headers`, no Workers/D1/KV needed)*, `devops-engineer`, `deployment-engineer`, `docker-expert`, `kubernetes-specialist`, `terraform-engineer`, `sre-engineer`, `monitoring-expert`, `chaos-engineer`, `network-engineer`, `data-engineer`, `spark-engineer`, `pandas-pro`, `ai-engineer`, `llm-architect`, `ml-engineer`, `ml-pipeline`, `mlops-engineer`, `fine-tuning-expert`, `rag-architect`, `prompt-engineer`.
- **Heavy Graphics, 3D WebGL, Specialized Media & Extra Animation Tech (18):** `threejs-animation`, `threejs-fundamentals`, `threejs-geometry`, `threejs-interaction`, `threejs-lighting`, `threejs-loaders`, `threejs-materials`, `threejs-postprocessing`, `threejs-shaders`, `threejs-textures`, `game-developer`, `ascii-animation`, `lottie-animation`, `gsap-web` *(native CSS + lightweight transitions avoid unnecessary JS bloat)*, `glassmorphism` *(explicitly avoided to prevent AI-slop aesthetic)*, `page-transition-animation` *(single-page landing site)*, `svg-animation`, `canvas-design`.
- **General Engineering, Debugging, Docs, Business, Compliance & Meta Utilities (47):** `architecture-designer`, `architect-reviewer`, `build-engineer`, `browser-debugger`, `business-analyst`, `cli-developer`, `code-documenter`, `code-reviewer`, `codebase-orchestrator`, `compliance-auditor`, `context-manager`, `debugger`, `debugging-wizard`, `dependency-manager`, `error-detective`, `feature-forge`, `frontend-patterns` *(covered by `frontend-developer` + `react-specialist`)*, `gdpr-ccpa-compliance` *(zero PII stored / Indonesian UMKM context)*, `git-workflow-manager`, `image-logo-icons`, `javascript-pro` *(strict TypeScript used)*, `legacy-modernizer`, `mcp-developer`, `atlassian-mcp`, `penetration-tester`, `product-manager`, `project-manager`, `qa-expert`, `readme-generator`, `refactoring-specialist`, `risk-manager`, `security-engineer`, `security-reviewer` *(covered by `security-auditor` + `secure-code-guardian`)*, `skill-audit`, `skill-router`, `spec-miner`, `technical-writer`, `test-master`, `the-fool`, `theme-factory`, `ui-demo` *(deferred to Phase 6 if showcase recording is requested)*, `ui-fixer`, `unslop-commit`, `unslop-file`, `unslop-review`, `vault-daydream`, `web-artifacts-builder`.
- **Category-Pointer Index Skills (114):** All `*-category-pointer` directories in `/home/arkana/.agents/skills/` (`agent-behavior-category-pointer`, `agent-evaluation-category-pointer`, `agent-orchestration-category-pointer`, `agent-persona-category-pointer`, `agent-squad-category-pointer`, `agent-tooling-category-pointer`, `ai-agents-category-pointer`, `ai-category-pointer`, `ai-ml--app-builder-category-pointer`, `ai-ml-category-pointer`, `ai-research-category-pointer`, `ai-testing-category-pointer`, `analysis-category-pointer`, `andruia-category-pointer`, `api-integration-category-pointer`, `app-builder-category-pointer`, `architecture-category-pointer`, `automation-category-pointer`, `backend-category-pointer`, `blockchain-category-pointer`, `browser-automation-category-pointer`, `business-category-pointer`, `business-strategy-category-pointer`, `cloud-category-pointer`, `code-category-pointer`, `code-quality-category-pointer`, `coding-category-pointer`, `collaboration-category-pointer`, `consulting-category-pointer`, `content-category-pointer`, `content-writing-category-pointer`, `context-optimization-category-pointer`, `core-dev-category-pointer`, `creative-category-pointer`, `data-ai-category-pointer`, `data-category-pointer`, `data-engineering-category-pointer`, `data-science-category-pointer`, `database-category-pointer`, `database-processing-category-pointer`, `databases-category-pointer`, `debugging-category-pointer`, `design-category-pointer`, `design-it-category-pointer`, `developer-tools-category-pointer`, `development-and-testing-category-pointer`, `development-category-pointer`, `devops-category-pointer`, `document-processing-category-pointer`, `document-verification-category-pointer`, `ecommerce-category-pointer`, `education-category-pointer`, `engineering-category-pointer`, `finance-category-pointer`, `framework-category-pointer`, `front-end-category-pointer`, `frontend-category-pointer`, `fullstack-category-pointer`, `game-development--game-development-category-pointer`, `game-development-category-pointer`, `general-category-pointer`, `granular-workflow-bundle-category-pointer`, `graphics-processing-category-pointer`, `growth-category-pointer`, `health-category-pointer`, `idea-evaluator-category-pointer`, `knowledge-management-category-pointer`, `legal-category-pointer`, `leiloeiro-category-pointer`, `marketing-category-pointer`, `mcp-category-pointer`, `media-category-pointer`, `media-processing-category-pointer`, `memory-category-pointer`, `meta-category-pointer`, `ml-ops-category-pointer`, `mobile-category-pointer`, `monopoly-category-pointer`, `office-productivity-category-pointer`, `operations-category-pointer`, `orchestration-category-pointer`, `pentest-tools-category-pointer`, `personal-development-category-pointer`, `planning-category-pointer`, `presentation-processing-category-pointer`, `product-category-pointer`, `product-management-category-pointer`, `productivity-category-pointer`, `project-management-category-pointer`, `prompt-engineering-category-pointer`, `quality-category-pointer`, `reasoning-category-pointer`, `reliability-category-pointer`, `research-category-pointer`, `reverse-engineering-category-pointer`, `science-category-pointer`, `security-category-pointer`, `seo-category-pointer`, `skill-authoring-category-pointer`, `spreadsheet-processing-category-pointer`, `super-code-category-pointer`, `test-automation-category-pointer`, `testing-category-pointer`, `tool-quality-category-pointer`, `tools-category-pointer`, `travel-category-pointer`, `uncategorized-category-pointer`, `video-category-pointer`, `voice-agents-category-pointer`, `web-category-pointer`, `web-development-category-pointer`, `workflow-bundle-category-pointer`, `workflow-category-pointer`, `writing-category-pointer`) — skipped because they are catalog pointers rather than directly executable specialist workflows needed here.
- **Antigravity Built-in CLI Meta Skills (21):** `agy-customizations`, `antigravity_guide`, `automation`, `conversations`, `document_deliverables`, `generative_ui`, `mcp-app-development`, `memory`, `migrate-agent-settings`, `migrate-workflows`, `native_swarm`, `native_swarm_coordination`, `native_swarm_sizing`, `permissioned-github`, `plugin`, `run-workflow`, `swarm_monitor`, `swarm_narrator`, `swarm_pane`, `theme`, `ui-plugin-navigation` — skipped because they govern Antigravity CLI administration, swarms, or plugins rather than building this landing page.

---

## 3. Tech Stack Justification

### Chosen Stack
- **Framework:** **Astro 5** (`output: 'static'` — pure Static Site Generation)
- **Interactive Islands:** **React 19** (`@astrojs/react`, hydrated selectively with `client:visible` / `client:idle` only for interactive controls)
- **Language:** **TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling:** **Tailwind CSS v4** (`@tailwindcss/vite`) + semantic CSS custom properties
- **Typography:** Self-hosted via **`@fontsource-variable/fraunces`**, **`@fontsource-variable/plus-jakarta-sans`**, and **`@fontsource/jetbrains-mono`** (zero external font CDN requests)
- **Icons:** **`lucide-react`** (consistent 1.75px vector stroke icons; zero emojis as UI controls)
- **Validation:** **`zod`** (shared schemas for WhatsApp Order Builder & Wisata Edukasi reservation form)
- **Testing & QA:** **Vitest** (unit tests for schemas, pricing, sanitization, WA URL builder) + **Playwright** (responsive, a11y, reduced-motion, and CSP console verification)
- **Deployment Target:** Static `dist/` deployable to **Cloudflare Pages**, **Netlify**, or **Vercel** with zero backend/database.

### Why Astro 5 + React Islands Beats Next.js Static Export Here
| Dimension | Astro 5 Static + React Islands (Chosen) | Next.js Static Export (`output: 'export'`) |
|---|---|---|
| **Client JS Footprint** | **0 KB** for Hero, Trust Strip, Story, Craft Timeline, Packaging, Location, and Footer; JS loads only for Catalog/Cart/EduForm islands. | Ships full React + Next.js client runtime (~90–120 KB gzipped) on every page. |
| **Strict CSP (`script-src 'self'`)** | Clean external ES modules in `/_astro/`; supports **zero `'unsafe-inline'` scripts** out of the box. | App Router injects inline `<script>self.__next_f.push(...)</script>` chunks that complicate static strict CSP without edge nonces. |
| **Attack Surface** | Zero Node server, zero API routes, zero DB, zero cookies, zero external font/image/iframe requests. | Same static deploy, but larger client hydration surface and framework overhead. |
| **Competition Poster Value** | Strong architectural story: *Islands Architecture + Strict CSP + 100% Offline Asset Hygiene + Core Web Vitals ~100*. | Common default choice; harder to justify extra runtime weight for a single UMKM landing page. |

---

## 4. Proposed Folder Structure

```text
gethukTake/
├── docs/
│   ├── PLAN.md                     # Architectural blueprint & skills audit
│   ├── DESIGN_SYSTEM.md            # Tokens, WCAG contrast, typography, motion, media slots
│   └── SECURITY_SPEC.md            # Threat model, headers, Zod validation, QA checklist
├── public/
│   ├── _headers                    # Strict HTTP security headers (Cloudflare Pages / Netlify)
│   ├── robots.txt                  # Search engine crawl directives
│   ├── favicon.svg                 # Custom Gethuk Take vector monogram favicon
│   └── images/                     # Reserved for Phase 2 real photography (empty in Step 2-3)
├── src/
│   ├── data/
│   │   ├── siteConfig.ts           # Verified brand info, WA/IG/YT, editable BPOM/P-IRT placeholders
│   │   ├── media.ts                # Centralized Dummy Media Layer (23 locked-ratio slots)
│   │   ├── products.ts             # Complete Gethuk Take + derivative snack catalog
│   │   ├── story.ts                # 2016 founder story & 4-stage traditional craft steps
│   │   ├── eduTour.ts              # Wisata Edukasi / Outing Class highlights & package copy
│   │   ├── testimonials.ts         # Structured community/school draft quotes
│   │   └── faq.ts                  # Indonesian FAQ Q&A entries
│   ├── lib/
│   │   ├── sanitize.ts             # NFKC normalization, control/BiDi stripping, URL guard
│   │   ├── validation.ts           # Zod schemas (OrderBuilderSchema, EduBookingSchema)
│   │   ├── whatsapp.ts             # Deterministic, price-verified wa.me URL generator
│   │   ├── format.ts               # IDR currency formatter & Indonesian date formatter
│   │   └── cartStore.ts            # Lightweight reactive store (non-PII {id, qty} only)
│   ├── styles/
│   │   └── global.css              # Tailwind v4 import, semantic tokens, tiered reduced-motion
│   ├── layouts/
│   │   └── BaseLayout.astro        # Semantic HTML shell, SEO meta, OG tags, JSON-LD
│   ├── components/
│   │   ├── ui/
│   │   │   ├── ArtisanMedia.astro  # Static SVG/CSS art-directed dummy slot renderer
│   │   │   ├── ArtisanMediaReact.tsx # React mirror for interactive catalog/modal slots
│   │   │   ├── ExternalLink.tsx    # Safe external link wrapper (allowlist + noopener)
│   │   │   └── KawungPattern.astro # Subtle low-opacity Javanese hairline SVG motif
│   │   ├── sections/
│   │   │   ├── Navbar.astro        # Sticky editorial header + mobile drawer + Cart badge island
│   │   │   ├── Hero.astro          # Split editorial hero + Mount Lawu heritage stamp
│   │   │   ├── TrustStrip.astro    # 4 verified authenticity & legality pillars
│   │   │   ├── HeritageStory.astro # 2016 Edy Blangkon & Tri Suharsi story + 4-step craft timeline
│   │   │   ├── PackagingLegality.astro # Retail box, BPOM/P-IRT badges, frozen shipping guide
│   │   │   ├── EduTourSection.astro    # Pillar 2 intro, photo slots & EduTourForm island
│   │   │   ├── Testimonials.astro  # Editorial quotes + official IG/YT social links
│   │   │   ├── LocationFaq.astro   # FAQ accordion + Ngunut outlet info + local SVG map
│   │   │   └── Footer.astro        # Roasted Espresso footer with verified links & credits
│   │   └── interactive/
│   │       ├── CatalogIsland.tsx   # Category filter tabs, product cards, quick-add & modal trigger
│   │       ├── ProductDetailModal.tsx # Focus-trapped "Detail & Cara Saji" modal
│   │       ├── CartTrigger.tsx     # Navbar badge + floating mobile checkout pill
│   │       ├── CartDrawer.tsx      # Slide-over "Keranjang Oleh-Oleh" WhatsApp Order Builder
│   │       ├── EduTourForm.tsx     # "Reservasi Wisata Edukasi / Outing Class" validated form
│   │       └── FaqAccordion.tsx    # Accessible keyboard-friendly FAQ accordion
│   └── pages/
│       └── index.astro             # Main UMKM landing page composition
├── tests/
│   ├── unit/
│   │   ├── sanitize.test.ts        # Control char, BiDi, URL-injection stripping tests
│   │   ├── validation.test.ts      # Zod boundary tests (qty 0/1/99/100, participants 10..300)
│   │   └── whatsapp.test.ts        # Catalog price authority & wa.me encoding tests
│   └── e2e/
│       └── landing.spec.ts         # Playwright desktop/mobile flow, a11y, reduced-motion, CSP
├── astro.config.mjs                # Static output, sitemap, Vite Tailwind plugin
├── vercel.json                     # Matching HTTP security headers for Vercel deploys
├── tsconfig.json                   # Strict TypeScript settings
└── package.json                    # Pinned dependencies & QA scripts
```

---

## 5. Section-by-Section Landing Page Blueprint

All user-facing copywriting, labels, modal guides, and WhatsApp message templates will be written in **warm, natural, appetizing Indonesian**. All code, comments, filenames, and docs remain in **English**.

| # | Section / Overlay | Anchor / Type | Content & Purpose | Interactivity & Motion |
|---|---|---|---|---|
| **0** | **Sticky Editorial Navbar** | Static + `CartTrigger` Island | Brand monogram + *"Gethuk Take"*, 4 clean links (*Produk*, *Kisah Kami*, *Wisata Edukasi*, *Lokasi & FAQ*), WhatsApp quick link, and **Keranjang** button with `aria-live` item counter. | Mobile slide-down nav drawer; subtle border reveal on scroll. |
| **1** | **Hero — *"Hangatnya Tradisi Lereng Lawu"*** | `#beranda` (Static) | Asymmetric editorial split: left column features Mount Lawu heritage stamp (`1.200 mdpl · Tawangmangu · Sejak 2016`), expressive Fraunces headline, short narrative on Singkong Jalak Towo & kayu bakar, and dual CTAs (**Pesan Oleh-Oleh** primary + **Reservasi Wisata Edukasi** secondary). Right column presents locked `16:10` / `4:3` `hero-main` culinary visual framed by a restrained *kawung* hairline accent. | Subtle Tier-2 entrance fade (degrades cleanly under `prefers-reduced-motion`). |
| **2** | **Trust & Authenticity Strip** | Static | 4 compact, high-contrast trust markers on Soft Sand (`#F3EAE0`): (1) **Singkong Jalak Towo** asli lereng Lawu, (2) **Kukus Kayu Bakar & Tumbuk Manual**, (3) **Legalitas BPOM RI MD & P-IRT**, (4) **Kirim Nusantara hingga Hong Kong**. | Static (0 KB JS). |
| **3** | **Katalog Produk & Oleh-Oleh (Pillar 1)** | `#produk` (`CatalogIsland` React Island) | Category filter bar: **Semua**, **Gethuk Klasik**, **Gethuk Crispy**, **Gethuk Frozen**, **Camilan Tradisional** (Cothot, Timus Ubi, Pisang Pasir, Pisang Crispy). Covers all 9 verified flavors (*Original, Jahe, Gula Merah, Nangka, Durian, Keju, Keju Melt, Cokelat Kacang, Cokelat Lumer*) plus 4 derivative products. Prices clearly isolated in `src/data/products.ts` with a gentle note that retail prices can be confirmed via WhatsApp. | Instant client-side category filtering, **Detail & Cara Saji** modal trigger, and **+ Keranjang** stepper directly on cards. |
| **4** | **Kisah & Proses Tradisional** | `#kisah` (Static) | Founder narrative: **Edy Susanto (Edy Blangkon) & Tri Suharsi** starting in 2016 from a great-grandmother's heirloom recipe. Paired with a **real 4-step chronological process** (`01 Panen Singkong Jalak Towo` → `02 Kukus Kayu Bakar` → `03 Tumbuk Manual` → `04 Kemas Higienis Modern`), using numbered markers purposefully because it is a true culinary sequence. | Lightweight CSS scroll reveal (Tier 2). |
| **5** | **Kemasan, Legalitas & Ketahanan Kirim** | `#legalitas` (Static) | Highlights hygienic modern retail box (`packaging-box`), editable **BPOM RI MD** & **P-IRT** badges sourced from `src/data/siteConfig.ts`, and a scannable **Panduan Ketahanan & Pengiriman** comparison (Suhu Ruang · Kulkas · Frozen Vakum Luar Kota). | Static (0 KB JS). |
| **6** | **Wisata Edukasi / Outing Class Sekolah (Pillar 2)** | `#wisata-edukasi` (Static + `EduTourForm` Island) | Dedicated section for TK, SD, dan Komunitas visiting Tawangmangu: highlights hands-on cassava harvesting, traditional pounding experience, tasting warm gethuk, and taking home souvenirs; 3 visual slots (`edu-harvest`, `edu-making`, `edu-group`). Adjacent clean **Formulir Reservasi Wisata Edukasi** with Zod validation generating a structured, sanitized WhatsApp inquiry to `6285700457224`. | Inline field validation, accessible error summary on invalid submit, preview of generated WA message before opening. |
| **7** | **Cerita Pelanggan & Kanal Resmi** | `#ulasan` (Static) | 3 restrained editorial quotes (buyers of souvenirs, out-of-town frozen gift senders, and school teachers — tagged as editable copy in `src/data/testimonials.ts`) plus official community cards linking safely to **Instagram `@gethuk_take_tawangmangu`** and **YouTube `@gethuktakeofficial`**. | Static (0 KB JS). |
| **8** | **FAQ & Kunjungi Gerai Tawangmangu** | `#lokasi` (`FaqAccordion` Island + Static) | Left column: 6 concise Indonesian FAQs (daya tahan gethuk, cara goreng crispy/frozen, ongkir & pengiriman luar kota, kuota & fasilitas outing class, jam operasional, pemesanan rombongan). Right column: verified outlet card (**Ngunut RT 04/06, Tawangmangu, Karanganyar, Jawa Tengah**; **Setiap Hari, 07.00 – 19.00 WIB**), stylized local SVG route map (`location-map` — zero Google Maps iframe leaks), and safe external **Buka di Google Maps** button. | Accessible accordion (`aria-expanded`, `aria-controls`, keyboard support). |
| **9** | **Footer** | Static (Espresso `#231812`) | Warm dark footer with brand wordmark, short Lawu tagline, quick anchor links, verified WhatsApp (`0857-0045-7224`), Instagram, YouTube, legality notice, and clean copyright. | Static (0 KB JS). |
| **Overlay A** | **Slide-over "Keranjang Oleh-Oleh"** | `CartDrawer` React Island | Accessible slide-over drawer: item list with bounded `- / +` steppers (`1..99`) and remove action, fulfillment toggle (**Ambil di Gerai Tawangmangu** vs **Kirim Frozen Luar Kota**), validated optional recipient name / delivery area / brief note, live formatted `Rp` subtotal, and **Pesan via WhatsApp** primary button (`wa.me/6285700457224`) + **Salin Rincian Pesanan** fallback. | Focus trap, ESC/backdrop close, `aria-live="polite"` subtotal updates, empty-cart state with CTA back to `#produk`. |
| **Overlay B** | **"Detail & Cara Saji" Modal** | `ProductDetailModal` React Island | Full flavor notes, ingredients highlight, storage longevity badges (suhu ruang / kulkas / freezer), step-by-step Indonesian serving instructions (*Cara Saji*), and direct quantity add-to-cart control. | Focus trap, return-focus to trigger button on close, ESC close. |

---

## 6. Verified Brand Data & Editable Placeholders (`src/data/siteConfig.ts`)

| Field | Value | Verification Status |
|---|---|---|
| Brand Name | Gethuk Take Tawangmangu | Verified |
| Tagline | Oleh-oleh Khas Tawangmangu | Verified |
| Founders & Year | Edy Susanto (Edy Blangkon) & Tri Suharsi · Sejak 2016 | Verified |
| Address | Ngunut RT 04/06, Tawangmangu, Kabupaten Karanganyar, Jawa Tengah | Verified |
| Operating Hours | Setiap Hari, 07.00 – 19.00 WIB | Verified |
| WhatsApp | `6285700457224` (`0857-0045-7224`) | Verified |
| Instagram | `https://www.instagram.com/gethuk_take_tawangmangu` | Verified |
| YouTube | `https://www.youtube.com/@gethuktakeofficial` | Verified |
| BPOM RI MD Number | `MD [Lengkapi Nomor BPOM RI MD]` (typed placeholder in `siteConfig.ts`) | Editable placeholder |
| P-IRT Number | `P-IRT [Lengkapi Nomor P-IRT]` (typed placeholder in `siteConfig.ts`) | Editable placeholder |
| Product Retail Prices | Indicative IDR placeholders in `src/data/products.ts` (clearly commented for owner confirmation) | Editable placeholder |

---

## 7. Phased Delivery Roadmap (After Approval)

1. **Step 2 — Project Initialization & Data Layer:** Scaffold Astro 5 + React 19 + Tailwind CSS v4 + TypeScript + `@fontsource` + Zod + Vitest, author all `src/data/*` modules, `src/lib/*` validation/sanitization/WhatsApp helpers, and `public/_headers` + `vercel.json`.
2. **Step 3 — UI Implementation & Dummy Media Layer:** Build all 10 sections, `ArtisanMedia` dummy slots, and all 4 interactive React islands strictly following `docs/DESIGN_SYSTEM.md` and `docs/SECURITY_SPEC.md`.
3. **Step 4 — Verification, Security & Anti-Slop Audit:** Run `npm run build`, Vitest unit tests, Playwright desktop/mobile E2E + reduced-motion + CSP console check, WCAG AA audit, and anti-UI-slop finish gate.
4. **Step 5 — Real Photography Swap & Final Polish:** Replace dummy slots in `src/data/media.ts` with real optimized `.webp` photos of Gethuk Take Tawangmangu once UI/UX is approved, update BPOM/P-IRT numbers and retail prices, and prepare final deployment URL.
