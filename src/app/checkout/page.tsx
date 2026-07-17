'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useCart, cartSubtotal } from '@/lib/store/cart';
import { api } from '@/lib/api/client';
import { formatUSD, coTax, shipping } from '@/lib/format';

const steps = ['Shipping', 'Payment', 'Review'];

export default function CheckoutPage() {
  const items = useCart((s) => s.items);
  const clear = useCart((s) => s.clear);
  const sub = cartSubtotal(items);
  const ship = shipping(sub);
  const tax = coTax(sub);
  const total = sub + ship + tax;

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    email: '',
    phone: '',
    card: '',
  });
  const [order, setOrder] = useState<{ id: string; total: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  if (order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="text-5xl">🎣</div>
        <h1 className="mt-4 font-serif text-4xl">Order confirmed</h1>
        <p className="mt-3 text-muted">
          Thanks, {form.name || 'angler'}. Your order{' '}
          <span className="font-semibold text-ember">{order.id}</span> is in.
        </p>
        <p className="mt-1 text-muted">Total charged: {formatUSD(order.total)}</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
        >
          Keep shopping
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="font-serif text-4xl">Checkout</h1>
        <p className="mt-3 text-muted">Your cart is empty.</p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-white"
        >
          Browse the shop
        </Link>
      </div>
    );
  }

  const placeOrder = async () => {
    setBusy(true);
    const o = await api.checkout(items, total);
    clear();
    setOrder({ id: o.id, total: o.total });
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="font-serif text-4xl">Checkout</h1>

      {/* Stepper */}
      <div className="mt-6 flex items-center gap-3">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-3">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm ${
                i <= step
                  ? 'bg-ember text-white'
                  : 'border border-line text-muted'
              }`}
            >
              {i + 1}
            </div>
            <span className={i === step ? 'text-sm font-medium' : 'text-sm text-muted'}>
              {s}
            </span>
            {i < steps.length - 1 && <div className="h-px w-10 bg-line" />}
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-[1fr_340px]">
        <div>
          {step === 0 && (
            <div className="space-y-4">
              <Input label="Full name" value={form.name} onChange={set('name')} />
              <Input label="Address" value={form.address} onChange={set('address')} />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" value={form.city} onChange={set('city')} />
                <Input label="State / ZIP" value={`${form.state} ${form.zip}`} onChange={(e) => { const [st, z] = e.target.value.split(' '); setForm((f) => ({ ...f, state: st, zip: z })); }} />
              </div>
              <Input label="Email" type="email" value={form.email} onChange={set('email')} />
              <Input label="Phone" value={form.phone} onChange={set('phone')} />
              <button
                onClick={() => setStep(1)}
                className="rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
              >
                Continue to payment
              </button>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <p className="text-sm text-muted">
                Mock payment — no real card is processed. This prototype reserves
                a backend adapter for Stripe / Shopify / custom API.
              </p>
              <Input label="Card number" value={form.card} onChange={set('card')} placeholder="4242 4242 4242 4242" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="Expiry" placeholder="MM/YY" />
                <Input label="CVC" placeholder="123" />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(0)}
                  className="rounded-full border border-line px-6 py-3 transition-colors hover:bg-ivory"
                >
                  Back
                </button>
                <button
                  onClick={() => setStep(2)}
                  className="rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
                >
                  Review order
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-line bg-white p-5 text-sm">
                <div className="font-semibold">Ship to</div>
                <p className="mt-1 text-muted">
                  {form.name}, {form.address}, {form.city} {form.state} {form.zip}
                </p>
                <p className="text-muted">{form.email}</p>
                <div className="mt-3 font-semibold">Pay with</div>
                <p className="text-muted">
                  Card ending {form.card.slice(-4) || '••••'}
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="rounded-full border border-line px-6 py-3 transition-colors hover:bg-ivory"
                >
                  Back
                </button>
                <button
                  onClick={placeOrder}
                  disabled={busy}
                  className="rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber disabled:opacity-60"
                >
                  {busy ? 'Placing order…' : `Place order · ${formatUSD(total)}`}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-line bg-white p-6">
          <h2 className="font-serif text-xl">Order summary</h2>
          <div className="mt-4 space-y-3">
            {items.map((i) => (
              <div key={i.productId + (i.variant || '')} className="flex items-center gap-3 text-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={i.image} alt="" className="h-10 w-10 rounded object-cover" />
                <span className="flex-1">
                  {i.title} <span className="text-muted">×{i.qty}</span>
                </span>
                <span>{formatUSD(i.price * i.qty)}</span>
              </div>
            ))}
          </div>
          <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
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
        </aside>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
}: {
  label: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-muted">{label}</span>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
      />
    </label>
  );
}
