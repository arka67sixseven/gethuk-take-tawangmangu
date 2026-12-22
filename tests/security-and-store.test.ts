import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getProductById, PRODUCTS } from '@/data/products';
import { EXTERNAL_LINKS } from '@/data/siteConfig';
import {
  assertSafeHttpsUrl,
  containsSuspiciousMarkup,
  containsUrlLikePattern,
  sanitizeUserText,
} from '@/lib/sanitize';
import { getVisitDateBounds } from '@/lib/format';
import {
  EduBookingSchema,
  isValidFutureVisitDate,
  OrderBuilderSchema,
} from '@/lib/validation';
import {
  buildEduWhatsAppResult,
  buildOrderWhatsAppResult,
} from '@/lib/whatsapp';
import {
  $cartItems,
  $cartSubtotal,
  $cartTotalCount,
  addToCart,
  clearCart,
  hydrateCartFromSession,
  setCartItemQuantity,
} from '@/lib/cartStore';

describe('Sanitization & URL Safety (Adversarial)', () => {
  it('strips ASCII control chars, Unicode BiDi overrides, zero-width chars, and angle brackets', () => {
    const raw = '  Ibu\u202E \tRina\r\n<script>alert(1)</script>\u200B\u0000  ';
    const cleaned = sanitizeUserText(raw, 100);
    expect(cleaned).not.toMatch(/[\u0000-\u001F\u007F\u202E\u200B<>]/);
    expect(cleaned).toBe('Ibu Rina scriptalert(1)/script');
  });

  it('enforces maxLen after normalization and collapsing spaces', () => {
    const cleaned = sanitizeUserText('   A   B   C   D   ', 5);
    expect(cleaned).toBe('A B C');
  });

  it('detects XSS/HTML markup payloads', () => {
    expect(containsSuspiciousMarkup('<script>alert(1)</script>')).toBe(true);
    expect(containsSuspiciousMarkup('<img src=x onerror=alert(1)>')).toBe(true);
    expect(containsSuspiciousMarkup('javascript:alert(1)')).toBe(true);
    expect(containsSuspiciousMarkup('Mohon ambil jam 10 pagi di gerai.')).toBe(false);
  });

  it('detects phishing and URL-like patterns in free text', () => {
    expect(containsUrlLikePattern('Kunjungi https://evil.example/promo')).toBe(true);
    expect(containsUrlLikePattern('Cek http://phish.test')).toBe(true);
    expect(containsUrlLikePattern('Klik www.fake-promo.id')).toBe(true);
    expect(containsUrlLikePattern('Chat wa.me/62811111111')).toBe(true);
    expect(containsUrlLikePattern('Buka //evil.test/steal')).toBe(true);
    expect(containsUrlLikePattern('Buka bit.ly/hadiah')).toBe(true);
    expect(containsUrlLikePattern('Kirim via Paxel ke Sleman, Yogyakarta')).toBe(false);
  });

  it('blocks non-HTTPS external URLs', () => {
    expect(assertSafeHttpsUrl(EXTERNAL_LINKS.whatsappBase)).toBe(EXTERNAL_LINKS.whatsappBase);
    expect(() => assertSafeHttpsUrl('javascript:alert(1)')).toThrow();
    expect(() => assertSafeHttpsUrl('http://example.com')).toThrow();
    expect(() => assertSafeHttpsUrl('data:text/html,<script>alert(1)</script>')).toThrow();
  });
});

describe('Catalog Prototype-Lookup Immunity', () => {
  it('returns undefined for prototype keys and unknown SKUs', () => {
    expect(getProductById('constructor')).toBeUndefined();
    expect(getProductById('toString')).toBeUndefined();
    expect(getProductById('__proto__')).toBeUndefined();
    expect(getProductById('valueOf')).toBeUndefined();
    expect(getProductById('fake-sku-000')).toBeUndefined();
    expect(getProductById('gethuk-original')?.name).toBe('Gethuk Take Original');
  });
});

