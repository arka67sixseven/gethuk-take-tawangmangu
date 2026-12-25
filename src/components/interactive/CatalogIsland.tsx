import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import {
  BUNDLES,
  CATALOG_TABS,
  getCatalogTab,
  getProductById,
  PRODUCTS,
  type CatalogTab,
} from '@/data/products';
import {
  $cartItems,
  addToCart,
  hydrateCartFromSession,
  openProductModal,
  setCartItemQuantity,
} from '@/lib/cartStore';
import { addProductsToCart } from '@/lib/cartActions';
import { formatIdr } from '@/lib/format';
import { ArtisanMediaReact } from '@/components/ui/ArtisanMediaReact';
import { QtyStepper } from '@/components/ui/QtyStepper';
import { BoxBuilder } from './BoxBuilder';

const MOBILE_INITIAL_VISIBLE = 6;

const productsIn = (tab: CatalogTab) =>
  tab === 'semua' ? PRODUCTS : PRODUCTS.filter((product) => getCatalogTab(product) === tab);

export function CatalogIsland() {
  const [activeTab, setActiveTab] = useState<CatalogTab>('semua');
  const [showAllOnMobile, setShowAllOnMobile] = useState(false);
  const [addedBundleId, setAddedBundleId] = useState<string | null>(null);
  const bundleTimer = useRef<number | undefined>(undefined);
  const cartItems = useStore($cartItems);

  useEffect(() => {
    hydrateCartFromSession();
    return () => window.clearTimeout(bundleTimer.current);
  }, []);

  const products = productsIn(activeTab);
  const isCollapsible = products.length > MOBILE_INITIAL_VISIBLE;

  const addBundle = (bundle: (typeof BUNDLES)[number]) => {
    addProductsToCart(bundle.productIds, `${bundle.name} ditambahkan ke keranjang.`);
    setAddedBundleId(bundle.id);
    window.clearTimeout(bundleTimer.current);
    bundleTimer.current = window.setTimeout(() => setAddedBundleId(null), 2600);
  };

  return (
    <div>
      {/* Paket Kurasi */}
      <div className="border-y border-espresso/10 lg:grid lg:grid-cols-[13rem_1fr] lg:items-center">
        <p className="pt-4 text-sm leading-snug font-semibold lg:py-4 lg:pr-6">
          Bingung pilih? Tambah paket kurasi 1 klik:
        </p>
        <ul
          aria-label="Paket kurasi"
          className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-0 md:overflow-visible md:px-0 md:pb-0 lg:border-l lg:border-espresso/10"
        >
          {BUNDLES.map((bundle) => {
            const total = bundle.productIds.reduce(
              (sum, id) => sum + (getProductById(id)?.price ?? 0),
              0
            );
            return (
              <li
                key={bundle.id}
                className="min-w-[78%] shrink-0 snap-start border-espresso/10 not-first:border-l not-first:pl-3 md:min-w-0 md:not-first:pl-0"
              >
                <button
                  type="button"
                  onClick={() => addBundle(bundle)}
                  className="btn-press group/bundle flex min-h-16 w-full items-center justify-between gap-4 py-3.5 text-left hover:text-amber-hover focus-visible:-outline-offset-2 md:px-5 md:max-lg:first:pl-0"
                >
                  <span>
                    <span className="block text-sm font-semibold underline decoration-control decoration-1 underline-offset-4 group-hover/bundle:decoration-current">
                      {bundle.name}
                    </span>
                    <span className="mt-1.5 block text-[13px] leading-snug text-bark">
                      {addedBundleId === bundle.id ? 'Ditambahkan ke keranjang ✓' : bundle.contents}
                    </span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular-nums">{formatIdr(total)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <BoxBuilder />

      {/* Category tabs */}
      <div
        role="group"
        aria-label="Filter kategori produk"
        className="no-scrollbar -mx-4 mt-4 flex gap-6 overflow-x-auto border-b border-espresso/10 px-4 sm:mx-0 sm:px-0 md:mt-12 md:gap-9"
      >
        {CATALOG_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={isActive}
              onClick={() => {
                setActiveTab(tab.id);
                setShowAllOnMobile(false);
              }}
              className={`btn-press flex min-h-12 shrink-0 items-center gap-2 border-b-2 text-[15px] focus-visible:outline-offset-[-2px] ${
                isActive
                  ? 'border-amber-cta font-semibold'
                  : 'border-transparent font-medium text-bark hover:text-espresso'
              }`}
            >
              {tab.label}
              <span className="text-[13px] text-bark tabular-nums">{productsIn(tab.id).length}</span>
            </button>
          );
        })}
      </div>

      {/* Borderless plinth gallery */}
      <div className="mt-5 grid grid-cols-2 gap-x-3 gap-y-6 md:mt-10 md:grid-cols-3 md:gap-8 lg:gap-y-12">
        {products.map((product, index) => {
          const quantity = cartItems.find((item) => item.product.id === product.id)?.quantity ?? 0;
          const isHiddenOnMobile =
            isCollapsible && !showAllOnMobile && index >= MOBILE_INITIAL_VISIBLE;

          return (
            <article
              key={product.id}
              className={`group flex-col ${isHiddenOnMobile ? 'hidden md:flex' : 'flex'}`}
            >
              <ArtisanMediaReact slotId={product.mediaId} enableHoverZoom className="rounded-md" />

              <div className="mt-2.5 flex flex-col gap-0.5 md:mt-3.5 md:flex-row md:items-baseline md:justify-between lg:gap-4">
                <h3 className="text-base leading-snug font-semibold tracking-[-0.01em] md:text-xl">
                  {product.name}
                </h3>
                <p className="shrink-0 text-sm font-semibold tabular-nums md:text-base">
                  {formatIdr(product.price)}
                </p>
              </div>
              <p data-testid="pack-content" className="mt-0.5 text-[13px] leading-snug font-medium tabular-nums">
                {product.unitLabel}
              </p>
              <p className="mt-0.5 mb-2.5 line-clamp-2 text-[13px] leading-snug text-bark md:line-clamp-1 md:text-sm">
                {product.shortSubtitle}
              </p>

              <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2">
                <QtyStepper
                  name={product.name}
                  quantity={quantity}
                  onChange={(next) =>
                    quantity === 0 ? addToCart(product.id) : setCartItemQuantity(product.id, next)
                  }
                />
                <button
                  type="button"
                  onClick={() => openProductModal(product.id)}
                  aria-label={`Detail & Cara Saji ${product.name}`}
                  className="link-line min-w-11 justify-center md:justify-end"
                >
                  <span>
                    Detail<span className="hidden lg:inline"> &amp; Cara Saji</span>
                  </span>
                </button>
              </div>
            </article>
          );
        })}

        {isCollapsible && (
          <button
            type="button"
            aria-expanded={showAllOnMobile}
            onClick={(event) => {
              const button = event.currentTarget;
              setShowAllOnMobile((prev) => !prev);
              // Collapsing removes rows above the button, so follow it back into view.
              if (showAllOnMobile) requestAnimationFrame(() => button.scrollIntoView({ block: 'center' }));
            }}
            className="btn-quiet btn-press col-span-2 md:hidden"
          >
            {showAllOnMobile
              ? 'Tampilkan Lebih Ringkas'
              : `Lihat Semua ${products.length} Varian (+${products.length - MOBILE_INITIAL_VISIBLE} lainnya)`}
          </button>
        )}

        {/* On desktop the price note fills whatever the last product row leaves open. */}
        <p
          className={`col-span-2 max-w-[62ch] self-end text-[13px] leading-relaxed text-bark ${
            products.length % 3 === 2 ? 'md:col-span-1' : 'md:col-span-2'
          }`}
        >
          Harga adalah estimasi kemasan retail. Harga terbaru, ketersediaan harian, dan ongkos kirim luar kota dikonfirmasi tim Gethuk Take lewat WhatsApp.
        </p>
      </div>
    </div>
  );
}
