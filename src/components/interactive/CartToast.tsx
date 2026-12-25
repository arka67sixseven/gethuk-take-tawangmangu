import { useEffect, useRef, useState } from 'react';
import { useStore } from '@nanostores/react';
import { $cartToastMessage, $isCartOpen, openCartDrawer } from '@/lib/cartStore';

const VISIBLE_MS = 3500;

export function CartToast() {
  const isCartOpen = useStore($isCartOpen);
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const hold = () => window.clearTimeout(timer.current);
  const release = () => {
    hold();
    timer.current = window.setTimeout(() => setMessage(null), VISIBLE_MS);
  };

  useEffect(() => {
    // The store blanks its message earlier than this toast should leave, so blanks are ignored.
    const unsubscribe = $cartToastMessage.listen((next) => {
      if (!next) return;
      setMessage(next);
      release();
    });
    return () => {
      unsubscribe();
      hold();
    };
  }, []);

  return (
    <div
      role="status"
      data-testid="cart-toast"
      className="pointer-events-none fixed inset-x-3 bottom-20 z-40 flex justify-end md:right-6 md:bottom-6 md:left-auto"
    >
      {message && !isCartOpen && (
        <div
          onMouseEnter={hold}
          onMouseLeave={release}
          onFocus={hold}
          onBlur={release}
          className="animate-rise dark-surface pointer-events-auto flex w-full items-center gap-5 rounded-md border border-cream/20 bg-lawu py-1.5 pr-3 pl-5 text-sm text-cream md:w-auto md:max-w-md"
        >
          <span className="flex-1 leading-snug">{message}</span>
          <button
            type="button"
            onClick={openCartDrawer}
            className="btn-press min-h-11 shrink-0 px-2 font-semibold text-turmeric underline underline-offset-4"
          >
            Lihat Keranjang
          </button>
        </div>
      )}
    </div>
  );
}
