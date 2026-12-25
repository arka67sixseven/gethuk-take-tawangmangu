import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { X } from 'lucide-react';
import {
  $cartItems,
  $cartSubtotal,
  $cartTotalCount,
  $isCartOpen,
  clearCart,
  closeCartDrawer,
  hydrateCartFromSession,
  openCartDrawer,
  removeFromCart,
  setCartItemQuantity,
} from '@/lib/cartStore';
import { SITE_CONFIG } from '@/data/siteConfig';
import { formatIdr } from '@/lib/format';
import type { FulfillmentMode } from '@/lib/validation';
import { buildOrderWhatsAppResult } from '@/lib/whatsapp';
import { ExternalLink } from '@/components/ui/ExternalLink';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { CartToast } from './CartToast';
import { useCartBump } from './useCartBump';

const FULFILLMENT_OPTIONS: ReadonlyArray<{ readonly mode: FulfillmentMode; readonly label: string }> = [
  { mode: 'pickup', label: 'Ambil di Gerai Tawangmangu' },
  { mode: 'frozen-delivery', label: 'Kirim Frozen Luar Kota' },
];

export function CartDrawer() {
  const isOpen = useStore($isCartOpen);
  const items = useStore($cartItems);
  const totalCount = useStore($cartTotalCount);
  const subtotal = useStore($cartSubtotal);

  // Strictly ephemeral form state (zero PII ever written to localStorage/sessionStorage)
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<string, string>>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [copiedState, setCopiedState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [notesTruncatedNotice, setNotesTruncatedNotice] = useState(false);
  const [preparedOrder, setPreparedOrder] = useState<{
    readonly url: string;
    readonly message: string;
  } | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    hydrateCartFromSession();
  }, []);
  const bump = useCartBump();

  useEffect(() => {
    setPreparedOrder(null);
  }, [items, fulfillmentMode, customerName, customerPhone, address, notes]);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.classList.add('overflow-hidden');
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCartDrawer();
        return;
      }
      if (event.key !== 'Tab' || !drawerRef.current) return;

      const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.classList.remove('overflow-hidden');
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  const buildCurrentPayload = () => ({
    items: items.map((entry) => ({
      productId: entry.product.id,
      quantity: entry.quantity,
    })),
    fulfillmentMode,
    customerName,
    customerPhone,
    address,
    notes,
  });

  const handleCheckoutSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotesTruncatedNotice(false);

    const result = buildOrderWhatsAppResult(buildCurrentPayload());
    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setFormError(result.formError);
      window.setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 10);
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setPreparedOrder({ url: result.url, message: result.message });
    if (result.notesTruncated) {
      setNotesTruncatedNotice(true);
    }

    window.open(result.url, '_blank', 'noopener,noreferrer');
  };

  const handleCopySummary = async () => {
    const result = buildOrderWhatsAppResult(buildCurrentPayload());
    if (!result.ok) {
      setFieldErrors(result.fieldErrors);
      setFormError(result.formError);
      window.setTimeout(() => {
        errorSummaryRef.current?.focus();
      }, 10);
      return;
    }

    setFieldErrors({});
    setFormError(null);

    try {
      await navigator.clipboard.writeText(result.message);
      setCopiedState('copied');
      window.setTimeout(() => setCopiedState('idle'), 2600);
    } catch {
      setCopiedState('failed');
      window.setTimeout(() => setCopiedState('idle'), 3000);
    }
  };

  const chooseFulfillment = (mode: FulfillmentMode) => {
    setFulfillmentMode(mode);
    if (mode === 'pickup') setFieldErrors((prev) => ({ ...prev, address: undefined }));
  };

  const errorFor = (field: string, id: string) =>
    fieldErrors[field] && (
      <p id={id} className="mt-1.5 text-[13px] font-medium text-crimson">
        {fieldErrors[field]}
      </p>
    );

  // The row about to disappear holds focus; hand it to the close button first.
  const handleRemove = (productId: string) => {
    closeBtnRef.current?.focus();
    removeFromCart(productId);
  };

  return (
    <>
      <CartToast />

      {/* Sticky mobile cart bar */}
      {!isOpen && totalCount > 0 && (
        <div className="animate-bar fixed inset-x-3 bottom-3 z-30 md:hidden">
          <button
            type="button"
            onClick={openCartDrawer}
            className="btn-press dark-surface flex min-h-14 w-full items-center justify-between gap-4 rounded-full bg-lawu px-6 text-left text-sm text-cream"
          >
            <span {...bump} className="origin-left tabular-nums">
              {totalCount} item · <span className="font-semibold">{formatIdr(subtotal)}</span>
            </span>
            <span className="font-semibold text-turmeric">
              Lihat Keranjang <span aria-hidden="true">→</span>
            </span>
          </button>
        </div>
      )}

      {/* Receipt drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="animate-backdrop fixed inset-0 z-50 flex justify-end bg-espresso/60"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeCartDrawer();
          }}
        >
          <div ref={drawerRef} className="animate-drawer flex h-full w-full max-w-md flex-col bg-cream">
            <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4">
              <div>
                <h2 id="cart-drawer-title" className="text-2xl font-semibold tracking-[-0.02em]">
                  Keranjang Oleh-Oleh
                </h2>
                <p className="mt-1 text-[13px] text-bark tabular-nums">
                  {totalCount > 0 ? `${totalCount} kemasan · ${SITE_CONFIG.shortName}, Ngunut` : 'Belum ada pilihan'}
                </p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeCartDrawer}
                aria-label="Tutup Keranjang Oleh-Oleh"
                className="-mr-3 inline-flex h-11 w-11 shrink-0 items-center justify-center hover:text-amber-hover"
              >
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="mx-6 border-t border-dashed border-control pt-8">
                <p className="max-w-[34ch] text-[15px] leading-relaxed text-bark">
                  Pilih varian dari katalog, atau mulai dari satu paket kurasi. Pesanan Anda akan tersusun di sini.
                </p>
                <a href="#produk" onClick={closeCartDrawer} className="btn-primary btn-press mt-6">
                  Lihat Katalog Produk
                </a>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
                <div className="flex-1 overflow-y-auto px-6 pb-6">
                  <ul className="border-t border-dashed border-control">
                    {items.map(({ product, quantity, lineTotal }) => (
                      <li key={product.id} className="border-b border-dashed border-control/60 py-4">
                        <div className="flex items-baseline justify-between gap-4">
                          <p className="text-[15px] font-semibold">{product.name}</p>
                          <p className="shrink-0 text-[15px] font-semibold tabular-nums">{formatIdr(lineTotal)}</p>
                        </div>
                        <p className="mt-0.5 text-[13px] text-bark tabular-nums">
                          {formatIdr(product.price)} / {product.unitLabel}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between">
                          <QtyStepper
                            name={product.name}
                            quantity={quantity}
                            onChange={(next) =>
                              next === 0 ? handleRemove(product.id) : setCartItemQuantity(product.id, next)
                            }
                          />
                          <button
                            type="button"
                            onClick={() => handleRemove(product.id)}
                            aria-label={`Hapus ${product.name} dari keranjang`}
                            className="min-h-11 px-1 text-[13px] text-bark underline underline-offset-4 hover:text-crimson"
                          >
                            Hapus
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => {
                      closeBtnRef.current?.focus();
                      clearCart();
                    }}
                    className="mt-1 min-h-11 text-[13px] text-bark underline underline-offset-4 hover:text-crimson"
                  >
                    Kosongkan keranjang
                  </button>

                  <div className="mt-2 flex items-baseline justify-between bg-sand px-4 py-3">
                    <span className="text-sm">Estimasi subtotal</span>
                    <span aria-live="polite" className="text-2xl font-bold tracking-[-0.02em] tabular-nums">
                      {formatIdr(subtotal)}
                    </span>
                  </div>

                  <fieldset className="mt-5">
                    <legend className="text-sm font-semibold">Diambil atau dikirim?</legend>
                    <div className="mt-2.5 grid grid-cols-2 overflow-hidden rounded-sm border border-control">
                      {FULFILLMENT_OPTIONS.map(({ mode, label }) => (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={fulfillmentMode === mode}
                          onClick={() => chooseFulfillment(mode)}
                          className={`btn-press min-h-12 px-3 py-2 text-[13px] leading-snug font-semibold focus-visible:outline-offset-[-4px] ${
                            fulfillmentMode === mode ? 'dark-surface bg-lawu text-cream' : 'hover:bg-sand'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  {formError && (
                    <div
                      ref={errorSummaryRef}
                      tabIndex={-1}
                      role="alert"
                      className="mt-5 border-l-2 border-crimson pl-3 text-sm font-medium text-crimson"
                    >
                      {formError}
                    </div>
                  )}

                  {notesTruncatedNotice && (
                    <p role="status" className="mt-5 border-l-2 border-turmeric pl-3 text-[13px]">
                      Daftar pesanan cukup panjang sehingga catatan opsional dipersingkat otomatis pada tautan WhatsApp.
                    </p>
                  )}

                  <div className="mt-5 space-y-4">
                    <div>
                      <label htmlFor="cart-customer-name" className="text-sm font-semibold">
                        Nama Pemesan
                      </label>
                      <input
                        id="cart-customer-name"
                        name="customerName"
                        type="text"
                        maxLength={60}
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        aria-invalid={Boolean(fieldErrors.customerName)}
                        aria-describedby={fieldErrors.customerName ? 'cart-name-error' : undefined}
                        className="field-line"
                      />
                      {errorFor('customerName', 'cart-name-error')}
                    </div>

                    <div>
                      <label htmlFor="cart-customer-phone" className="text-sm font-semibold">
                        Nomor WhatsApp
                      </label>
                      <input
                        id="cart-customer-phone"
                        name="customerPhone"
                        type="tel"
                        maxLength={24}
                        autoComplete="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="Contoh: 0812xxxxxxxx"
                        aria-invalid={Boolean(fieldErrors.customerPhone)}
                        aria-describedby={fieldErrors.customerPhone ? 'cart-phone-error' : undefined}
                        className="field-line tabular-nums"
                      />
                      {errorFor('customerPhone', 'cart-phone-error')}
                    </div>

                    <div>
                      <label htmlFor="cart-address" className="text-sm font-semibold">
                        Alamat Lengkap / Kota
                        {fulfillmentMode === 'frozen-delivery' && <span className="text-crimson"> *</span>}
                      </label>
                      <textarea
                        id="cart-address"
                        name="address"
                        rows={2}
                        required={fulfillmentMode === 'frozen-delivery'}
                        maxLength={160}
                        autoComplete="street-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Jalan, kecamatan, kota pengiriman / ambil di gerai"
                        aria-invalid={Boolean(fieldErrors.address)}
                        aria-describedby={fieldErrors.address ? 'cart-address-error' : 'cart-privacy-hint'}
                        className="field-line"
                      />
                      {errorFor('address', 'cart-address-error')}
                    </div>

                    {isNotesOpen ? (
                      <div>
                        <label htmlFor="cart-notes" className="text-sm font-semibold">
                          Catatan Tambahan <span className="font-normal text-bark">(opsional)</span>
                        </label>
                        <textarea
                          id="cart-notes"
                          name="notes"
                          rows={2}
                          maxLength={160}
                          autoFocus
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="Contoh: Ambil pukul 14.00 WIB"
                          aria-invalid={Boolean(fieldErrors.notes)}
                          aria-describedby={fieldErrors.notes ? 'cart-notes-error' : undefined}
                          className="field-line"
                        />
                        {errorFor('notes', 'cart-notes-error')}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setIsNotesOpen(true)}
                        className="btn-press min-h-11 text-sm font-semibold underline decoration-control underline-offset-4 hover:decoration-current"
                      >
                        + Tambah catatan
                      </button>
                    )}

                    <p id="cart-privacy-hint" className="text-[13px] text-bark">
                      Data ini tidak disimpan di perangkat Anda.
                    </p>
                  </div>
                </div>

                {/* Torn receipt edge above the pinned checkout */}
                <div className="bg-sand">
                  <div className="receipt-edge" aria-hidden="true" />
                  <div className="px-6 pt-3 pb-3">

                    {preparedOrder && (
                      <p role="status" className="mb-1 text-sm">
                        Pesanan siap.{' '}
                        <ExternalLink
                          href={preparedOrder.url}
                          className="inline-flex min-h-11 items-center font-semibold text-amber-hover underline underline-offset-4"
                        >
                          Buka Pesanan di WhatsApp Sekarang
                        </ExternalLink>
                      </p>
                    )}

                    <button type="submit" className="btn-primary btn-press w-full">
                      Kirim Pesanan ke WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="mt-1 min-h-11 w-full text-[13px] font-semibold underline decoration-control underline-offset-4 hover:decoration-current"
                    >
                      {copiedState === 'copied'
                        ? 'Rincian Pesanan Tersalin ✓'
                        : copiedState === 'failed'
                          ? 'Gagal menyalin. Gunakan tombol WhatsApp di atas.'
                          : 'Salin Rincian Pesanan'}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
