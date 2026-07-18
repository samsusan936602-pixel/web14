'use client';

import Link from 'next/link';
import { useCart, cartSubtotal } from '@/lib/store/cart';
import { formatUSD, shipping } from '@/lib/format';
import { Minus, Plus, Trash2 } from 'lucide-react';

export default function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const sub = cartSubtotal(items);
  const ship = shipping(sub);
  const estimatedTotal = sub + ship;

  if (items.length === 0) {
    return (
      <div className="min-h-[66vh] bg-ink px-5 py-24 text-center text-bone">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber">Your kit</p>
        <h1 className="mt-4 font-serif text-5xl sm:text-7xl">The cart is light.</h1>
        <p className="mt-3 text-muted">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-8 inline-flex min-h-11 items-center bg-ember px-7 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-amber"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:px-10">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber">Your kit</p>
          <h1 className="mt-3 font-serif text-5xl sm:text-6xl">Cart</h1>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-12 sm:px-8 md:grid-cols-[1fr_340px] lg:px-10">
        <div className="border-t border-line">
          {items.map((i) => (
            <div
              key={i.productId + (i.variant || '')}
              className="flex gap-4 border-b border-line py-6 sm:gap-6"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={i.image}
                alt={i.title}
                className="h-28 w-24 object-cover sm:h-32 sm:w-28"
              />
              <div className="flex flex-1 flex-col">
                <div className="font-serif text-xl">{i.title}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-muted">{i.variant}</div>
                <div className="mt-auto flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <button aria-label={`Decrease ${i.title} quantity`}
                      onClick={() => setQty(i.productId, i.qty - 1, i.variant)}
                      className="grid h-11 w-11 place-items-center border border-line hover:border-ink"
                    >
                      <Minus aria-hidden="true" size={16} />
                    </button>
                    <span>{i.qty}</span>
                    <button aria-label={`Increase ${i.title} quantity`}
                      onClick={() => setQty(i.productId, i.qty + 1, i.variant)}
                      className="grid h-11 w-11 place-items-center border border-line hover:border-ink"
                    >
                      <Plus aria-hidden="true" size={16} />
                    </button>
                  </div>
                  <button
                    onClick={() => remove(i.productId, i.variant)}
                    aria-label={`Remove ${i.title}`}
                    className="ml-auto grid h-11 w-11 place-items-center text-muted hover:text-ember"
                  >
                    <Trash2 aria-hidden="true" size={17} />
                  </button>
                </div>
              </div>
              <div className="font-semibold text-ember">
                {formatUSD(i.price * i.qty)}
              </div>
            </div>
          ))}
        </div>

        <aside className="sticky top-24 h-fit border-t-2 border-ink bg-ivory p-6">
          <h2 className="font-serif text-2xl">Summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd>{formatUSD(sub)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd>{ship === 0 ? 'Free' : formatUSD(ship)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Tax</dt>
              <dd className="text-right">Calculated at live checkout</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-ember">{formatUSD(estimatedTotal)}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-muted">
            Estimated total excludes destination-based tax.
          </p>
          <Link
            href="/checkout"
            className="mt-6 flex min-h-11 items-center justify-center bg-ember text-center text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-amber"
          >
            Checkout
          </Link>
          <Link
            href="/shop"
            className="mt-3 block text-center text-sm text-muted hover:text-ink"
          >
            Continue shopping
          </Link>
        </aside>
      </div>
    </main>
  );
}
