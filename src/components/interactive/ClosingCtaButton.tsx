import type { MouseEvent } from 'react';
import { $cartTotalCount, openCartDrawer } from '@/lib/cartStore';

/** A plain #produk link that opens the cart instead once it has something in it. */
export function ClosingCtaButton() {
  const handleClick = (event: MouseEvent) => {
    if ($cartTotalCount.get() === 0) return;
    event.preventDefault();
    openCartDrawer();
  };

  return (
    <a href="#produk" onClick={handleClick} className="btn-primary btn-press">
      Pesan Oleh-Oleh Sekarang
    </a>
  );
}
