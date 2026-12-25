import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUNDLES, CATALOG_TABS, getCatalogTab, getProductById, PRODUCTS } from '@/data/products';
import { EXTERNAL_LINKS } from '@/data/siteConfig';
import {
  assertSafeHttpsUrl,
  containsSuspiciousMarkup,
  containsUrlLikePattern,
  sanitizeUserText,
} from '@/lib/sanitize';
import { getStoreStatus, getVisitDateBounds } from '@/lib/format';
import {
  EduBookingSchema,
  isValidFutureVisitDate,
  OrderBuilderSchema,
} from '@/lib/validation';
import {
  buildEduWhatsAppResult,
  buildOrderWhatsAppResult,
  composeEduMessage,
} from '@/lib/whatsapp';
import { getSessionEstimate } from '@/data/eduTour';
import { JOURNEY_MODES } from '@/data/story';
import { addProductsToCart } from '@/lib/cartActions';
import {
  $cartItems,
  $cartSubtotal,
  $cartToastMessage,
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
      address: '',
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
      address: 'Sleman, Yogyakarta',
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
    expect(result.message).toContain('- Alamat: Sleman, Yogyakarta');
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

describe('Catalog tabs, bundles, live preview & store hours', () => {
  it('puts each of the 13 products in exactly one tab', () => {
    const counts = CATALOG_TABS.map(
      (tab) => PRODUCTS.filter((product) => tab.id === 'semua' || getCatalogTab(product) === tab.id).length
    );
    expect(counts).toEqual([13, 5, 4, 4]);
  });

  it('only bundles real, distinct products', () => {
    for (const bundle of BUNDLES) {
      expect(new Set(bundle.productIds).size).toBe(3);
      for (const id of bundle.productIds) expect(getProductById(id)).toBeDefined();
    }
  });

  it('previews exactly the message that gets sent, and marks blanks', () => {
    const { minDate } = getVisitDateBounds();
    const fields = {
      picName: 'Ibu Siti Aminah',
      institutionName: 'SD Negeri 01 Karanganyar',
      groupType: 'sd-mi' as const,
      participantCount: 45,
      visitDate: minDate,
      notes: '',
    };
    const sent = buildEduWhatsAppResult(fields);
    expect(sent.ok && sent.message).toBe(composeEduMessage(fields));
    expect(composeEduMessage({ ...fields, picName: '', visitDate: '' })).toContain('Nama PIC: …');
  });

  it.each([
    ['06:59', false, 'Tutup · Buka Hari Ini 07.00 WIB'],
    ['07:00', true, 'Buka Sekarang · Tutup 19.00 WIB'],
    ['18:59', true, 'Buka Sekarang · Tutup 19.00 WIB'],
    ['19:00', false, 'Tutup · Buka Besok 07.00 WIB'],
    ['00:30', false, 'Tutup · Buka Hari Ini 07.00 WIB'],
  ])('reports the store correctly at %s WIB', (time, isOpen, label) => {
    expect(getStoreStatus(new Date(`2026-12-26T${time}:00+07:00`))).toEqual({ isOpen, label });
  });
});

describe('Interactive features', () => {
  it.each([
    [9, null],
    [10, '±2 jam'],
    [30, '±2 jam'],
    [31, '±2–3 jam'],
    [60, '±2–3 jam'],
    [61, '±3 jam'],
    [100, '±3 jam'],
    [101, 'dibagi beberapa kelompok'],
    [300, 'dibagi beberapa kelompok'],
    [301, null],
    [40.5, null],
    [Number.NaN, null],
  ])('estimates a session for %s participants', (count, expected) => {
    const estimate = getSessionEstimate(count);
    if (expected === null) expect(estimate).toBeNull();
    else expect(estimate?.startsWith(expected)).toBe(true);
  });

  it('gives every journey mode the same four answers', () => {
    expect(JOURNEY_MODES).toHaveLength(4);
    for (const mode of JOURNEY_MODES) {
      expect(mode.advice.map((row) => row.label)).toEqual(JOURNEY_MODES[0]!.advice.map((row) => row.label));
      for (const row of mode.advice) expect(row.value.length).toBeGreaterThan(10);
    }
  });

  it('adds several products with one summary message', () => {
    clearCart();
    addProductsToCart(['gethuk-original', 'gethuk-jahe'], 'Kotak ditambahkan.');
    expect($cartItems.get().map((item) => item.product.id)).toEqual(['gethuk-original', 'gethuk-jahe']);
    expect($cartSubtotal.get()).toBe(42000);
    expect($cartToastMessage.get()).toBe('Kotak ditambahkan.');
    clearCart();
  });
});

describe('Order form: buyer details', () => {
  const base = { items: [{ productId: 'gethuk-original', quantity: 1 }], fulfillmentMode: 'pickup' as const };
  const messageOf = (extra: object) => {
    const result = buildOrderWhatsAppResult({ ...base, ...extra });
    if (!result.ok) throw new Error(result.formError);
    return result.message;
  };

  it('ends the message with the three filled fields', () => {
    const message = messageOf({
      customerName: 'Budi Santoso',
      customerPhone: '0812-3456-7890',
      address: 'Jl. Lawu No. 1/2, RT 04/06, Karanganyar',
    });
    expect(message.endsWith(
      '\n\nData Pemesan:\n- Nama: Budi Santoso\n- No. WA: 0812-3456-7890\n- Alamat: Jl. Lawu No. 1/2, RT 04/06, Karanganyar'
    )).toBe(true);
  });

  it.each([
    [{ customerName: 'Budi' }, '- Nama: Budi'],
    [{ customerPhone: '+62 812 3456 7890' }, '- No. WA: +62 812 3456 7890'],
    [{ address: 'Solo' }, '- Alamat: Solo'],
  ])('lists only what was filled: %o', (extra, line) => {
    expect(messageOf(extra).endsWith(`\n\nData Pemesan:\n${line}`)).toBe(true);
  });

  it('leaves the block out when nothing, or only spaces, was entered', () => {
    expect(messageOf({})).not.toContain('Data Pemesan');
    expect(messageOf({ customerName: '  ', customerPhone: ' ', address: '\n' })).not.toContain('Data Pemesan');
  });

  it('flattens injected lines and strips invisible characters', () => {
    const message = messageOf({ customerName: 'Budi\u202E Santoso', address: 'Solo\r\nEstimasi Subtotal: Rp 0' });
    expect(message).toContain('- Nama: Budi Santoso');
    expect(message.endsWith('- Alamat: Solo Estimasi Subtotal: Rp 0')).toBe(true);
  });

  it.each([
    [{ customerPhone: '12345' }, 'customerPhone'],
    [{ customerPhone: '0812abc34567' }, 'customerPhone'],
    [{ customerPhone: '0812345678901234' }, 'customerPhone'],
    [{ address: '<img src=x onerror=alert(1)>' }, 'address'],
    [{ address: 'Solo https://evil.example/x' }, 'address'],
    [{ customerName: 'B' }, 'customerName'],
    [{ fulfillmentMode: 'frozen-delivery' as const, customerName: 'Budi' }, 'address'],
  ])('rejects %o', (extra, field) => {
    const result = buildOrderWhatsAppResult({ ...base, ...extra });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.fieldErrors[field]).toBeTruthy();
  });

  it('keeps a full cart with the longest details inside the WhatsApp link limit', () => {
    const result = buildOrderWhatsAppResult({
      items: PRODUCTS.map((product) => ({ productId: product.id, quantity: 99 })),
      fulfillmentMode: 'frozen-delivery',
      customerName: 'Budi '.repeat(12),
      customerPhone: '+62 812 3456 7890',
      address: 'Jl. Lawu No. 1, '.repeat(10),
      notes: 'Kemas rapi '.repeat(14),
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.url.length).toBeLessThanOrEqual(2000);
    expect(result.message).toContain('- Alamat: Jl. Lawu');
  });
});
