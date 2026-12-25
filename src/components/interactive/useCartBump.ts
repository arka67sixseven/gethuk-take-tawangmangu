import { useEffect, useState } from 'react';
import { $cartTotalCount } from '@/lib/cartStore';

/**
 * Spread onto a cart count to pop it whenever the total rises.
 * Call after the component's hydrateCartFromSession effect, so restoring a saved cart stays quiet.
 */
export function useCartBump() {
  const [isBumping, setIsBumping] = useState(false);

  useEffect(() => {
    let previous = $cartTotalCount.get();
    return $cartTotalCount.listen((count) => {
      if (count > previous) setIsBumping(true);
      previous = count;
    });
  }, []);

  return { 'data-bump': isBumping, onAnimationEnd: () => setIsBumping(false) };
}
