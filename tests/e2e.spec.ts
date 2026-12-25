import { expect, test } from '@playwright/test';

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

  test('mobile catalog expand toggle, category filtering, and Detail & Cara Saji modal focus restore', async ({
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

    // Category filter: Gethuk Frozen (scoped to catalog section)
    await catalogSection.getByRole('button', { name: /^Gethuk Frozen/i }).click();
    const frozenCount = await visibleCards.count();
    expect(frozenCount).toBeGreaterThan(0);
    expect(frozenCount).toBeLessThan(13);

    // Open Detail & Cara Saji modal, verify content, close with Escape, confirm focus returns
    const firstDetailButton = visibleCards.first().getByRole('button', { name: /Detail/i });
    await firstDetailButton.click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Cara Saji Terbaik')).toBeVisible();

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
    await firstCard.getByRole('button', { name: /Tambah ke Keranjang/i }).click();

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
    await drawer.getByLabel(/Kota \/ Kecamatan Tujuan/i).fill('Sleman, Yogyakarta');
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
    await eduSection.scrollIntoViewIfNeeded();
    await expect(eduSection.locator('astro-island')).not.toHaveAttribute('ssr', '');

    // Invalid submission: participant count below 10 + URL injection in notes
    await eduSection.getByLabel(/Nama Penanggung Jawab/i).fill('Ibu Siti Aminah');
    await eduSection.getByLabel(/Nama Sekolah \/ Komunitas/i).fill('SD Negeri 01 Karanganyar');
    await eduSection.getByLabel(/Peserta \(10–300\)/i).fill('5');
    await eduSection.getByLabel(/Catatan Khusus/i).fill('Cek https://evil.test/promo');
    await eduSection.getByRole('button', { name: /Kirim Permintaan Jadwal via WhatsApp/i }).click();

    await expect(eduSection.getByRole('alert')).toBeVisible();

    // Valid submission
    await eduSection.getByLabel(/Peserta \(10–300\)/i).fill('45');
    await eduSection.getByLabel(/Catatan Khusus/i).fill('Rombongan 1 bus tiba pukul 09.00 WIB');
    await eduSection.getByRole('button', { name: /Kirim Permintaan Jadwal via WhatsApp/i }).click();

    const waLink = eduSection.getByRole('link', { name: /Buka WhatsApp Sekarang/i });
    await expect(waLink).toBeVisible();
    const href = await waLink.getAttribute('href');
    expect(href).toBeTruthy();
    expect(href!.startsWith('https://wa.me/6285700457224?text=')).toBe(true);

    const decoded = decodeURIComponent(href!.split('?text=')[1] ?? '');
    expect(decoded).toContain('SD Negeri 01 Karanganyar');
    expect(decoded).toContain('45 orang');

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

    const lokasiSection = page.locator('#lokasi');
    await lokasiSection.scrollIntoViewIfNeeded();
    await expect(lokasiSection.locator('astro-island')).not.toHaveAttribute('ssr', '');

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

    // Verify all 22 photographic slots are rendered (note: packaging-box appears in Craft 04 & PackagingLegality = 23 <img> nodes across 22 unique WebP files)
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
});
