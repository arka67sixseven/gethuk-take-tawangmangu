import { useEffect, useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { getProductById, PRODUCTS } from '@/data/products';
import { addProductsToCart } from '@/lib/cartActions';
import { formatIdr } from '@/lib/format';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';

const BOX_SIZES = [4, 6] as const;
type BoxSize = (typeof BOX_SIZES)[number];

const shortName = (name: string) => name.replace(/^Gethuk Take /, '');
const slotNumber = (index: number) => String(index + 1).padStart(2, '0');

export function BoxBuilder() {
  const [isOpen, setIsOpen] = useState(false);
  const [size, setSize] = useState<BoxSize>(4);
  const [pickedIds, setPickedIds] = useState<readonly string[]>([]);
  const [isAdded, setIsAdded] = useState(false);
  const trayRef = useRef<HTMLDivElement | null>(null);
  const addedTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(addedTimer.current), []);

  const isFull = pickedIds.length === size;
  const total = pickedIds.reduce((sum, id) => sum + (getProductById(id)?.price ?? 0), 0);
  const overflow = pickedIds.length - BOX_SIZES[0];

  const toggle = (id: string) => {
    setIsAdded(false);
    setPickedIds((ids) => (ids.includes(id) ? ids.filter((entry) => entry !== id) : [...ids, id]));
  };

  const handleAdd = () => {
    addProductsToCart(pickedIds, `Kotak isi ${size} varian ditambahkan ke keranjang.`);
    setPickedIds([]);
    setIsAdded(true);
    // The button disables with the empty tray, so focus moves before it is dropped.
    trayRef.current?.focus();
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setIsAdded(false), 3500);
  };

  return (
    <div className="border-b border-espresso/10" data-testid="box-builder">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls="box-builder-panel"
        onClick={() => setIsOpen((open) => !open)}
        className="btn-press flex min-h-16 w-full items-center justify-between gap-4 text-left text-[15px] font-semibold hover:text-amber-hover"
      >
        Rakit Kotak Sendiri (4 atau 6 Varian)
        <Plus
          className={`h-5 w-5 shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id="box-builder-panel"
          className="animate-rise grid grid-cols-1 gap-x-12 gap-y-7 pt-3 pb-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr]"
        >
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <div
                role="group"
                aria-label="Ukuran kotak"
                className="flex overflow-hidden rounded-sm border border-control"
              >
                {BOX_SIZES.map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={size === option}
                    disabled={pickedIds.length > option}
                    onClick={() => setSize(option)}
                    className={`btn-press min-h-11 px-5 text-sm font-semibold focus-visible:outline-offset-[-4px] disabled:cursor-not-allowed disabled:text-bark ${
                      size === option ? 'dark-surface bg-lawu text-cream' : 'enabled:hover:bg-sand'
                    }`}
                  >
                    Kotak {option}
                  </button>
                ))}
              </div>
              <p className="max-w-[38ch] text-[13px] leading-snug text-bark">
                {overflow > 0
                  ? `Lepas ${overflow} varian untuk kembali ke Kotak 4.`
                  : 'Satu slot = satu kemasan utuh sesuai katalog.'}
              </p>
            </div>

            <div
              ref={trayRef}
              tabIndex={-1}
              role="group"
              aria-label="Isi kotak"
              className="mt-5 rounded-lg bg-sand p-3 md:p-4"
            >
              <ol className={`grid grid-cols-2 gap-3 ${size === 4 ? 'md:grid-cols-4' : 'sm:grid-cols-3'}`}>
                {Array.from({ length: size }, (_, index) => {
                  const product = getProductById(pickedIds[index] ?? '');
                  return (
                    <li key={product?.id ?? index} data-filled={Boolean(product)}>
                      {product ? (
                        <div className="animate-rise">
                          <ArtisanMediaReact slotId={product.mediaId} decorative className="rounded-sm" />
                          <div className="flex min-h-11 items-center justify-between gap-1">
                            <span className="text-[13px] leading-tight font-semibold">
                              {shortName(product.name)}
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                toggle(product.id);
                                trayRef.current?.focus();
                              }}
                              aria-label={`Keluarkan ${product.name} dari kotak`}
                              className="btn-press -mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center hover:text-amber-hover"
                            >
                              <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pb-11">
                          <div className="media-ratio-4-3 flex items-center justify-center rounded-sm border border-dashed border-control text-bark">
                            <span className="font-display text-xl font-semibold tabular-nums">
                              {slotNumber(index)}
                            </span>
                            <span className="sr-only">, slot kosong</span>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          <ul
            aria-label="Pilih varian"
            className="grid grid-cols-2 content-start gap-x-5 border-t border-espresso/10 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1"
          >
            {PRODUCTS.map((product) => {
              const isPicked = pickedIds.includes(product.id);
              return (
                <li key={product.id} className="border-b border-espresso/10">
                  <button
                    type="button"
                    aria-pressed={isPicked}
                    aria-label={`Pilih ${product.name} ke kotak, ${formatIdr(product.price)}`}
                    disabled={isFull && !isPicked}
                    onClick={() => toggle(product.id)}
                    className="btn-press flex min-h-14 w-full items-center justify-between gap-2 py-2 text-left enabled:hover:text-amber-hover disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <span>
                      <span className="block text-sm leading-tight font-semibold">{shortName(product.name)}</span>
                      <span className="mt-0.5 block text-[13px] text-bark tabular-nums">
                        {formatIdr(product.price)}
                      </span>
                    </span>
                    <span className="shrink-0 text-[13px] font-semibold">{isPicked ? 'Terpilih ✓' : '+ Pilih'}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 lg:col-span-7 lg:self-start">
            <div>
              <p aria-live="polite" className="text-sm tabular-nums">
                {isAdded ? 'Kotak masuk ke keranjang ✓' : `${pickedIds.length} / ${size} varian terisi`}
              </p>
              <p className="mt-0.5 text-2xl font-bold tracking-[-0.02em] tabular-nums">{formatIdr(total)}</p>
            </div>
            <button
              type="button"
              disabled={!isFull}
              onClick={handleAdd}
              className="btn-primary btn-press w-full sm:w-auto"
            >
              Masukkan Kotak ke Keranjang
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
