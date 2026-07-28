'use client';

import Link from 'next/link';
import { Clock3 } from 'lucide-react';
import { formatUSD, shipping } from '@/lib/format';
import { cartSubtotal, useCart } from '@/lib/store/cart';

export default function CheckoutPage() {
  const items = useCart((state) => state.items);
  const subtotal = cartSubtotal(items);
  const shippingCost = shipping(subtotal);
  const estimatedTotal = subtotal + shippingCost;

  if (!items.length) {
    return (
      <main className="min-h-[66vh] bg-ink px-5 py-24 text-center text-bone">
        <h1 className="font-serif text-5xl sm:text-7xl">Checkout</h1>
        <p className="mt-4 text-bone/60">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-8 inline-flex min-h-11 items-center bg-ember px-7 text-sm font-semibold uppercase tracking-wider text-white"
        >
          Browse the shop
        </Link>
      </main>
    );
  }

  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow text-amber">Checkout</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl sm:text-6xl">
            Online checkout is temporarily unavailable.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-bone/65">
            Your cart remains saved on this device. Product browsing and cart
            updates are still available while ordering is offline.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_360px]">
        <section>
          <div className="flex gap-4 border-y border-amber/40 py-6">
            <Clock3
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-ember"
              size={22}
              strokeWidth={1.5}
            />
            <div>
              <h2 className="font-serif text-2xl">Your selections are safe</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                Return to the cart to adjust quantities, or continue browsing.
                No payment information is requested on this page.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/cart"
                  className="inline-flex min-h-11 items-center bg-ember px-6 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-amber"
                >
                  Return to cart
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex min-h-11 items-center border border-line px-6 text-sm font-semibold uppercase tracking-wider transition-colors hover:border-ink"
                >
                  Continue shopping
                </Link>
              </div>
            </div>
          </div>
        </section>

        <aside className="h-fit border-t-2 border-ink bg-ivory p-6">
          <h2 className="font-serif text-2xl">Order summary</h2>
          <div className="mt-5 space-y-4">
            {items.map((item) => (
              <div
                key={item.productId + (item.variant || '')}
                className="flex items-center gap-3 text-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt=""
                  className="h-12 w-12 bg-white object-contain"
                />
                <span className="flex-1">
                  {item.title} <span className="text-muted">×{item.qty}</span>
                </span>
                <span>{formatUSD(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotal</dt>
              <dd>{formatUSD(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Shipping</dt>
              <dd>{shippingCost ? formatUSD(shippingCost) : 'Free'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Tax</dt>
              <dd className="text-right">Calculated at checkout</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
              <dt>Estimated total</dt>
              <dd className="text-ember">{formatUSD(estimatedTotal)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </main>
  );
}
