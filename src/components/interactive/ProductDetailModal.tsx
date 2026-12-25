import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { X } from 'lucide-react';
import { getProductById } from '@/data/products';
import {
  $activeModalProductId,
  addToCart,
  closeProductModal,
  openCartDrawer,
} from '@/lib/cartStore';
import { formatIdr } from '@/lib/format';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';
import { QtyStepper } from '@/components/ui/QtyStepper';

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

  const shelfLife = [
    { label: 'Suhu ruang', value: product.shelfLife.roomTemp },
    { label: 'Kulkas', value: product.shelfLife.chiller },
    { label: 'Freezer', value: product.shelfLife.freezer },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-detail-modal-title"
      className="animate-backdrop fixed inset-0 z-50 flex items-end justify-center bg-espresso/60 sm:items-center sm:p-6"
      onClick={(event) => {
        if (event.target === event.currentTarget) closeProductModal();
      }}
    >
      <div
        ref={modalPanelRef}
        className="animate-rise relative flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden rounded-t-lg bg-cream sm:rounded-lg"
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={closeProductModal}
          aria-label="Tutup jendela detail produk"
          className="btn-press absolute top-3 right-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-sm bg-cream hover:bg-sand"
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-y-auto md:grid-cols-2">
          <div className="bg-sand md:p-6">
            <ArtisanMediaReact slotId={product.mediaId} className="md:rounded-md" />
            <div className="hidden pt-6 md:block">
              <h3 className="font-sans text-sm font-semibold">Bahan utama</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-bark">{product.ingredients}</p>
            </div>
          </div>

          <div className="px-5 py-6 sm:px-7 md:py-8">
            <h2
              id="product-detail-modal-title"
              className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.02em] md:pr-12 md:text-3xl"
            >
              {product.name}
            </h2>
            <p className="mt-2 text-[15px] tabular-nums">
              <span className="font-semibold">{formatIdr(product.price)}</span>
              <span className="text-bark"> / {product.unitLabel}</span>
            </p>
            <p className="mt-5 text-[15px] leading-[1.65]">{product.description}</p>

            <div className="mt-5 md:hidden">
              <h3 className="font-sans text-sm font-semibold">Bahan utama</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-bark">{product.ingredients}</p>
            </div>

            <h3 className="mt-7 font-sans text-sm font-semibold">Daya tahan</h3>
            <dl className="mt-2 border-b border-espresso/10 text-sm">
              {shelfLife.map((row) => (
                <div key={row.label} className="grid grid-cols-[6.5rem_1fr] gap-3 border-t border-espresso/10 py-2.5">
                  <dt className="text-bark">{row.label}</dt>
                  <dd>{row.value}</dd>
                </div>
              ))}
            </dl>

            <h3 className="mt-7 font-sans text-sm font-semibold">Cara Penyajian</h3>
            <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm leading-relaxed marker:text-bark marker:tabular-nums">
              {product.servingTips.map((tip) => (
                <li key={tip} className="pl-1">
                  {tip}
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 px-5 py-4 sm:px-7">
          <QtyStepper name={product.name} quantity={qty} onChange={setQty} min={1} />
          <div className="flex flex-1 items-center justify-end gap-6">
            <button type="button" onClick={handleAddAndOpenCart} className="link-line hidden sm:inline-flex">
              Tambah &amp; lihat keranjang
            </button>
            <button type="button" onClick={handleAddAndStay} className="btn-primary btn-press px-5 tabular-nums">
              Tambah · {formatIdr(product.price * qty)}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
