import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import {
  Check,
  Copy,
  ExternalLink as ExternalIcon,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import {
  $cartItems,
  $cartSubtotal,
  $cartToastMessage,
  $cartTotalCount,
  $isCartOpen,
  clearCart,
  closeCartDrawer,
  hydrateCartFromSession,
  openCartDrawer,
  removeFromCart,
  setCartItemQuantity,
} from '@/lib/cartStore';
import { formatIdr } from '@/lib/format';
import type { FulfillmentMode } from '@/lib/validation';
import { buildOrderWhatsAppResult } from '@/lib/whatsapp';
import { ExternalLink } from '@/components/ui/ExternalLink';

export function CartDrawer() {
  const isOpen = useStore($isCartOpen);
  const items = useStore($cartItems);
  const totalCount = useStore($cartTotalCount);
  const subtotal = useStore($cartSubtotal);
  const toastMessage = useStore($cartToastMessage);

  // Strictly ephemeral form state (zero PII ever written to localStorage/sessionStorage)
  const [fulfillmentMode, setFulfillmentMode] = useState<FulfillmentMode>('pickup');
  const [customerName, setCustomerName] = useState('');
  const [deliveryArea, setDeliveryArea] = useState('');
  const [notes, setNotes] = useState('');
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

  useEffect(() => {
    setPreparedOrder(null);
  }, [items, fulfillmentMode, customerName, deliveryArea, notes]);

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
    deliveryArea,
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

  return (
    <>
      {/* Live Toast Feedback */}
      {toastMessage && !isOpen && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed right-4 bottom-20 z-40 flex max-w-sm items-center gap-3 rounded-xl border border-hairline/40 bg-espresso px-4 py-3 text-sm text-cream shadow-artisan-drawer lg:bottom-6"
        >
          <span className="flex-1 leading-snug">{toastMessage}</span>
          <button
            type="button"
            onClick={openCartDrawer}
            className="btn-press shrink-0 rounded-lg bg-turmeric px-2.5 py-1.5 text-xs font-bold text-espresso hover:opacity-90"
          >
            Lihat
          </button>
        </div>
      )}

      {/* Floating Mobile Checkout Pill (when cart has items & drawer closed) */}
      {!isOpen && totalCount > 0 && (
        <div className="fixed inset-x-4 bottom-4 z-30 lg:hidden">
          <button
            type="button"
            onClick={openCartDrawer}
            className="btn-press flex min-h-13 w-full items-center justify-between rounded-2xl border border-linen/25 bg-espresso px-4 py-3 text-left text-cream shadow-artisan-drawer"
          >
            <span className="flex items-center gap-3">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-cta text-white">
                <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs text-linen">
                  Keranjang Oleh-Oleh ({totalCount} item)
                </span>
                <span className="block font-mono text-sm font-semibold text-cream tabular-nums">
                  {formatIdr(subtotal)}
                </span>
              </span>
            </span>
            <span className="rounded-lg bg-turmeric px-3 py-1.5 text-xs font-bold text-espresso">
              Pesan WA
            </span>
          </button>
        </div>
      )}

      {/* Slide-Over Cart Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-drawer-title"
          className="animate-backdrop fixed inset-0 z-50 flex justify-end bg-espresso/65 backdrop-blur-[2px]"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeCartDrawer();
          }}
        >
          <div
            ref={drawerRef}
            className="animate-drawer flex h-full w-full max-w-md flex-col bg-paper shadow-artisan-drawer"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline bg-cream px-5 py-4">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-amber-cta" strokeWidth={1.75} aria-hidden="true" />
                <div>
                  <h2 id="cart-drawer-title" className="font-display text-xl font-semibold text-espresso">
                    Keranjang Oleh-Oleh
                  </h2>
                  <p className="text-xs text-bark">
                    {totalCount > 0
                      ? `${totalCount} kemasan dipilih · Pesan cepat via WhatsApp`
                      : 'Pilih varian favorit Anda dari katalog'}
                  </p>
                </div>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeCartDrawer}
                aria-label="Tutup Keranjang Oleh-Oleh"
                className="btn-press inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-control/60 bg-paper text-espresso hover:bg-sand"
              >
                <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-sand text-amber-cta">
                  <ShoppingBag className="h-7 w-7" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-espresso">
                  Keranjang Masih Kosong
                </h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-bark">
                  Tambahkan Gethuk Klasik, Crispy, Frozen, atau camilan khas Tawangmangu untuk menyusun pesanan WhatsApp Anda.
                </p>
                <a
                  href="#produk"
                  onClick={closeCartDrawer}
                  className="btn-press mt-6 inline-flex min-h-11 items-center justify-center rounded-[10px] bg-amber-cta px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-hover"
                >
                  Lihat Katalog Produk
                </a>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} noValidate className="flex flex-1 flex-col overflow-hidden">
                <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
                  {/* Cart items */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-sans text-xs font-bold tracking-wider text-bark uppercase">
                        Daftar Produk ({items.length} varian)
                      </h3>
                      <button
                        type="button"
                        onClick={clearCart}
                        className="text-xs font-semibold text-crimson hover:underline"
                      >
                        Kosongkan
                      </button>
                    </div>

                    <ul className="space-y-2.5">
                      {items.map(({ product, quantity, lineTotal }) => (
                        <li
                          key={product.id}
                          className="rounded-xl border border-hairline bg-cream/80 p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="font-display text-base font-semibold text-espresso">
                                {product.name}
                              </p>
                              <p className="font-mono text-xs text-bark tabular-nums">
                                {formatIdr(product.price)} / {product.unitLabel}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeFromCart(product.id)}
                              aria-label={`Hapus ${product.name} dari keranjang`}
                              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-bark hover:bg-sand hover:text-crimson"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-[10px] border border-control/50 bg-paper p-0.5">
                              <button
                                type="button"
                                onClick={() => setCartItemQuantity(product.id, quantity - 1)}
                                aria-label={`Kurangi jumlah ${product.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-espresso hover:bg-sand"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                              </button>
                              <span className="w-8 text-center font-mono text-sm font-semibold text-espresso tabular-nums">
                                {quantity}
                              </span>
                              <button
                                type="button"
                                disabled={quantity >= 99}
                                onClick={() => setCartItemQuantity(product.id, quantity + 1)}
                                aria-label={`Tambah jumlah ${product.name}`}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-espresso hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                              </button>
                            </div>

                            <p className="font-mono text-sm font-semibold text-espresso tabular-nums">
                              {formatIdr(lineTotal)}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Fulfillment Toggle */}
                  <fieldset className="space-y-2">
                    <legend className="font-sans text-xs font-bold tracking-wider text-bark uppercase">
                      Metode Pengambilan / Kirim
                    </legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        aria-pressed={fulfillmentMode === 'pickup'}
                        onClick={() => {
                          setFulfillmentMode('pickup');
                          setFieldErrors((prev) => ({ ...prev, deliveryArea: undefined }));
                        }}
                        className={`btn-press flex min-h-12 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold ${
                          fulfillmentMode === 'pickup'
                            ? 'border-lawu bg-lawu/10 text-espresso'
                            : 'border-control/50 bg-paper text-bark hover:bg-sand'
                        }`}
                      >
                        <Store className="h-4 w-4 shrink-0 text-lawu" strokeWidth={1.75} aria-hidden="true" />
                        <span>Ambil di Gerai Tawangmangu</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={fulfillmentMode === 'frozen-delivery'}
                        onClick={() => setFulfillmentMode('frozen-delivery')}
                        className={`btn-press flex min-h-12 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold ${
                          fulfillmentMode === 'frozen-delivery'
                            ? 'border-lawu bg-lawu/10 text-espresso'
                            : 'border-control/50 bg-paper text-bark hover:bg-sand'
                        }`}
                      >
                        <Truck className="h-4 w-4 shrink-0 text-lawu" strokeWidth={1.75} aria-hidden="true" />
                        <span>Kirim Frozen Luar Kota</span>
                      </button>
                    </div>
                  </fieldset>

                  {/* Error Summary */}
                  {formError && (
                    <div
                      ref={errorSummaryRef}
                      tabIndex={-1}
                      role="alert"
                      className="rounded-xl border border-crimson/40 bg-crimson/5 px-3.5 py-2.5 text-xs font-medium text-crimson"
                    >
                      {formError}
                    </div>
                  )}

                  {notesTruncatedNotice && (
                    <div
                      role="status"
                      className="rounded-xl border border-turmeric bg-turmeric/15 px-3.5 py-2.5 text-xs text-espresso"
                    >
                      Daftar pesanan cukup panjang sehingga catatan opsional dipersingkat otomatis pada tautan WhatsApp.
                    </div>
                  )}

                  {/* Ephemeral Buyer Details */}
                  <div className="space-y-3.5">
                    <div>
                      <label htmlFor="cart-customer-name" className="block text-xs font-semibold text-espresso">
                        Nama Pemesan <span className="text-crimson">*</span>
                      </label>
                      <input
                        id="cart-customer-name"
                        name="customerName"
                        type="text"
                        required
                        maxLength={60}
                        autoComplete="name"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Ibu Rina Hartati"
                        aria-invalid={Boolean(fieldErrors.customerName)}
                        aria-describedby={fieldErrors.customerName ? 'cart-name-error' : undefined}
                        className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-paper px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
                          fieldErrors.customerName ? 'border-crimson' : 'border-control'
                        }`}
                      />
                      {fieldErrors.customerName && (
                        <p id="cart-name-error" className="mt-1 text-xs font-medium text-crimson">
                          {fieldErrors.customerName}
                        </p>
                      )}
                    </div>

                    {fulfillmentMode === 'frozen-delivery' && (
                      <div>
                        <label htmlFor="cart-delivery-area" className="block text-xs font-semibold text-espresso">
                          Kota / Kecamatan Tujuan Pengiriman <span className="text-crimson">*</span>
                        </label>
                        <input
                          id="cart-delivery-area"
                          name="deliveryArea"
                          type="text"
                          required
                          maxLength={80}
                          value={deliveryArea}
                          onChange={(e) => setDeliveryArea(e.target.value)}
                          placeholder="Contoh: Sleman, Yogyakarta"
                          aria-invalid={Boolean(fieldErrors.deliveryArea)}
                          aria-describedby={fieldErrors.deliveryArea ? 'cart-area-error' : undefined}
                          className={`mt-1.5 min-h-11 w-full rounded-[10px] border bg-paper px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
                            fieldErrors.deliveryArea ? 'border-crimson' : 'border-control'
                          }`}
                        />
                        {fieldErrors.deliveryArea && (
                          <p id="cart-area-error" className="mt-1 text-xs font-medium text-crimson">
                            {fieldErrors.deliveryArea}
                          </p>
                        )}
                      </div>
                    )}

                    <div>
                      <label htmlFor="cart-notes" className="block text-xs font-semibold text-espresso">
                        Catatan Tambahan <span className="font-normal text-bark">(Opsional)</span>
                      </label>
                      <textarea
                        id="cart-notes"
                        name="notes"
                        rows={2}
                        maxLength={160}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Contoh: Ambil pukul 14.00 WIB / minta pisah kemasan frozen"
                        aria-invalid={Boolean(fieldErrors.notes)}
                        aria-describedby={fieldErrors.notes ? 'cart-notes-error' : 'cart-notes-hint'}
                        className={`mt-1.5 w-full rounded-[10px] border bg-paper px-3.5 py-2 text-sm text-espresso placeholder:text-bark/85 ${
                          fieldErrors.notes ? 'border-crimson' : 'border-control'
                        }`}
                      />
                      {fieldErrors.notes ? (
                        <p id="cart-notes-error" className="mt-1 text-xs font-medium text-crimson">
                          {fieldErrors.notes}
                        </p>
                      ) : (
                        <p id="cart-notes-hint" className="mt-1 text-[11px] text-bark">
                          Data nama &amp; catatan tidak disimpan di perangkat Anda. Maks. 160 karakter.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Sticky Checkout Footer */}
                <div className="border-t border-hairline bg-cream px-5 py-4">
                  <div className="mb-3 flex items-baseline justify-between">
                    <span className="text-sm font-medium text-bark">Estimasi Subtotal</span>
                    <span
                      aria-live="polite"
                      className="font-mono text-xl font-semibold text-espresso tabular-nums"
                    >
                      {formatIdr(subtotal)}
                    </span>
                  </div>

                  {preparedOrder && (
                    <div
                      role="status"
                      aria-live="polite"
                      className="mb-3 rounded-xl border border-lawu/35 bg-lawu/8 px-3.5 py-2.5"
                    >
                      <p className="text-xs font-semibold text-lawu">
                        Tautan WhatsApp siap dikirim:
                      </p>
                      <ExternalLink
                        href={preparedOrder.url}
                        className="mt-1.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-espresso underline decoration-lawu underline-offset-2 hover:text-lawu"
                      >
                        <ExternalIcon className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                        <span>Buka Pesanan di WhatsApp Sekarang</span>
                      </ExternalLink>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn-press flex min-h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-lawu px-4 py-3 text-sm font-semibold text-white hover:bg-lawu-hover"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    <span>Kirim Pesanan ke WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="btn-press mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-control/60 bg-paper px-4 py-2 text-xs font-semibold text-espresso hover:bg-sand"
                  >
                    {copiedState === 'copied' ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-lawu" strokeWidth={2} aria-hidden="true" />
                        <span>Rincian Pesanan Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>
                          {copiedState === 'failed'
                            ? 'Gagal menyalin — gunakan tombol WhatsApp di atas'
                            : 'Salin Rincian Pesanan'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
