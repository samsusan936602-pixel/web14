'use client';

import { Minus, Plus } from 'lucide-react';

interface QuantityControlProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label?: string;
}

export function QuantityControl({
  value,
  onChange,
  min = 1,
  label = 'Quantity',
}: QuantityControlProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex h-12 items-center border border-line bg-ivory"
    >
      <button
        type="button"
        aria-label={`Decrease ${label.toLowerCase()}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="inline-flex h-12 w-12 items-center justify-center transition-colors hover:bg-bone disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Minus aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
      </button>
      <span
        aria-live="polite"
        aria-atomic="true"
        className="min-w-10 text-center text-sm font-semibold tabular-nums"
      >
        <span className="sr-only">{label}: </span>
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase ${label.toLowerCase()}`}
        onClick={() => onChange(value + 1)}
        className="inline-flex h-12 w-12 items-center justify-center transition-colors hover:bg-bone"
      >
        <Plus aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
      </button>
    </div>
  );
}
