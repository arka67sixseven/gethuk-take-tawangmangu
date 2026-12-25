import fs from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/** Checked at 375px with the catalogue and WhatsApp preview folded. */
const MAX_MOBILE_HEIGHT = 11300;

/** Scrolls to a client:visible island by something inside it and waits until React owns it. */
async function openIsland(page: Page, selector: string) {
  const target = page.locator(selector).first();
  await target.scrollIntoViewIfNeeded();
  await expect(target.locator('xpath=ancestor::astro-island[1]')).not.toHaveAttribute('ssr', '');
}

const pickForBox = (page: Page, name: string) =>
  page.getByTestId('box-builder').getByRole('button', { name: new RegExp(`^Pilih ${name} ke kotak`) });

test.describe('Gethuk Take Tawangmangu — E2E, Responsive, Security & A11y', () => {
  test('zero console/page errors, semantic landmarks, single h1, safe links, zero inline styles', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    await page.goto('/');

    // Single H1 and required semantic landmarks
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('header')).toHaveCount(1);
    await expect(page.locator('main#konten-utama')).toHaveCount(1);
    await expect(page.locator('footer')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'id');

    // Zero inline style attributes anywhere in live DOM
    const inlineStyleCount = await page.locator('[style]').count();
    expect(inlineStyleCount).toBe(0);

    // Every external target=_blank anchor enforces HTTPS + noopener noreferrer
    const externalLinkAudit = await page.locator('a[target="_blank"]').evaluateAll((anchors) =>
      anchors.map((a) => ({
        href: a.getAttribute('href') ?? '',
        rel: a.getAttribute('rel') ?? '',
      }))
    );
    expect(externalLinkAudit.length).toBeGreaterThan(0);
    for (const link of externalLinkAudit) {
      expect(link.href.startsWith('https://')).toBe(true);
      expect(link.rel).toContain('noopener');
      expect(link.rel).toContain('noreferrer');
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  for (const viewport of [
    { name: 'mobile-375', width: 375, height: 812 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'desktop-1280', width: 1280, height: 900 },
    { name: 'desktop-1440', width: 1440, height: 900 },
  ]) {
    test(`zero horizontal page overflow at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const metrics = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(metrics.scrollWidth).toBeLessThanOrEqual(metrics.clientWidth);
    });
  }

  test('mobile catalog expand toggle, category filtering, and Detail modal focus restore', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const catalogSection = page.locator('#produk');
    await catalogSection.scrollIntoViewIfNeeded();
    await expect(catalogSection.locator('astro-island')).not.toHaveAttribute('ssr', '');

    const visibleCards = catalogSection.locator('article:visible');
    await expect(visibleCards).toHaveCount(6);

    const expandButton = page.getByRole('button', { name: /Lihat Semua 13 Varian/i });
    await expect(expandButton).toBeVisible();
    await expandButton.click();
    await expect(visibleCards).toHaveCount(13);

    // Every product sits in exactly one tab (5 + 4 + 4 = 13)
    for (const [tab, count] of [['Gethuk Klasik', 5], ['Camilan Hangat', 4], ['Gethuk Modern', 4]] as const) {
      await catalogSection.getByRole('button', { name: new RegExp(`^${tab}`) }).click();
      await expect(visibleCards).toHaveCount(count);
    }

    // Open detail modal, verify content, close with Escape, confirm focus returns
    const firstDetailButton = visibleCards.first().getByRole('button', { name: /Detail/i });
    await firstDetailButton.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Cara Penyajian')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(firstDetailButton).toBeFocused();
  });

  test('end-to-end Keranjang Oleh-Oleh flow with sanitized wa.me output and zero PII storage', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    // Prevent real popup navigation during test
    await page.addInitScript(() => {
      window.open = () => null;
    });

    const catalogSection = page.locator('#produk');
    await catalogSection.scrollIntoViewIfNeeded();
    await expect(catalogSection.locator('astro-island')).not.toHaveAttribute('ssr', '');

    // Add Gethuk Take Original to cart
    const firstCard = catalogSection.locator('article').first();
    await firstCard.getByRole('button', { name: 'Tambah Gethuk Take Original ke keranjang' }).click();

    // Navbar cart trigger syncs immediately via Nanostores
    const navCartButton = page.getByRole('button', {
      name: /Buka Keranjang Oleh-Oleh, saat ini berisi 1 produk/i,
    });
    await expect(navCartButton).toBeVisible();
    await navCartButton.click();

    const drawer = page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' });
    await expect(drawer).toBeVisible();

    // Increment quantity to 2
    await drawer.getByRole('button', { name: /Tambah jumlah Gethuk Take Original/i }).click();
    await expect(drawer.getByText('Rp 40.000').first()).toBeVisible();

    // Toggle to Kirim Frozen Luar Kota
    await drawer.getByRole('button', { name: /Kirim Frozen Luar Kota/i }).click();

    // Adversarial submission: HTML payload in notes should be rejected
    await drawer.getByLabel(/Nama Pemesan/i).fill('Ibu Rina Hartati');
    await drawer.getByLabel('Nomor WhatsApp').fill('0812-3456-7890');
    await drawer.getByLabel(/Alamat Lengkap/).fill('Sleman, Yogyakarta');
    await drawer.getByRole('button', { name: '+ Tambah catatan' }).click();
    await drawer.getByLabel(/Catatan Tambahan/i).fill('<script>alert(1)</script>');
    await drawer.getByRole('button', { name: /Kirim Pesanan ke WhatsApp/i }).click();
    await expect(drawer.getByRole('alert')).toBeVisible();

    // Valid sanitized submission
    await drawer.getByLabel(/Catatan Tambahan/i).fill('Kemas vakum rapi untuk kirim besok');
    await drawer.getByRole('button', { name: /Kirim Pesanan ke WhatsApp/i }).click();

    const waLink = drawer.getByRole('link', { name: /Buka Pesanan di WhatsApp Sekarang/i });
    await expect(waLink).toBeVisible();
    const href = await waLink.getAttribute('href');
    expect(href).toBeTruthy();
    expect(href!.startsWith('https://wa.me/6285700457224?text=')).toBe(true);
    expect(href!.length).toBeLessThanOrEqual(2000);

    const decoded = decodeURIComponent(href!.split('?text=')[1] ?? '');
    expect(decoded).toContain('Ibu Rina Hartati');
    expect(decoded).toContain('Sleman, Yogyakarta');
    expect(decoded).toContain('Gethuk Take Original x2');

    // Verify ZERO PII in localStorage and sessionStorage
    const storageSnapshot = await page.evaluate(() => ({
      localKeys: Object.keys(window.localStorage),
      sessionRaw: window.sessionStorage.getItem('gt_cart_v1') ?? '',
    }));
    expect(storageSnapshot.localKeys).toEqual([]);
    expect(storageSnapshot.sessionRaw).not.toContain('Rina');
    expect(storageSnapshot.sessionRaw).not.toContain('Sleman');
    expect(storageSnapshot.sessionRaw).not.toContain('3456');
  });

  test('end-to-end Wisata Edukasi reservation flow rejects bad inputs and builds sanitized wa.me URL', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const eduSection = page.locator('#wisata-edukasi');
    await openIsland(page, '#wisata-edukasi form');

    // The dispatch note mirrors the form while typing
    const preview = eduSection.getByTestId('edu-preview');
    await expect(preview).toContainText('Sekolah / Instansi: …');

    // Invalid submission: participant count below 10 + URL injection in notes
    await eduSection.getByLabel(/Nama Penanggung Jawab/i).fill('Ibu Siti Aminah');
    await eduSection.getByLabel(/Nama Sekolah \/ Komunitas/i).fill('SD Negeri 01 Karanganyar');
    await eduSection.getByLabel(/Peserta \(10–300\)/i).fill('5');
    await eduSection.getByLabel(/Catatan Khusus/i).fill('Cek https://evil.test/promo');
    await eduSection.getByRole('button', { name: /Kirim Reservasi via WhatsApp/i }).click();

    await expect(eduSection.getByRole('alert')).toBeVisible();

    // Valid submission
    await eduSection.getByLabel(/Peserta \(10–300\)/i).fill('45');
    await eduSection.getByLabel(/Catatan Khusus/i).fill('Rombongan 1 bus tiba pukul 09.00 WIB');
    await eduSection.getByRole('button', { name: /Kirim Reservasi via WhatsApp/i }).click();

    const waLink = eduSection.getByRole('link', { name: /Buka WhatsApp Sekarang/i });
    await expect(waLink).toBeVisible();
    const href = await waLink.getAttribute('href');
    expect(href).toBeTruthy();
    expect(href!.startsWith('https://wa.me/6285700457224?text=')).toBe(true);

    const decoded = decodeURIComponent(href!.split('?text=')[1] ?? '');
    expect(decoded).toContain('SD Negeri 01 Karanganyar');
    expect(decoded).toContain('45 orang');

    // What the visitor previewed is exactly what WhatsApp receives
    expect(await preview.textContent()).toBe(decoded);

    // Zero PII in localStorage
    const localLen = await page.evaluate(() => window.localStorage.length);
    expect(localLen).toBe(0);
  });

  test('FAQ accordion keyboard toggle (Enter & Space) and prefers-reduced-motion compliance', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    // Confirm reduced-motion sets scroll-behavior: auto
    const scrollBehavior = await page.evaluate(
      () => window.getComputedStyle(document.documentElement).scrollBehavior
    );
    expect(scrollBehavior).toBe('auto');
    await expect(page.locator('.reveal-wait')).toHaveCount(0);

    const lokasiSection = page.locator('#lokasi');
    await lokasiSection.scrollIntoViewIfNeeded();
    await expect(lokasiSection.locator('#faq astro-island')).not.toHaveAttribute('ssr', '');

    const secondFaqButton = lokasiSection.getByRole('button', {
      name: /Bagaimana cara menyajikan Gethuk Frozen/i,
    });
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'false');

    await secondFaqButton.focus();
    await page.keyboard.press('Enter');
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Space');
    await expect(secondFaqButton).toHaveAttribute('aria-expanded', 'false');
  });

  test('all 22 WebP images load cleanly (complete && naturalWidth > 0) with zero 4xx/5xx responses and proper loading priorities', async ({
    page,
  }) => {
    const failedResponses: Array<{ url: string; status: number }> = [];
    page.on('response', (res) => {
      if (res.status() >= 400) {
        failedResponses.push({ url: res.url(), status: res.status() });
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Scroll through the entire page so every loading="lazy" image loads
    const totalHeight = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= totalHeight; y += 600) {
      await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
      await page.waitForTimeout(80);
    }
    await page.evaluate(() => window.scrollTo(0, 0));

    // Verify all 22 photographic slots are rendered exactly once each
    const imgAudit = await page.locator('img').evaluateAll((elements) =>
      elements.map((el) => {
        const img = el as HTMLImageElement;
        return {
          src: img.getAttribute('src') ?? '',
          loading: img.getAttribute('loading') ?? '',
          fetchPriority: img.getAttribute('fetchpriority') ?? '',
          decoding: img.getAttribute('decoding') ?? '',
          complete: img.complete,
          naturalWidth: img.naturalWidth,
        };
      })
    );

    expect(imgAudit).toHaveLength(22);
    const uniqueWebpSrcs = new Set(imgAudit.map((i) => i.src));
    expect(uniqueWebpSrcs.size).toBe(22);

    for (const img of imgAudit) {
      expect(img.src.startsWith('/images/')).toBe(true);
      expect(img.src.endsWith('.webp')).toBe(true);
      expect(img.complete).toBe(true);
      expect(img.naturalWidth).toBeGreaterThan(0);
      expect(img.decoding).toBe('async');

      if (img.src === '/images/hero-main.webp') {
        expect(img.loading).toBe('eager');
        expect(img.fetchPriority).toBe('high');
      } else {
        expect(img.loading).toBe('lazy');
        expect(img.fetchPriority).toBe('');
      }
    }

    // Confirm location-map remains a local SVG (zero external iframe)
    await expect(page.locator('iframe')).toHaveCount(0);
    await expect(
      page.locator('[role="img"][aria-label*="peta lokasi gerai Gethuk Take"]')
    ).toHaveCount(1);

    // Confirm zero raw placeholder brackets on the live site
    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toContain('[Placeholder');
    expect(bodyText).not.toContain('(Verifikasi Dus)');

    expect(failedResponses).toEqual([]);
  });

  for (const viewport of [
    { name: 'mobile-375', width: 375, height: 812 },
    { name: 'desktop-1024', width: 1024, height: 900 },
    { name: 'desktop-1280', width: 1280, height: 900 },
    { name: 'desktop-1440', width: 1440, height: 900 },
  ]) {
    test(`official social card CTAs stay strictly inside parent card bounds at ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');

      const ulasanSection = page.locator('#ulasan');
      await ulasanSection.scrollIntoViewIfNeeded();

      for (const ctaName of ['Kunjungi Instagram Resmi', 'Tonton di YouTube Resmi']) {
        const cta = ulasanSection.getByRole('link', { name: ctaName });
        await cta.scrollIntoViewIfNeeded();
        await expect(cta).toBeVisible();

        const bounds = await cta.evaluate((el) => {
          const card = el.closest('article');
          if (!card) return null;
          const buttonRect = el.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          return {
            buttonLeft: buttonRect.left,
            buttonRight: buttonRect.right,
            buttonBottom: buttonRect.bottom,
            cardLeft: cardRect.left,
            cardRight: cardRect.right,
            cardBottom: cardRect.bottom,
          };
        });

        expect(bounds).not.toBeNull();
        expect(bounds!.buttonLeft).toBeGreaterThanOrEqual(bounds!.cardLeft - 0.5);
        expect(bounds!.buttonRight).toBeLessThanOrEqual(bounds!.cardRight + 0.5);
        expect(bounds!.buttonBottom).toBeLessThanOrEqual(bounds!.cardBottom + 0.5);
      }
    });
  }

  for (const bundle of [
    { name: /Paket Klasik/, ids: ['gethuk-original', 'gethuk-gula-merah', 'gethuk-jahe'], total: 'Rp 64.000' },
    { name: /Paket Lumer Favorit/, ids: ['gethuk-keju-melt', 'gethuk-cokelat-lumer', 'gethuk-durian'], total: 'Rp 82.000' },
    { name: /Paket Gorengan Hangat/, ids: ['camilan-cothot', 'camilan-timus-ubi', 'camilan-pisang-crispy'], total: 'Rp 56.000' },
  ]) {
    test(`curated bundle ${bundle.name.source} adds its exact products in one click`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto('/');
      const catalog = page.locator('#produk');
      await catalog.scrollIntoViewIfNeeded();
      await expect(catalog.locator('astro-island')).not.toHaveAttribute('ssr', '');

      const button = catalog.getByRole('button', { name: bundle.name });
      await expect(button).toContainText(bundle.total);
      await button.click();
      await expect(button).toContainText('Ditambahkan ke keranjang ✓');

      const stored = await page.evaluate(() => window.sessionStorage.getItem('gt_cart_v1') ?? '[]');
      expect(JSON.parse(stored)).toEqual(bundle.ids.map((productId) => ({ productId, quantity: 1 })));

      // Sticky mobile bar carries the count and subtotal
      const bar = page.getByRole('button', { name: /item.*Lihat Keranjang/ });
      await expect(bar).toContainText('3 item');
      await expect(bar).toContainText(bundle.total);
    });
  }

  test('quantity stepper morphs in place and never drops keyboard focus', async ({ page }) => {
    await page.goto('/');
    const catalog = page.locator('#produk');
    await catalog.scrollIntoViewIfNeeded();
    await expect(catalog.locator('astro-island')).not.toHaveAttribute('ssr', '');
    const card = catalog.locator('article').first();

    await card.getByRole('button', { name: 'Tambah Gethuk Take Original ke keranjang' }).focus();
    await page.keyboard.press('Enter');
    const increase = card.getByRole('button', { name: 'Tambah jumlah Gethuk Take Original' });
    await expect(increase).toBeFocused();

    await card.getByRole('button', { name: 'Kurangi jumlah Gethuk Take Original' }).focus();
    await page.keyboard.press('Enter');
    await expect(
      card.getByRole('button', { name: 'Tambah Gethuk Take Original ke keranjang' })
    ).toBeFocused();
  });

  test('craft chapters switch on click, keyboard focus and the mobile selector', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const craft = page.locator('#proses');
    await craft.scrollIntoViewIfNeeded();
    await expect(craft.locator('astro-island')).not.toHaveAttribute('ssr', '');

    const activeSrc = () => craft.locator('.stage-frame[data-active="true"] img').getAttribute('src');
    await craft.getByRole('button', { name: /Kukus Kayu Bakar/ }).click();
    expect(await activeSrc()).toBe('/images/craft-steaming.webp');
    await page.keyboard.press('Tab');
    expect(await activeSrc()).toBe('/images/craft-pounding.webp');

    await page.setViewportSize({ width: 375, height: 812 });
    await craft.getByRole('button', { name: /^Tahap 01/ }).click();
    expect(await activeSrc()).toBe('/images/craft-harvest.webp');
    await expect(craft.getByText(/Singkong segar dengan tingkat kematangan/).last()).toBeVisible();
  });

  test('packaging spec tabs follow click and arrow keys', async ({ page }) => {
    await page.goto('/');
    const specs = page.locator('#legalitas');
    await specs.scrollIntoViewIfNeeded();
    await expect(specs.locator('astro-island')).not.toHaveAttribute('ssr', '');

    await specs.getByRole('tab', { name: 'Kemasan & Legalitas' }).click();
    await expect(specs.getByRole('tabpanel')).toContainText('Terdaftar BPOM RI MD & P-IRT');
    await page.keyboard.press('ArrowRight');
    await expect(specs.getByRole('tab', { name: /Panduan Perjalanan/ })).toBeFocused();
    await expect(specs.getByRole('tabpanel')).toContainText('Hangat siap santap');
  });

  for (const { at, label } of [
    { at: '2026-12-26T03:00:00Z', label: 'Buka Sekarang · Tutup 19.00 WIB' },
    { at: '2026-12-26T13:00:00Z', label: 'Tutup · Buka Besok 07.00 WIB' },
    { at: '2026-12-25T22:00:00Z', label: 'Tutup · Buka Hari Ini 07.00 WIB' },
  ]) {
    test(`store status at ${at} reads "${label}"`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(at));
      await page.goto('/');
      await page.getByTestId('store-status').scrollIntoViewIfNeeded();
      await expect(page.getByTestId('store-status')).toHaveText(label);
    });
  }

  test('runs under the production CSP with zero violations and no hydration errors', async ({ page }) => {
    const csp = /Content-Security-Policy: (.+)/.exec(fs.readFileSync('dist/_headers', 'utf8'))?.[1];
    expect(csp).toBeTruthy();
    const errors: string[] = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    page.on('pageerror', (err) => errors.push(err.message));

    // astro preview does not send _headers. The upgrade directive is dropped because the preview is plain http.
    await page.route('http://127.0.0.1:4322/', async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        headers: {
          ...response.headers(),
          'content-security-policy': csp!.replace('; upgrade-insecure-requests', ''),
        },
      });
    });

    // A visit well after the build date must still hydrate cleanly
    await page.clock.setFixedTime(new Date('2027-03-10T03:00:00Z'));
    const response = await page.goto('/');
    expect(response?.headers()['content-security-policy']).toContain("default-src 'none'");

    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= height; y += 500) {
      await page.evaluate((top) => window.scrollTo(0, top), y);
      await page.waitForTimeout(60);
    }
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await expect(page.locator('.site-header')).toHaveAttribute('data-scrolled', 'true');
    await expect(page.locator('.reveal-wait:not(.is-visible)')).toHaveCount(0);
    await expect(page.locator('#edu-visit-date')).toHaveValue('2027-03-11');

    await page.getByRole('button', { name: /Paket Klasik/ }).click();
    await page.getByRole('button', { name: /Buka Keranjang Oleh-Oleh/ }).click();
    await expect(page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' })).toBeVisible();
    await page.keyboard.press('Escape');

    // Every interactive feature, still under the same policy
    await page.getByRole('button', { name: /Rakit Kotak Sendiri/ }).click();
    for (const name of ['Gethuk Take Original', 'Gethuk Take Jahe', 'Gethuk Take Nangka', 'Gethuk Take Durian']) {
      await pickForBox(page, name).click();
    }
    await page.getByRole('button', { name: 'Masukkan Kotak ke Keranjang' }).click();
    await page.getByRole('tab', { name: /Panduan Perjalanan/ }).click();
    await page.getByRole('button', { name: /Kirim Luar Kota/ }).click();
    await page.getByRole('button', { name: /02\. Praktik/ }).click();
    await page.getByRole('button', { name: '60 peserta' }).click();
    await page.getByRole('button', { name: /Akses Bus/ }).click();
    await expect(page.locator('.map-pin[data-selected="true"]')).toHaveAttribute('data-pin', 'bus');
    await page.getByRole('link', { name: 'Pesan Oleh-Oleh Sekarang' }).click();
    const order = page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' });
    await order.getByLabel('Nomor WhatsApp').fill('123');
    await order.getByRole('button', { name: /Kirim Pesanan ke WhatsApp/ }).click();
    await expect(order.getByRole('alert')).toBeVisible();
    await expect(page.locator('[style]')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('box builder fills, removes, refills and adds exactly the picked variants', async ({ page }) => {
    await page.goto('/');
    await openIsland(page, '[data-testid="box-builder"]');
    const builder = page.getByTestId('box-builder');
    const toggle = builder.getByRole('button', { name: /Rakit Kotak Sendiri/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const cta = builder.getByRole('button', { name: 'Masukkan Kotak ke Keranjang' });
    const tray = builder.getByRole('group', { name: 'Isi kotak' });
    await expect(cta).toBeDisabled();
    await expect(tray.locator('li[data-filled="false"]')).toHaveCount(4);

    for (const name of ['Gethuk Take Original', 'Gethuk Take Jahe', 'Gethuk Take Nangka', 'Gethuk Take Durian']) {
      await pickForBox(page, name).click();
    }
    await expect(builder).toContainText('4 / 4 varian terisi');
    await expect(builder).toContainText('Rp 94.000');
    await expect(tray.locator('img')).toHaveCount(4);
    await expect(pickForBox(page, 'Gethuk Take Keju')).toBeDisabled();

    await tray.getByRole('button', { name: 'Keluarkan Gethuk Take Jahe dari kotak' }).click();
    await expect(tray).toBeFocused();
    await expect(cta).toBeDisabled();
    await pickForBox(page, 'Gethuk Take Keju').click();
    await expect(builder).toContainText('Rp 97.000');
    await cta.click();

    await expect(builder).toContainText('Kotak masuk ke keranjang ✓');
    await expect(tray).toBeFocused();
    await expect(tray.locator('li[data-filled="false"]')).toHaveCount(4);
    const stored = await page.evaluate(() => window.sessionStorage.getItem('gt_cart_v1') ?? '[]');
    expect(JSON.parse(stored)).toEqual(
      ['gethuk-original', 'gethuk-nangka', 'gethuk-durian', 'gethuk-keju'].map((productId) => ({
        productId,
        quantity: 1,
      }))
    );
  });

  test('box of six never drops picks when shrinking to four', async ({ page }) => {
    await page.goto('/');
    await openIsland(page, '[data-testid="box-builder"]');
    const builder = page.getByTestId('box-builder');
    await builder.getByRole('button', { name: /Rakit Kotak Sendiri/ }).click();
    await builder.getByRole('button', { name: 'Kotak 6' }).click();
    const names = ['Original', 'Jahe', 'Nangka', 'Durian', 'Keju', 'Gula Merah'].map((n) => `Gethuk Take ${n}`);
    for (const name of names) await pickForBox(page, name).click();

    await expect(builder).toContainText('6 / 6 varian terisi');
    await expect(builder.getByRole('button', { name: 'Kotak 4' })).toBeDisabled();
    await expect(builder).toContainText('Lepas 2 varian untuk kembali ke Kotak 4.');
    await pickForBox(page, 'Gethuk Take Keju').click();
    await pickForBox(page, 'Gethuk Take Gula Merah').click();
    await builder.getByRole('button', { name: 'Kotak 4' }).click();
    await expect(builder).toContainText('4 / 4 varian terisi');
  });

  for (const width of [375, 768, 1280, 1440]) {
    test(`open box builder and journey panel stay inside the page at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await openIsland(page, '[data-testid="box-builder"]');
      await page.getByRole('button', { name: /Rakit Kotak Sendiri/ }).click();
      await page.getByRole('button', { name: 'Kotak 6' }).click();
      await pickForBox(page, 'Gethuk Take Cokelat Kacang').click();
      await openIsland(page, '[role="tab"]');
      await page.getByRole('tab', { name: /Panduan Perjalanan/ }).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('journey simulator switches four modes without moving the page', async ({ page }) => {
    await page.goto('/');
    const specs = page.locator('#legalitas');
    await openIsland(page, '#legalitas [role="tab"]');
    await specs.getByRole('tab', { name: /Panduan Perjalanan/ }).click();
    const panel = specs.getByRole('tabpanel');
    const height = await specs.evaluate((el) => el.getBoundingClientRect().height);

    for (const { name, mode, text } of [
      { name: /Bawa Pulang/, mode: 'pulang', text: '1–2 hari di suhu ruang sejuk' },
      { name: /Kirim Luar Kota/, mode: 'ekspedisi', text: 'Hingga 30 hari di freezer' },
      { name: /Oleh-Oleh Jauh/, mode: 'jauh', text: 'Cek aturan bawaan makanan' },
      { name: /Langsung Dinikmati/, mode: 'langsung', text: 'Hangat siap santap, semua varian' },
    ]) {
      await panel.getByRole('button', { name }).click();
      await expect(panel.getByRole('button', { name })).toHaveAttribute('aria-pressed', 'true');
      await expect(panel.locator(`[data-mode="${mode}"]`)).toBeVisible();
      await expect(panel.locator('dl:visible')).toHaveCount(1);
      await expect(panel.locator('dl:visible')).toContainText(text);
      expect(await specs.evaluate((el) => el.getBoundingClientRect().height)).toBe(height);
    }
  });

  test('edu gallery reveals each stage, and chips drive the note and the estimate', async ({ page }) => {
    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto('/');
    const edu = page.locator('#wisata-edukasi');
    await openIsland(page, '[data-testid="edu-stage"]');
    const stage = page.getByTestId('edu-stage').locator('dl:visible');
    await expect(stage).toContainText('±45 menit');
    await edu.getByRole('button', { name: /02\. Praktik/ }).click();
    await expect(stage).toHaveCount(1);
    await expect(stage).toContainText('±60 menit');
    await edu.getByRole('button', { name: /03\. Jelajah/ }).focus();
    await page.keyboard.press('Enter');
    await expect(edu.getByRole('button', { name: /03\. Jelajah/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(stage).toHaveCount(1);
    await expect(stage).toContainText('±30 menit');

    await openIsland(page, '#wisata-edukasi form');
    const count = edu.getByLabel(/Peserta \(10–300\)/);
    const estimate = page.getByTestId('edu-estimate');
    await edu.getByRole('button', { name: '60 peserta' }).click();
    await expect(count).toHaveValue('60');
    await expect(page.getByTestId('edu-preview')).toContainText('60 orang');
    await expect(estimate).toHaveText('Estimasi sesi: ±2–3 jam · 2–3 pemandu lapangan');
    await edu.getByRole('button', { name: '100+ peserta' }).click();
    await expect(count).toHaveValue('100');
    await count.fill('5');
    await expect(estimate).toContainText('Isi 10–300 peserta');

    await count.fill('40');
    await edu.getByLabel(/Nama Penanggung Jawab/).fill('Ibu Siti Aminah');
    await edu.getByLabel(/Nama Sekolah/).fill('SD Negeri 01 Karanganyar');
    await edu.getByRole('button', { name: /Kirim Reservasi via WhatsApp/ }).click();
    const href = await edu.getByRole('link', { name: /Buka WhatsApp Sekarang/ }).getAttribute('href');
    expect(decodeURIComponent(href!)).toContain('40 orang');
    expect(decodeURIComponent(href!)).not.toContain('Estimasi');
  });

  test('route map responds to buttons, the keyboard and pin clicks', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await openIsland(page, '[data-testid="map-info"]');
    const active = page.locator('.map-pin[data-selected="true"]');
    const info = page.getByTestId('map-info').locator('p:visible');
    await expect(active).toHaveAttribute('data-pin', 'gerai');

    await page.getByRole('button', { name: /Akses Mobil/ }).click();
    await expect(active).toHaveAttribute('data-pin', 'mobil');
    await expect(info).toHaveCount(1);
    await expect(info).toContainText('titik parkir');
    await page.getByRole('button', { name: /Akses Bus/ }).focus();
    await page.keyboard.press('Enter');
    await expect(active).toHaveAttribute('data-pin', 'bus');
    await expect(page.locator('.map-road[data-selected="true"]')).toHaveCount(2);

    const hit = page.locator('[data-pin="gerai"] circle').first();
    const box = await hit.boundingBox();
    expect(Math.min(box!.width, box!.height)).toBeGreaterThanOrEqual(44);
    await page.locator('[data-pin="gerai"]').click();
    await expect(active).toHaveAttribute('data-pin', 'gerai');
    await expect(page.getByRole('button', { name: /Gerai Utama Ngunut/ })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('iframe')).toHaveCount(0);
  });

  test('scroll-spy marks only the section being read', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    const active = page.locator('.nav-link[data-active="true"]');
    await expect(active).toHaveCount(0);
    for (const id of ['produk', 'proses', 'wisata-edukasi', 'lokasi']) {
      await page.evaluate((target) => document.getElementById(target)?.scrollIntoView({ behavior: 'instant' }), id);
      await expect(active).toHaveCount(1);
      await expect(active).toHaveAttribute('href', `#${id}`);
      await expect(active).toHaveAttribute('aria-current', 'location');
    }
  });

  test('cart toast and badge bump confirm an add, then get out of the way', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => {
      document.addEventListener('animationstart', (event) => {
        if (event.animationName === 'bump') document.documentElement.dataset.bumped = 'true';
      });
    });
    await page.goto('/');
    await openIsland(page, '[data-testid="box-builder"]');
    await page.getByRole('button', { name: 'Tambah Gethuk Take Original ke keranjang' }).click();

    const toast = page.getByTestId('cart-toast');
    const action = toast.getByRole('button', { name: 'Lihat Keranjang' });
    await expect(toast).toContainText('Gethuk Take Original');
    await expect(page.locator('html')).toHaveAttribute('data-bumped', 'true');
    const bar = page.getByRole('button', { name: /item.*Lihat Keranjang/ });
    const toastBox = await action.boundingBox();
    const barBox = await bar.boundingBox();
    expect(toastBox!.y + toastBox!.height).toBeLessThanOrEqual(barBox!.y);

    // Outlives the store's own 2.6s message, then leaves by itself
    await page.mouse.move(0, 0);
    await page.waitForTimeout(2800);
    await expect(action).toBeVisible();
    await expect(action).toHaveCount(0, { timeout: 2500 });

    await page.getByRole('button', { name: /Paket Klasik/ }).click();
    await expect(toast).toContainText('Paket Klasik ditambahkan ke keranjang.');
    await action.click();
    await expect(page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' })).toBeVisible();

    // Restoring the saved cart stays quiet
    await page.reload();
    await expect(page.getByRole('button', { name: /item.*Lihat Keranjang/ })).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator('html')).not.toHaveAttribute('data-bumped', 'true');
    await expect(action).toHaveCount(0);
  });

  test('375px catalogue folds to six, and every one of the 22 photos still loads once expanded', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    await openIsland(page, '[data-testid="box-builder"]');
    const cards = page.locator('#produk article:visible');
    await expect(cards).toHaveCount(6);
    await page.getByRole('button', { name: 'Lihat Semua 13 Varian (+7 lainnya)' }).click();
    await expect(cards).toHaveCount(13);
    await expect(page.getByTestId('pack-content')).toHaveCount(13);
    for (const text of await page.getByTestId('pack-content').allInnerTexts()) expect(text).toMatch(/dus|pak/);

    // The mobile craft stage and gallery only fetch photos once they are scrolled to.
    for (const img of await page.locator('img').all()) {
      await img.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center', inline: 'center' }));
      await expect
        .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
        .toBe(true);
    }
    await expect(page.locator('img')).toHaveCount(22);

    const fold = page.getByRole('button', { name: 'Tampilkan Lebih Ringkas' });
    await fold.click();
    await expect(cards).toHaveCount(6);
    await expect(page.getByRole('button', { name: /Lihat Semua 13 Varian/ })).toBeInViewport();
  });

  test('375px rows stay compact: bundles, map buttons and the folded WhatsApp preview', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');
    const tops = (selector: string) =>
      page.locator(selector).evaluateAll((els) => new Set(els.map((el) => Math.round(el.getBoundingClientRect().top))).size);
    expect(await tops('ul[aria-label="Paket kurasi"] > li')).toBe(1);
    expect(await tops('[aria-label="Pilih titik akses"] > button')).toBe(1);
    const bundles = page.getByRole('list', { name: 'Paket kurasi' });
    expect(await bundles.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);

    await openIsland(page, '#wisata-edukasi form');
    const preview = page.getByTestId('edu-preview');
    await expect(preview).toBeHidden();
    await expect(page.getByTestId('edu-estimate')).toBeVisible();
    const toggle = page.getByRole('button', { name: 'Lihat Pratinjau Pesan WhatsApp' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await toggle.click();
    await expect(preview).toBeVisible();
    await page.getByRole('button', { name: 'Tutup Pratinjau Pesan WhatsApp' }).click();
    await expect(preview).toBeHidden();

    const count = await page.locator('#edu-participants').boundingBox();
    const date = await page.locator('#edu-visit-date').boundingBox();
    expect(Math.abs(count!.y - date!.y)).toBeLessThan(2);
    for (const chip of await page.getByRole('group', { name: 'Pilih cepat jumlah peserta' }).getByRole('button').all()) {
      expect((await chip.boundingBox())!.width).toBeGreaterThanOrEqual(44);
    }

    // The page was 12.422px before compaction; this keeps it from growing back.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(height).toBeLessThan(MAX_MOBILE_HEIGHT);
  });

  test('375px checkout keeps its header and button on screen and sends the three fields', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.addInitScript(() => {
      window.open = () => null;
    });
    await page.goto('/');
    await openIsland(page, '[data-testid="box-builder"]');
    await page.getByRole('button', { name: /Paket Klasik/ }).click();
    await page.getByRole('button', { name: /item.*Lihat Keranjang/ }).click();
    const drawer = page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' });
    const submit = drawer.getByRole('button', { name: /Kirim Pesanan ke WhatsApp/ });
    const link = drawer.getByRole('link', { name: /Buka Pesanan di WhatsApp Sekarang/ });

    // Pickup needs none of the fields
    await submit.click();
    expect(decodeURIComponent((await link.getAttribute('href'))!)).not.toContain('Data Pemesan');

    await drawer.getByLabel('Nama Pemesan').fill('Budi Santoso');
    await drawer.getByLabel('Nomor WhatsApp').fill('081234567890');
    await drawer.getByLabel(/Alamat Lengkap/).fill('Jl. Lawu 1, Karanganyar');
    await expect(drawer.getByRole('heading', { name: 'Keranjang Oleh-Oleh' })).toBeInViewport({ ratio: 1 });
    await expect(submit).toBeInViewport({ ratio: 1 });
    await submit.click();
    expect(decodeURIComponent((await link.getAttribute('href'))!)).toContain(
      'Data Pemesan:\n- Nama: Budi Santoso\n- No. WA: 081234567890\n- Alamat: Jl. Lawu 1, Karanganyar'
    );
    const stored = await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
    for (const secret of ['Budi', '081234567890', 'Karanganyar']) expect(stored).not.toContain(secret);
  });

  test('closing CTA leads to the catalogue, or to the cart once it has items', async ({ page }) => {
    await page.goto('/');
    await openIsland(page, '#pesan a[href="#produk"]');
    const cta = page.getByRole('link', { name: 'Pesan Oleh-Oleh Sekarang' });
    await cta.click();
    await expect(page).toHaveURL(/#produk$/);
    await expect(page.getByRole('heading', { name: '13 varian untuk dibawa pulang' })).toBeInViewport();
    await expect(page.getByRole('dialog')).toHaveCount(0);

    await page.getByRole('button', { name: /Paket Klasik/ }).click();
    await cta.click();
    await expect(page.getByRole('dialog', { name: 'Keranjang Oleh-Oleh' })).toBeVisible();
    await expect(page.locator('#pesan a[href="#wisata-edukasi"]')).toHaveCount(1);
    await expect(page.locator('#ulasan dl dt')).toHaveCount(4);
  });

  test('hero headline never runs past three lines', async ({ page }) => {
    await page.goto('/');
    for (const width of [360, 375, 430, 768, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const lines = await page.locator('h1').evaluate(
        (el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight))
      );
      expect(lines, `${width}px`).toBeLessThanOrEqual(3);
    }
  });
});
