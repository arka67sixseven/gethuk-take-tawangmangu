import { useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { useCartBump } from './useCartBump';
import { $cartTotalCount, hydrateCartFromSession, openCartDrawer } from '@/lib/cartStore';

export function CartTrigger() {
  const totalCount = useStore($cartTotalCount);

  useEffect(() => {
    hydrateCartFromSession();
  }, []);
  const bump = useCartBump();

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      aria-label={`Buka Keranjang Oleh-Oleh, saat ini berisi ${totalCount} produk`}
      className="btn-press inline-flex min-h-11 items-center gap-2 px-2 text-sm font-semibold hover:text-amber-hover"
    >
      <span>Keranjang</span>
      <span
        {...bump}
        aria-live="polite"
        aria-atomic="true"
        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold tabular-nums ${
          totalCount > 0 ? 'bg-amber-cta text-espresso' : 'bg-sand text-bark'
        }`}
      >
        {totalCount}
        <span className="sr-only"> item di keranjang</span>
      </span>
    </button>
  );
}
