import { useEffect } from 'react';
import { useStore } from '@nanostores/react';
import { ShoppingBag } from 'lucide-react';
import {
  $cartTotalCount,
  hydrateCartFromSession,
  openCartDrawer,
} from '@/lib/cartStore';

export function CartTrigger() {
  const totalCount = useStore($cartTotalCount);

  useEffect(() => {
    hydrateCartFromSession();
  }, []);

  return (
    <button
      type="button"
      onClick={openCartDrawer}
      aria-label={`Buka Keranjang Oleh-Oleh, saat ini berisi ${totalCount} produk`}
      className="btn-press inline-flex min-h-11 items-center gap-2.5 rounded-[10px] bg-amber-cta px-3.5 py-2 text-sm font-semibold text-white hover:bg-amber-hover"
    >
      <ShoppingBag className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
      <span className="hidden sm:inline">Keranjang</span>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="inline-flex min-w-6 items-center justify-center rounded-full bg-cream px-1.5 py-0.5 font-mono text-xs font-semibold text-espresso tabular-nums"
      >
        {totalCount}
        <span className="sr-only"> item di keranjang</span>
      </span>
    </button>
  );
}
