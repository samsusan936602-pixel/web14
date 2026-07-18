'use client';

import Link from 'next/link';
import { CircleCheckBig, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { api } from '@/lib/api/client';
import { formatUSD, shipping } from '@/lib/format';
import { cartSubtotal, useCart } from '@/lib/store/cart';

const steps = ['Shipping', 'Payment status', 'Review'];

export default function CheckoutPage() {
  const items = useCart((state) => state.items);
  const clear = useCart((state) => state.clear);
  const subtotal = cartSubtotal(items);
  const shippingCost = shipping(subtotal);
  const estimatedTotal = subtotal + shippingCost;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    email: '',
    phone: '',
  });
  const [previewOrder, setPreviewOrder] = useState<{
    id: string;
    total: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  if (previewOrder) {
    return (
      <main className="min-h-[70vh] bg-ink px-5 py-24 text-center text-bone">
        <CircleCheckBig
          aria-hidden="true"
          className="mx-auto text-amber"
          size={52}
          strokeWidth={1.5}
        />
        <h1 className="mt-5 font-serif text-5xl">Preview request created</h1>
        <p className="mx-auto mt-4 max-w-xl text-bone/65">
          Reference <strong className="text-amber">{previewOrder.id}</strong> is
          stored only for this prototype flow. No payment was charged and no
          fulfillable order was submitted.
        </p>
        <p className="mt-2 text-bone/65">
          Preview merchandise and shipping total: {formatUSD(previewOrder.total)}
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex min-h-11 items-center bg-ember px-7 text-sm font-semibold uppercase tracking-wider text-white hover:bg-amber"
        >
          Keep shopping
        </Link>
      </main>
    );
  }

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

  const createPreviewOrder = async () => {
    setBusy(true);
    const result = await api.checkout(items, estimatedTotal);
    clear();
    setPreviewOrder({ id: result.id, total: result.total });
    setBusy(false);
  };

  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <p className="eyebrow text-amber">Checkout preview</p>
          <h1 className="mt-3 font-serif text-5xl">Review the purchase flow</h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-bone/60">
            Payments, destination tax, and order fulfillment are not connected
            in this preview.
          </p>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <ol aria-label="Checkout progress" className="flex gap-3">
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={index === step ? 'step' : undefined}
              className="flex flex-1 items-center gap-2 text-xs sm:text-sm"
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                  index <= step
                    ? 'bg-ember text-white'
                    : 'border border-line text-muted'
                }`}
              >
                {index + 1}
              </span>
              <span className={index === step ? 'font-semibold' : 'text-muted'}>
                {label}
              </span>
              {index < 2 && (
                <span
                  aria-hidden="true"
                  className="ml-auto hidden h-px flex-1 bg-line sm:block"
                />
              )}
            </li>
          ))}
        </ol>

        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_340px]">
          <section>
            {step === 0 && (
              <div className="space-y-4">
                <Input
                  label="Full name"
                  autoComplete="name"
                  value={form.name}
                  onChange={set('name')}
                />
                <Input
                  label="Address"
                  autoComplete="street-address"
                  value={form.address}
                  onChange={set('address')}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="City"
                    autoComplete="address-level2"
                    value={form.city}
                    onChange={set('city')}
                  />
                  <Input
                    label="State"
                    autoComplete="address-level1"
                    value={form.state}
                    onChange={set('state')}
                  />
                </div>
                <Input
                  label="ZIP code"
                  autoComplete="postal-code"
                  value={form.zip}
                  onChange={set('zip')}
                />
                <Input
                  label="Email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={set('email')}
                />
                <Input
                  label="Phone"
                  type="tel"
                  autoComplete="tel"
                  value={form.phone}
                  onChange={set('phone')}
                />
                <Action onClick={() => setStep(1)}>
                  Continue to payment status
                </Action>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div className="flex gap-3 border-y border-amber/40 py-5 text-sm leading-6 text-muted">
                  <ShieldCheck
                    aria-hidden="true"
                    className="shrink-0 text-ember"
                    size={20}
                  />
                  <p>
                    Live payment is not enabled. This page does not request,
                    transmit, store, or charge card data. Payment options shown
                    elsewhere are presentational only.
                  </p>
                </div>
                <div className="flex gap-3">
                  <Secondary onClick={() => setStep(0)}>Back</Secondary>
                  <Action onClick={() => setStep(2)}>Review preview</Action>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="border-y border-line py-5 text-sm">
                  <strong>Preview ship-to details</strong>
                  <p className="mt-2 text-muted">
                    {form.name}, {form.address}, {form.city}, {form.state}{' '}
                    {form.zip}
                  </p>
                  <p className="text-muted">{form.email}</p>
                  <strong className="mt-4 block">Payment status</strong>
                  <p className="text-muted">Not connected; no payment collected.</p>
                </div>
                <div className="flex gap-3">
                  <Secondary onClick={() => setStep(1)}>Back</Secondary>
                  <Action onClick={createPreviewOrder} disabled={busy}>
                    {busy ? 'Creating preview…' : 'Create preview request'}
                  </Action>
                </div>
              </div>
            )}
          </section>

          <aside className="sticky top-40 h-fit border-t-2 border-ink bg-ivory p-6">
            <h2 className="font-serif text-2xl">Order summary</h2>
            <div className="mt-5 space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId + (item.variant || '')}
                  className="flex items-center gap-3 text-sm"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt="" className="h-12 w-12 object-contain" />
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
                <dd className="text-right">Calculated at live checkout</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold">
                <dt>Preview total</dt>
                <dd className="text-ember">{formatUSD(estimatedTotal)}</dd>
              </div>
            </dl>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Input({
  label,
  autoComplete,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm text-muted">{label}</span>
      <input
        {...props}
        autoComplete={autoComplete}
        className="min-h-11 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
      />
    </label>
  );
}

function Action({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="min-h-11 bg-ember px-6 text-sm font-semibold uppercase tracking-wider text-white hover:bg-amber disabled:opacity-60"
    >
      {children}
    </button>
  );
}

function Secondary({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="min-h-11 border border-line px-6 text-sm font-semibold uppercase tracking-wider hover:border-ink"
    >
      {children}
    </button>
  );
}