describe('Keranjang Oleh-Oleh Validation & WhatsApp Builder', () => {
  const originalProduct = PRODUCTS[0]!;

  it('rejects empty cart, out-of-range quantities, NaN/Infinity, unknown SKU, and duplicate SKUs', () => {
    expect(
      OrderBuilderSchema.safeParse({
        items: [],
        fulfillmentMode: 'pickup',
        customerName: 'Budi Santoso',
      }).success
    ).toBe(false);

    for (const badQty of [0, -1, 100, 9999, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(
        OrderBuilderSchema.safeParse({
          items: [{ productId: originalProduct.id, quantity: badQty }],
          fulfillmentMode: 'pickup',
          customerName: 'Budi Santoso',
        }).success
      ).toBe(false);
    }

    expect(
      OrderBuilderSchema.safeParse({
        items: [{ productId: 'constructor', quantity: 2 }],
        fulfillmentMode: 'pickup',
        customerName: 'Budi Santoso',
      }).success
    ).toBe(false);

    expect(
      OrderBuilderSchema.safeParse({
        items: [
          { productId: originalProduct.id, quantity: 2 },
          { productId: originalProduct.id, quantity: 3 },
        ],
        fulfillmentMode: 'pickup',
        customerName: 'Budi Santoso',
      }).success
    ).toBe(false);
  });

  it('rejects XSS and phishing URL payloads in buyer name, delivery area, and notes', () => {
    const xssRes = buildOrderWhatsAppResult({
      items: [{ productId: originalProduct.id, quantity: 2 }],
      fulfillmentMode: 'pickup',
      customerName: 'Budi Santoso',
      notes: '<img src=x onerror=alert(1)>',
    });
    expect(xssRes.ok).toBe(false);

    const scriptRes = buildOrderWhatsAppResult({
      items: [{ productId: originalProduct.id, quantity: 2 }],
      fulfillmentMode: 'pickup',
      customerName: '<script>alert(1)</script>',
    });
    expect(scriptRes.ok).toBe(false);

    const phishRes = buildOrderWhatsAppResult({
      items: [{ productId: originalProduct.id, quantity: 2 }],
      fulfillmentMode: 'pickup',
      customerName: 'Budi Santoso',
      notes: 'Konfirmasi di https://evil.example/claim',
    });
    expect(phishRes.ok).toBe(false);

    const missingArea = buildOrderWhatsAppResult({
      items: [{ productId: originalProduct.id, quantity: 2 }],
      fulfillmentMode: 'frozen-delivery',
      customerName: 'Budi Santoso',
      deliveryArea: '',
    });
    expect(missingArea.ok).toBe(false);
  });

  it('ignores forged client prices and hard-locks wa.me/6285700457224 within 2000 chars', () => {
    const forgedPayload = {
      items: [
        // Attempt to tamper price to Rp 0
        { productId: originalProduct.id, quantity: 3, price: 0 } as unknown as {
          productId: string;
          quantity: number;
        },
      ],
      fulfillmentMode: 'frozen-delivery' as const,
      customerName: 'Ibu\u202E Rina Hartati',
      deliveryArea: 'Sleman, Yogyakarta',
      notes: 'Mohon kemas vakum rapi\r\nuntuk pengiriman besok',
    };

    const result = buildOrderWhatsAppResult(forgedPayload);
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.grandTotal).toBe(originalProduct.price * 3);
    expect(result.url.startsWith('https://wa.me/6285700457224?text=')).toBe(true);
    expect(result.url.length).toBeLessThanOrEqual(2000);
    expect(result.message).toContain('Ibu Rina Hartati');
    expect(result.message).not.toContain('\u202E');
    expect(result.message).toContain('Kirim Frozen Luar Kota (Sleman, Yogyakarta)');
  });
});

