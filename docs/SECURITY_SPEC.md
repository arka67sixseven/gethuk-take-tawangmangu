# Security Specification — Gethuk Take Tawangmangu Landing Page

> **Posture:** Security-by-Design Static Web Application (Zero Backend · Zero Database · Zero Auth Cookies · Zero Third-Party Runtime Assets)
> **Scope:** Client-side React Islands, WhatsApp Order Builder, Wisata Edukasi Reservation Builder, External Links, and Static Hosting HTTP Headers.

---

## 1. Architectural Attack-Surface Reduction

By choosing **Astro 5 Static Export (`output: 'static'`)** with zero backend services:
1. **No Server-Side Execution:** Eliminates SQL injection, SSRF, RCE, server misconfiguration, and auth-session hijacking.
2. **No Third-Party Runtime Dependencies:** Zero external font CDNs, zero stock-photo hotlinks, zero third-party analytics trackers, and zero Google Maps iframes — drastically shrinking supply-chain and data-exfiltration surfaces.
3. **Zero PII Persistence:** Customer names, school/institution names, delivery areas, visit dates, and order notes are never written to `localStorage`, `sessionStorage`, cookies, or URL query parameters on our origin.

---

## 2. Threat Model (STRIDE-Lite for Static UMKM Landing Page)

| Threat | Attack Vector | Impact | Preventive Control |
|---|---|---|---|
| **DOM / Reflected XSS** | Rendering unsanitized user inputs or dynamic HTML strings into DOM (`dangerouslySetInnerHTML`, Astro `set:html`) | Script execution in visitor browser, phishing overlay | Strictly forbid `dangerouslySetInnerHTML`, `set:html` on user data, `eval`, and `innerHTML`. Rely exclusively on React/Astro auto-escaping text nodes + strict CSP `script-src 'self'`. |
| **WhatsApp Parameter / Message Injection & Phishing** | Crafted notes containing URLs (`https://evil.test`), BiDi override characters (`U+202E`), control chars (`\r\n`), or mega-strings sent to seller's WhatsApp | Social engineering against UMKM owner, broken WA links, client DoS | Strict Zod validation + `sanitizeText()` pipeline (NFKC normalize, strip control & BiDi chars, reject/block URL patterns in notes, hard character caps, `encodeURIComponent`, URL length cap `≤ 2000` chars). |
| **Client-Side Price / Catalog Tampering** | Mutating cart state to inject fake SKUs, negative quantities (`-5`), or `Rp 0` prices into the WhatsApp summary | Misleading order messages sent to UMKM staff | Cart stores only `{ productId, qty }`. On every render and checkout build, `productId` is verified against the immutable `PRODUCTS` allowlist and `qty` is clamped/validated to integer `1..99`; unit prices are always resolved from `PRODUCTS`, never from mutable state. |
| **Open Redirect / Reverse Tabnabbing** | Compromised or dynamic hrefs opening `javascript:` URIs or leaking `window.opener` | Phishing redirect or parent-tab hijack | Hard-coded `EXTERNAL_LINKS` allowlist in `src/data/siteConfig.ts`; `wa.me` base hard-locked to `https://wa.me/6285700457224`; shared `<ExternalLink>` enforces `https:` protocol validation + `target="_blank" rel="noopener noreferrer"`. |
| **Clickjacking & MIME Sniffing** | Embedding landing page in malicious `<iframe>` or tricking browser content sniffing | Deceptive clicks / script interpretation | `X-Frame-Options: DENY`, CSP `frame-ancestors 'none'`, and `X-Content-Type-Options: nosniff`. |
| **PII Exposure on Shared Devices** | Storing customer name/phone/school/address in `localStorage` on shared school/kiosk computers | Privacy leak to subsequent users | **Strict Zero-PII-in-Storage Policy:** Form inputs stay strictly in ephemeral React state and reset after checkout/reload. |
| **Supply-Chain Compromise** | Unpinned npm packages or third-party script CDNs | Malicious JS bundled or loaded at runtime | Minimal dependency graph, committed `package-lock.json`, `npm ci`, `npm audit --audit-level=high`, zero runtime CDN scripts. |

---

## 3. Production HTTP Security Headers Configuration

Both static deployment configs (`public/_headers` for Cloudflare Pages / Netlify and `vercel.json` for Vercel) will enforce identical strict headers:

### 3.1 `public/_headers` (Cloudflare Pages / Netlify)

```text
/*
  Content-Security-Policy: default-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
```

