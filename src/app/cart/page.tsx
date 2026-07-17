'use client';

import Link from 'next/link';
import { useCart, cartSubtotal } from '@/lib/store/cart';
import { formatUSD, coTax, shipping } from '@/lib/format';

export default function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);
  const sub = cartSubtotal(items);
  const ship = shipping(sub);
  const tax = coTax(sub);
  const total = sub + ship + tax;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-4xl">Your Cart</h1>
        <p className="mt-3 text-muted">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl">Your Cart</h1>
      <div className="mt-8 grid gap-10 md:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {items.map((i) => (
            <div
              key={i.productId + (i.variant || '')}
              className="flex gap-4 rounded-xl border border-line bg-white p-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={i.image}
                alt={i.title}
                className="h-24 w-24 rounded-lg object-cover"
              />
              <div className="flex flex-1 flex-col">
                <div className="font-medium">{i.title}</div>
                <div className="text-xs text-muted">{i.variant}</div>
                <div className="mt-auto flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQty(i.productId, i.qty - 1, i.variant)}
                      className="h-7 w-7 rounded-full border border-line"
                    >
                      -
                    </button>
                    <span>{i.qty}</span>
                    <button
                      onClick={() => setQty(i.productId, i.qty + 1, i.variant)}
                      className="h-7 w-7 rounded-full border border-line"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => remove(i.productId, i.variant)}
                    className="ml-auto text-xs text-muted hover:text-ember"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="font-semibold text-ember">
                {formatUSD(i.price * i.qty)}
              </div>
            </div>
          ))}
        </div>

        <aside className="h-fit rounded-xl border border-line bg-white p-6">
          <h2 className="font-serif text-xl">Summary</h2>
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
              <dt className="text-muted">Tax (CO 2.9%)</dt>
              <dd>{formatUSD(tax)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Total</dt>
              <dd className="text-ember">{formatUSD(total)}</dd>
            </div>
          </dl>
          <Link
            href="/checkout"
            className="mt-5 block rounded-full bg-ember py-3 text-center text-white transition-colors hover:bg-amber"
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
    </div>
  );
}