describe('Wisata Edukasi Validation & WhatsApp Builder', () => {
  const { minDate, maxDate } = getVisitDateBounds();

  it('enforces participant bounds 10..300 and valid calendar visit dates H+1..+365d', () => {
    expect(isValidFutureVisitDate('2026-02-31')).toBe(false);
    expect(isValidFutureVisitDate('2020-01-01')).toBe(false);
    expect(isValidFutureVisitDate(minDate)).toBe(true);
    expect(isValidFutureVisitDate(maxDate)).toBe(true);

    for (const badCount of [0, 9, 301, 15.5, Number.NaN]) {
      expect(
        EduBookingSchema.safeParse({
          picName: 'Ibu Siti Aminah',
          institutionName: 'SD Negeri 01 Karanganyar',
          groupType: 'sd-mi',
          participantCount: badCount,
          visitDate: minDate,
        }).success
      ).toBe(false);
    }
  });

  it('rejects XSS & URL payloads in school name or notes', () => {
    const badSchool = buildEduWhatsAppResult({
      picName: 'Pak Hendra',
      institutionName: 'SDN 1 https://evil.test',
      groupType: 'sd-mi',
      participantCount: 40,
      visitDate: minDate,
    });
    expect(badSchool.ok).toBe(false);

    const badNotes = buildEduWhatsAppResult({
      picName: 'Pak Hendra',
      institutionName: 'SDN 1 Tawangmangu',
      groupType: 'sd-mi',
      participantCount: 40,
      visitDate: minDate,
      notes: '<script>alert(1)</script>',
    });
    expect(badNotes.ok).toBe(false);
  });

  it('generates sanitized hard-locked WhatsApp URL for valid inquiry', () => {
    const res = buildEduWhatsAppResult({
      picName: 'Ibu Siti Aminah',
      institutionName: 'SD Negeri 01 Karanganyar',
      groupType: 'sd-mi',
      participantCount: 45,
      visitDate: minDate,
      notes: 'Tiba jam 09.00 WIB dengan 1 bus.',
    });

    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.url.startsWith('https://wa.me/6285700457224?text=')).toBe(true);
    expect(res.url.length).toBeLessThanOrEqual(2000);
    expect(res.message).toContain('SD Negeri 01 Karanganyar');
    expect(res.message).toContain('45 orang');
  });
});

describe('Nanostores Cart Tamper Resistance & Zero-PII Storage', () => {
  const sessionMap = new Map<string, string>();
  const localSetSpy = vi.fn();

  beforeEach(() => {
    sessionMap.clear();
    localSetSpy.mockClear();

    const mockStorage = (backing: Map<string, string>) => ({
      getItem: (k: string) => backing.get(k) ?? null,
      setItem: (k: string, v: string) => {
        backing.set(k, v);
      },
      removeItem: (k: string) => {
        backing.delete(k);
      },
      clear: () => backing.clear(),
    });

    vi.stubGlobal('window', {
      sessionStorage: mockStorage(sessionMap),
      localStorage: {
        getItem: () => null,
        setItem: localSetSpy,
        removeItem: vi.fn(),
        clear: vi.fn(),
      },
    });
    clearCart();
  });

  afterEach(() => {
    clearCart();
    vi.unstubAllGlobals();
  });

  it('recovers cleanly from corrupted or tampered sessionStorage JSON', () => {
    sessionMap.set('gt_cart_v1', '{not-valid-json');
    hydrateCartFromSession(true);
    expect($cartItems.get()).toHaveLength(0);
    expect(sessionMap.has('gt_cart_v1')).toBe(false);

    sessionMap.set(
      'gt_cart_v1',
      JSON.stringify([
        { productId: 'constructor', quantity: 5 },
        { productId: 'gethuk-original', quantity: 9999 },
      ])
    );
    hydrateCartFromSession(true);
    expect($cartItems.get()).toHaveLength(0);
    expect(sessionMap.has('gt_cart_v1')).toBe(false);
  });

  it('deduplicates and clamps valid sessionStorage items and ignores NaN/Infinity mutations', () => {
    sessionMap.set(
      'gt_cart_v1',
      JSON.stringify([
        { productId: 'gethuk-original', quantity: 60 },
        { productId: 'gethuk-original', quantity: 50 },
      ])
    );
    hydrateCartFromSession(true);
    expect($cartItems.get()).toHaveLength(1);
    expect($cartTotalCount.get()).toBe(99);

    addToCart('gethuk-jahe', Number.NaN);
    addToCart('gethuk-jahe', Number.POSITIVE_INFINITY);
    setCartItemQuantity('gethuk-original', Number.NaN);
    expect($cartItems.get()).toHaveLength(1);
    expect($cartTotalCount.get()).toBe(99);
    expect($cartSubtotal.get()).toBe(99 * (getProductById('gethuk-original')?.price ?? 0));

    // Zero writes to localStorage ever
    expect(localSetSpy).not.toHaveBeenCalled();
  });
});
