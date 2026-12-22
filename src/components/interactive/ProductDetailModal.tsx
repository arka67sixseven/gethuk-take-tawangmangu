import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { Clock, Flame, Minus, Plus, ShoppingBag, Snowflake, Utensils, X } from 'lucide-react';
import { getProductById } from '@/data/products';
import {
  $activeModalProductId,
  addToCart,
  closeProductModal,
  openCartDrawer,
} from '@/lib/cartStore';
import { formatIdr } from '@/lib/format';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';

export function ProductDetailModal() {
  const activeProductId = useStore($activeModalProductId);
  const [qty, setQty] = useState(1);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const modalPanelRef = useRef<HTMLDivElement | null>(null);

  const product = activeProductId ? getProductById(activeProductId) : undefined;

  useEffect(() => {
    if (!product) return;

    setQty(1);
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.classList.add('overflow-hidden');

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeProductModal();
        return;
      }
      if (event.key !== 'Tab' || !modalPanelRef.current) return;

      const focusable = modalPanelRef.current.querySelectorAll<HTMLElement>(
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
  }, [product]);

  if (!product) return null;

  const handleAddAndStay = () => {
    addToCart(product.id, qty);
    closeProductModal();
  };

  const handleAddAndOpenCart = () => {
    addToCart(product.id, qty);
    openCartDrawer();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-modal-title"
      className="animate-backdrop fixed inset-0 z-50 flex items-center justify-center bg-espresso/65 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeProductModal();
      }}
    >
      <div
        ref={modalPanelRef}
        className="animate-modal relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-hairline bg-paper shadow-artisan-drawer"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-hairline bg-cream px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-amber-cta uppercase">
              {product.primaryCategoryLabel}
            </p>
            <h2
              id="product-detail-modal-title"
              className="mt-0.5 font-display text-2xl font-semibold text-espresso"
            >
              {product.name}
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeProductModal}
            aria-label="Tutup jendela detail produk"
            className="btn-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-control/60 bg-paper text-espresso hover:bg-sand"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="overflow-y-auto px-5 py-5 sm:px-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-5">
            <div className="sm:col-span-2">
              <ArtisanMediaReact
                slotId={product.mediaId}
                compactBadge={true}
                className="rounded-xl"
              />
              <div className="mt-3 rounded-xl border border-hairline bg-cream p-3.5">
                <p className="text-xs text-bark">Estimasi Harga</p>
                <p className="mt-0.5 font-mono text-xl font-semibold text-espresso tabular-nums">
                  {formatIdr(product.price)}
                </p>
                <p className="text-xs text-bark">{product.unitLabel}</p>
              </div>
            </div>

            <div className="space-y-4 sm:col-span-3">
              <div>
                <h3 className="font-sans text-xs font-bold tracking-wider text-bark uppercase">
                  Tentang Varian Ini
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-espresso">
                  {product.description}
                </p>
              </div>

              <div className="rounded-xl border border-hairline bg-sand/55 p-3.5">
                <h3 className="font-sans text-xs font-bold tracking-wider text-espresso uppercase">
                  Bahan Utama
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-bark">{product.ingredients}</p>
              </div>
            </div>
          </div>

          {/* Shelf life grid */}
          <div className="mt-6">
            <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-espresso uppercase">
              <Clock className="h-4 w-4 text-lawu" strokeWidth={1.75} aria-hidden="true" />
              <span>Daya Tahan &amp; Penyimpanan</span>
            </h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="rounded-xl border border-hairline bg-cream p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-cta">
                  <Flame className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Suhu Ruang</span>
                </p>
                <p className="mt-1 text-xs leading-snug text-espresso">{product.shelfLife.roomTemp}</p>
              </div>
              <div className="rounded-xl border border-hairline bg-cream p-3">
                <p className="text-xs font-semibold text-espresso">Kulkas (Chiller)</p>
                <p className="mt-1 text-xs leading-snug text-bark">{product.shelfLife.chiller}</p>
              </div>
              <div className="rounded-xl border border-hairline bg-cream p-3">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-lawu">
                  <Snowflake className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                  <span>Freezer (Frozen)</span>
                </p>
                <p className="mt-1 text-xs leading-snug text-espresso">{product.shelfLife.freezer}</p>
              </div>
            </div>
          </div>

          {/* Serving Tips */}
          <div className="mt-6">
            <h3 className="flex items-center gap-2 font-sans text-xs font-bold tracking-wider text-espresso uppercase">
              <Utensils className="h-4 w-4 text-amber-cta" strokeWidth={1.75} aria-hidden="true" />
              <span>Cara Saji Terbaik</span>
            </h3>
            <ol className="mt-2.5 space-y-2">
              {product.servingTips.map((tip, index) => (
                <li
                  key={tip}
                  className="flex items-start gap-2.5 rounded-xl border border-hairline/80 bg-cream/70 px-3.5 py-2.5 text-sm leading-relaxed text-espresso"
                >
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-espresso font-mono text-[11px] font-semibold text-cream">
                    {index + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Sticky Modal Footer CTA */}
        <div className="flex flex-col gap-3 border-t border-hairline bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <span className="text-sm font-medium text-bark">Jumlah:</span>
            <div className="inline-flex items-center rounded-[10px] border border-control/60 bg-paper p-1">
              <button
                type="button"
                disabled={qty <= 1}
                onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                aria-label="Kurangi jumlah pesanan"
                className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg text-espresso hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Minus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
              <span className="w-9 text-center font-mono text-sm font-semibold text-espresso tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                disabled={qty >= 99}
                onClick={() => setQty((prev) => Math.min(99, prev + 1))}
                aria-label="Tambah jumlah pesanan"
                className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-lg text-espresso hover:bg-sand disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleAddAndStay}
              className="btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-espresso bg-paper px-4 py-2.5 text-sm font-semibold text-espresso hover:bg-sand"
            >
              <Plus className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              <span>Tambah ({formatIdr(product.price * qty)})</span>
            </button>
            <button
              type="button"
              onClick={handleAddAndOpenCart}
              className="btn-press inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] bg-amber-cta px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-hover"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Pesan Sekarang</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
