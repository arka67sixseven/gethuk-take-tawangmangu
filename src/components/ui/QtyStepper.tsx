import { useRef } from 'react';
import { Minus, Plus } from 'lucide-react';

interface QtyStepperProps {
  readonly name: string;
  readonly quantity: number;
  readonly onChange: (next: number) => void;
  /** 0 lets the stepper collapse back to "+ Tambah"; 1 keeps it open. */
  readonly min?: 0 | 1;
}

const MAX_QTY = 99;
const stepClass =
  'btn-press inline-flex h-11 min-w-10 items-center justify-center hover:text-amber-hover disabled:cursor-not-allowed disabled:opacity-40';

/** The + button stays mounted while the control morphs, so keyboard focus is never dropped. */
export function QtyStepper({ name, quantity, onChange, min = 0 }: QtyStepperProps) {
  const plusRef = useRef<HTMLButtonElement | null>(null);
  const isEmpty = quantity === 0;

  const decrement = () => {
    if (quantity === 1) plusRef.current?.focus();
    onChange(quantity - 1);
  };

  return (
    <div
      className={`inline-flex items-center rounded-sm border ${isEmpty ? 'border-control' : 'border-amber-cta'}`}
    >
      {!isEmpty && (
        <>
          <button
            type="button"
            disabled={quantity <= min}
            onClick={decrement}
            aria-label={`Kurangi jumlah ${name}`}
            className={stepClass}
          >
            <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <span aria-live="polite" className="min-w-6 text-center text-sm font-semibold tabular-nums">
            {quantity}
          </span>
        </>
      )}
      <button
        ref={plusRef}
        type="button"
        disabled={quantity >= MAX_QTY}
        onClick={() => onChange(quantity + 1)}
        aria-label={isEmpty ? `Tambah ${name} ke keranjang` : `Tambah jumlah ${name}`}
        className={`${stepClass} ${isEmpty ? 'gap-1.5 px-3 text-sm font-semibold' : ''}`}
      >
        <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        {isEmpty && <span>Tambah</span>}
      </button>
    </div>
  );
}