### 3.2 `vercel.json` (Vercel Equivalent)

```json
{
  "$schema": "https://openapi.vercel.sh/vercel.json",
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; upgrade-insecure-requests"
        },
        {
          "key": "Strict-Transport-Security",
          "value": "max-age=63072000; includeSubDomains; preload"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        },
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "Referrer-Policy",
          "value": "strict-origin-when-cross-origin"
        },
        {
          "key": "Permissions-Policy",
          "value": "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()"
        },
        {
          "key": "Cross-Origin-Opener-Policy",
          "value": "same-origin"
        },
        {
          "key": "Cross-Origin-Resource-Policy",
          "value": "same-origin"
        }
      ]
    },
    {
      "source": "/_astro/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    }
  ]
}
```

### 3.3 CSP Implementation Notes
- **Zero `'unsafe-inline'` in `script-src` and `style-src`:**
  - Astro `build.inlineStylesheets: 'never'` ensures all CSS emits as external `/_astro/*.css` files, eliminating inline `<style>` tags.
  - All React islands bundle as external ES modules under `/_astro/*.js`.
  - No inline `style={{ ... }}` attributes are required for layout; aspect ratios and tokens use static Tailwind utility classes / CSS custom properties.
  - Structured data `<script type="application/ld+json">` is non-executable JSON metadata and is not blocked by `script-src 'self'`.
  - Playwright verification in Phase 4 will serve `dist/` with these exact headers and assert **zero CSP violations** in the browser console.

---

## 4. Input Sanitization & Zod Validation Specification

### 4.1 Shared Sanitization Pipeline (`src/lib/sanitize.ts`)

Every user-supplied string passes through `sanitizeUserText(raw, maxLen)` **before** Zod validation and **before** WhatsApp template interpolation:
1. Apply Unicode `NFKC` normalization (`raw.normalize('NFKC')`).
2. Strip ASCII C0/C1 control characters (`[\u0000-\u001F\u007F-\u009F]`), including raw `\r`, `\n`, `\t`, and null bytes.
3. Strip Unicode BiDi override and zero-width invisible characters (`[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]`).
4. Collapse consecutive whitespace into a single space and `.trim()`.
5. Enforce hard max-length cutoff.
6. Provide a `containsUrlLikePattern(text)` validator that rejects `http://`, `https://`, `www.`, `wa.me`, `bit.ly`, and `javascript:` inside free-text notes so attackers cannot smuggle clickable phishing links into the UMKM owner's WhatsApp inbox.

### 4.2 Builder 1: Keranjang Oleh-Oleh (`OrderBuilderSchema`)

| Field | Rule | Error Message (Indonesian) |
|---|---|---|
| `items` | Array of `{ productId, quantity }`, length `1..20`; `productId` MUST exist in canonical `PRODUCTS` catalog; `quantity` integer `1..99` | `"Keranjang masih kosong. Pilih minimal 1 produk."` / `"Jumlah tiap produk harus antara 1 hingga 99."` |
| `fulfillmentMode` | Strict enum: `'pickup'` (*Ambil di Gerai Tawangmangu*) \| `'frozen-delivery'` (*Kirim Frozen Luar Kota*) | `"Pilih metode pengambilan atau pengiriman."` |
| `customerName` | Required string, `2..60` chars, regex `/^[\p{L}\s.'-]+$/u` | `"Masukkan nama pemesan (2–60 huruf)."` |
| `deliveryArea` | Required **only when** `fulfillmentMode === 'frozen-delivery'`, `3..80` chars, no URLs | `"Masukkan kota/kecamatan tujuan pengiriman."` |
| `notes` | Optional string, `0..160` chars, rejects URL-like patterns | `"Catatan maksimal 160 karakter dan tidak boleh memuat tautan."` |

**WhatsApp Checkout URL Construction (`buildOrderWhatsAppUrl`):**
- Re-validates payload via `OrderBuilderSchema.safeParse(...)`.
- Resolves every product title and unit price strictly from immutable `PRODUCTS` by `productId`.
- Computes authoritative `lineTotal = product.price * item.quantity` and `grandTotal` with integer arithmetic (IDR has no cents, avoiding floating-point drift).
- Formats a warm, readable Indonesian order summary, encodes via `encodeURIComponent`, appends to hard-coded `https://wa.me/6285700457224?text=`, and enforces total URL length `≤ 2000` characters (gracefully truncating optional notes or prompting copy-fallback if needed).

