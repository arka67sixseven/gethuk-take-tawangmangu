import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@nanostores/react';
import { ChevronDown, ChevronUp, Info, Minus, Plus, ShoppingBag, Snowflake } from 'lucide-react';
import {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  type Product,
  type ProductCategory,
} from '@/data/products';
import {
  $cartItems,
  addToCart,
  hydrateCartFromSession,
  openCartDrawer,
  openProductModal,
  setCartItemQuantity,
} from '@/lib/cartStore';
import { formatIdr } from '@/lib/format';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';

const MOBILE_INITIAL_VISIBLE = 6;

export function CatalogIsland() {
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory>('semua');
  const [showAllOnMobile, setShowAllOnMobile] = useState(false);
  const cartItems = useStore($cartItems);

  useEffect(() => {
    hydrateCartFromSession();
  }, []);

  const qtyByProductId = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of cartItems) {
      map.set(item.product.id, item.quantity);
    }
    return map;
  }, [cartItems]);

  const filteredProducts: readonly Product[] = useMemo(() => {
    if (selectedCategory === 'semua') return PRODUCTS;
    return PRODUCTS.filter((product) => product.categories.includes(selectedCategory));
  }, [selectedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ProductCategory, number> = {
      semua: PRODUCTS.length,
      klasik: 0,
      crispy: 0,
      frozen: 0,
      camilan: 0,
    };
    for (const product of PRODUCTS) {
      for (const cat of product.categories) {
        counts[cat] += 1;
      }
    }
    return counts;
  }, []);

  const canCollapseOnMobile =
    selectedCategory === 'semua' && filteredProducts.length > MOBILE_INITIAL_VISIBLE;
  const hiddenMobileCount = filteredProducts.length - MOBILE_INITIAL_VISIBLE;

  return (
    <div>
      {/* Category Filter Bar (single-row horizontal scroll on mobile, wrapped row on desktop) */}
      <div className="mb-5 flex flex-col gap-2.5 md:mb-8 md:flex-row md:items-end md:justify-between md:gap-4">
        <div
          role="group"
          aria-label="Filter kategori produk"
          className="no-scrollbar -mx-4 flex flex-nowrap items-center gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pb-0"
        >
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => {
                  setSelectedCategory(category.id);
                  if (category.id !== 'semua') setShowAllOnMobile(false);
                }}
                className={`btn-press inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold md:min-h-11 md:gap-2 md:px-4 md:py-2 md:text-sm ${
                  isActive
                    ? 'border-espresso bg-espresso text-cream'
                    : 'border-control/50 bg-paper text-espresso hover:border-espresso hover:bg-sand'
                }`}
              >
                <span>{category.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] tabular-nums md:text-xs ${
                    isActive ? 'bg-cream/15 text-cream' : 'bg-sand text-bark'
                  }`}
                >
                  {categoryCounts[category.id]}
                </span>
              </button>
            );
          })}
        </div>

        <p aria-live="polite" className="text-xs text-bark md:text-sm">
          Menampilkan <strong className="font-semibold text-espresso">{filteredProducts.length}</strong> pilihan produk
        </p>
      </div>

      {/* Product Grid: compact 2-col on mobile, preserved md:2-col / lg:3-col on desktop */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
        {filteredProducts.map((product, index) => {
          const currentQty = qtyByProductId.get(product.id) ?? 0;
          const hideOnMobileInitially =
            canCollapseOnMobile && !showAllOnMobile && index >= MOBILE_INITIAL_VISIBLE;

          return (
            <article
              key={product.id}
              className={`artisan-card-hover group flex-col overflow-hidden rounded-xl border border-hairline bg-paper shadow-artisan-card md:rounded-2xl ${
                hideOnMobileInitially ? 'hidden md:flex' : 'flex'
              }`}
            >
              <div className="relative">
                <ArtisanMediaReact
                  slotId={product.mediaId}
                  enableHoverZoom={true}
                  compactBadge={true}
                />
                {product.badge && (
                  <span className="absolute top-2 right-2 inline-flex max-w-[75%] items-center truncate rounded-full bg-turmeric px-2 py-0.5 text-[10px] font-bold text-espresso shadow-sm md:top-3 md:right-3 md:max-w-none md:px-2.5 md:py-1 md:text-xs">
                    {product.badge}
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-2.5 sm:p-3 md:p-5">
                <div className="mb-1 flex items-center justify-between gap-1.5 md:mb-1.5 md:gap-2">
                  <span className="truncate text-[10px] font-bold tracking-wider text-amber-cta uppercase md:text-xs">
                    {product.primaryCategoryLabel}
                  </span>
                  {product.shippableFrozen && (
                    <span
                      title="Tersedia kemasan vakum frozen untuk kirim luar kota"
                      className="hidden items-center gap-1 rounded-full bg-lawu/10 px-2 py-0.5 text-[11px] font-semibold text-lawu md:inline-flex"
                    >
                      <Snowflake className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                      <span>Frozen OK</span>
                    </span>
                  )}
                </div>

                <h3 className="line-clamp-2 font-display text-sm font-semibold leading-snug text-espresso md:line-clamp-none md:text-xl">
                  {product.name}
                </h3>

                {/* Verbose tasting notes shown on desktop; mobile opens full Detail & Cara Saji modal */}
                <p className="mt-1.5 hidden flex-1 text-sm leading-relaxed text-bark md:block">
                  {product.shortSubtitle}
                </p>

                <div className="mt-auto pt-2 md:mt-4 md:border-t md:border-hairline/80 md:pt-3.5">
                  <div className="flex flex-col gap-1.5 border-t border-hairline/80 pt-2 md:flex-row md:items-baseline md:justify-between md:gap-2 md:border-t-0 md:pt-0">
                    <div>
                      <p className="font-mono text-sm font-semibold text-espresso tabular-nums md:text-lg md:font-medium">
                        {formatIdr(product.price)}
                      </p>
                      <p className="truncate text-[10px] text-bark md:text-xs">{product.unitLabel}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => openProductModal(product.id)}
                      className="btn-press inline-flex min-h-9 w-full items-center justify-center gap-1 rounded-lg border border-control/60 bg-cream px-2 py-1 text-[11px] font-semibold text-espresso hover:border-espresso hover:bg-sand md:min-h-11 md:w-auto md:gap-1.5 md:rounded-[10px] md:px-3 md:py-2 md:text-xs"
                    >
                      <Info className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      <span className="md:hidden">Detail &amp; Saji</span>
                      <span className="hidden md:inline">Detail &amp; Cara Saji</span>
                    </button>
                  </div>
                </div>

                <div className="mt-2 md:mt-3">
                  {currentQty === 0 ? (
                    <button
                      type="button"
                      onClick={() => addToCart(product.id, 1)}
                      className="btn-press flex min-h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-amber-cta px-2.5 py-2 text-xs font-semibold text-white hover:bg-amber-hover md:min-h-11 md:gap-2 md:rounded-[10px] md:px-4 md:py-2.5 md:text-sm"
                    >
                      <Plus className="h-3.5 w-3.5 shrink-0 md:h-4 md:w-4" strokeWidth={2} aria-hidden="true" />
                      <span className="md:hidden">Tambah</span>
                      <span className="hidden md:inline">Tambah ke Keranjang</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex flex-1 items-center justify-between rounded-lg border border-amber-cta bg-cream p-0.5 md:rounded-[10px] md:p-1">
                        <button
                          type="button"
                          onClick={() => setCartItemQuantity(product.id, currentQty - 1)}
                          aria-label={`Kurangi jumlah ${product.name}`}
                          className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-md bg-paper text-espresso hover:bg-sand md:w-10 md:rounded-lg"
                        >
                          <Minus className="h-3.5 w-3.5 md:h-4 md:w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                        <span
                          aria-live="polite"
                          className="font-mono text-xs font-semibold text-espresso tabular-nums md:text-sm"
                        >
                          {currentQty}
                        </span>
                        <button
                          type="button"
                          disabled={currentQty >= 99}
                          onClick={() => setCartItemQuantity(product.id, currentQty + 1)}
                          aria-label={`Tambah jumlah ${product.name}`}
                          className="btn-press inline-flex h-9 w-9 items-center justify-center rounded-md bg-amber-cta text-white hover:bg-amber-hover disabled:cursor-not-allowed disabled:opacity-45 md:w-10 md:rounded-lg"
                        >
                          <Plus className="h-3.5 w-3.5 md:h-4 md:w-4" strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={openCartDrawer}
                        aria-label="Lihat Keranjang Oleh-Oleh"
                        className="btn-press hidden h-11 items-center gap-1.5 rounded-[10px] bg-lawu px-3.5 text-xs font-semibold text-white hover:bg-lawu-hover md:inline-flex"
                      >
                        <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        <span>Keranjang</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Mobile-only Expand/Collapse button when Semua Varian active */}
      {canCollapseOnMobile && (
        <div className="mt-4 md:hidden">
          <button
            type="button"
            aria-expanded={showAllOnMobile}
            onClick={() => setShowAllOnMobile((prev) => !prev)}
            className="btn-press flex min-h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-espresso bg-paper px-4 py-2.5 text-sm font-semibold text-espresso hover:bg-sand"
          >
            {showAllOnMobile ? (
              <>
                <ChevronUp className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                <span>Ringkas Katalog (6 Varian Utama)</span>
              </>
            ) : (
              <>
                <span>Lihat Semua {filteredProducts.length} Varian (+{hiddenMobileCount} lagi)</span>
                <ChevronDown className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}

      {/* Transparent indicative pricing note */}
      <p className="mt-5 rounded-xl border border-hairline bg-sand/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-bark md:mt-6 md:px-4 md:py-3 md:text-xs">
        <strong className="font-semibold text-espresso">Catatan Harga:</strong> Harga tertera adalah estimasi referensi kemasan retail. Harga terbaru, ketersediaan varian harian, serta ongkos kirim luar kota akan dikonfirmasi langsung oleh tim Gethuk Take melalui WhatsApp.
      </p>
    </div>
  );
}