### 4.3 Builder 2: Reservasi Wisata Edukasi / Outing Class (`EduBookingSchema`)

| Field | Rule | Error Message (Indonesian) |
|---|---|---|
| `picName` | Required string, `2..60` chars, `/^[\p{L}\s.'-]+$/u` | `"Masukkan nama penanggung jawab (2–60 huruf)."` |
| `institutionName` | Required string, `3..80` chars, `/^[\p{L}\p{N}\s.,'()&/-]+$/u`, no URLs | `"Masukkan nama sekolah atau komunitas (3–80 karakter)."` |
| `groupType` | Strict enum: `'tk-paud'` \| `'sd-mi'` \| `'smp-sma'` \| `'komunitas-umum'` | `"Pilih kategori rombongan."` |
| `participantCount` | Required integer `10..300` | `"Jumlah peserta wisata edukasi antara 10 hingga 300 orang."` |
| `visitDate` | Required `YYYY-MM-DD`, must parse to a real calendar date strictly `≥ tomorrow` and `≤ today + 365 days` | `"Pilih rencana tanggal kunjungan (minimal H+1 hingga 1 tahun ke depan)."` |
| `notes` | Optional string, `0..200` chars, rejects URL-like patterns | `"Catatan maksimal 200 karakter dan tidak boleh memuat tautan."` |

**WhatsApp Inquiry URL Construction (`buildEduWhatsAppUrl`):**
- Re-validates via `EduBookingSchema.safeParse(...)`.
- Formats a polite Indonesian inquiry message addressed to Tim Gethuk Take Tawangmangu.
- Encodes via `encodeURIComponent` and hard-locks destination to `https://wa.me/6285700457224?text=`.

---

## 5. Client-Side Privacy & External Link Hygiene

1. **Zero PII in `localStorage`:**
   - `localStorage` is **not used at all**.
   - Form fields (`customerName`, `deliveryArea`, `picName`, `institutionName`, `visitDate`, `notes`) exist strictly in ephemeral React state.
   - Cart items (`{ productId, quantity }[]`, zero PII) may optionally persist in `sessionStorage` under key `gt_cart_v1` and are **strictly validated via Zod** on read (corrupted or tampered payloads are discarded silently).
2. **External Link Allowlist (`src/data/siteConfig.ts`):**
   - Allowed external origins ONLY:
     - `https://wa.me/6285700457224`
     - `https://www.instagram.com/gethuk_take_tawangmangu`
     - `https://www.youtube.com/@gethuktakeofficial`
     - `https://www.google.com/maps/search/?api=1&query=Gethuk+Take+Tawangmangu+Ngunut+Karanganyar`
   - All external anchors render through `<ExternalLink>` enforcing `target="_blank" rel="noopener noreferrer"` and asserting `url.protocol === 'https:'`.

---

## 6. Security QA & Pre-Deployment Verification Checklist

| # | Verification Gate | Method | Pass Criteria |
|---|---|---|---|
| 1 | **Zero Unsafe DOM Sinks** | Static grep (`dangerouslySetInnerHTML`, `innerHTML`, `set:html`, `eval`, `javascript:`) | `0` matches across `src/` |
| 2 | **Zero External Runtime Assets** | Inspect built `dist/` HTML/CSS/JS | `0` external image, font, script, or iframe URLs |
| 3 | **Strict CSP Runtime Check** | Serve `dist/` with production headers + Playwright console listener | `0` CSP violations, `0` console errors |
| 4 | **Sanitization & Bounds Unit Tests** | `vitest` (`sanitize.test.ts`, `validation.test.ts`, `whatsapp.test.ts`) | Rejects `qty: 0`, `qty: 100`, unknown SKUs, URLs in notes, BiDi/control chars, past dates, `<10` or `>300` participants |
| 5 | **Zero PII in Web Storage** | Playwright check of `localStorage` & `sessionStorage` after filling both forms | `localStorage.length === 0`; `sessionStorage` contains zero names, schools, areas, dates, or notes |
| 6 | **External Link Security** | Playwright DOM assertion on all `a[target="_blank"]` | 100% include `noopener` and `noreferrer` and match `https:` allowlist |
| 7 | **Dependency Vulnerability Audit** | `npm audit --audit-level=high` | `0` high or critical vulnerabilities |
| 8 | **Live Header Verification** | `curl -sI <deployed-url>` after deploy | All 8 security headers present with exact configured directives |
