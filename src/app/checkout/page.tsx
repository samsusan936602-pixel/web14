'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CircleCheckBig, ShieldCheck } from 'lucide-react';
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
  const [form, setForm] = useState({ name: '', address: '', city: '', state: '', zip: '', email: '', phone: '', card: '' });
  const [order, setOrder] = useState<{ id: string; total: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  if (order) return (
    <main className="min-h-[70vh] bg-ink px-5 py-24 text-center text-bone">
      <CircleCheckBig aria-hidden="true" className="mx-auto text-amber" size={52} strokeWidth={1.5} />
      <h1 className="mt-5 font-serif text-5xl">Order confirmed</h1>
      <p className="mt-4 text-bone/65">Thanks, {form.name || 'angler'}. Order <strong className="text-amber">{order.id}</strong> is in.</p>
      <p className="mt-2 text-bone/65">Prototype order total: {formatUSD(order.total)}</p>
      <Link href="/shop" className="mt-8 inline-flex min-h-11 items-center bg-ember px-7 text-sm font-semibold uppercase tracking-wider text-white hover:bg-amber">Keep shopping</Link>
    </main>
  );

  if (!items.length) return (
    <main className="min-h-[66vh] bg-ink px-5 py-24 text-center text-bone">
      <h1 className="font-serif text-5xl sm:text-7xl">Checkout</h1>
      <p className="mt-4 text-bone/60">Your cart is empty.</p>
      <Link href="/shop" className="mt-8 inline-flex min-h-11 items-center bg-ember px-7 text-sm font-semibold uppercase tracking-wider text-white">Browse the shop</Link>
    </main>
  );

  const placeOrder = async () => {
    setBusy(true);
    const result = await api.checkout(items, total);
    clear();
    setOrder({ id: result.id, total: result.total });
    setBusy(false);
  };

  return (
    <main className="bg-bone">
      <header className="bg-ink text-bone">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber">Secure prototype checkout</p>
          <h1 className="mt-3 font-serif text-5xl">Checkout</h1>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <ol aria-label="Checkout progress" className="flex gap-3">
          {steps.map((label, index) => (
            <li key={label} aria-current={index === step ? 'step' : undefined} className="flex flex-1 items-center gap-2 text-xs sm:text-sm">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${index <= step ? 'bg-ember text-white' : 'border border-line text-muted'}`}>{index + 1}</span>
              <span className={index === step ? 'font-semibold' : 'text-muted'}>{label}</span>
              {index < 2 && <span aria-hidden="true" className="ml-auto hidden h-px flex-1 bg-line sm:block" />}
            </li>
          ))}
        </ol>
        <div className="mt-10 grid gap-10 md:grid-cols-[1fr_340px]">
          <section>
            {step === 0 && <div className="space-y-4">
              <Input label="Full name" autoComplete="name" value={form.name} onChange={set('name')} />
              <Input label="Address" autoComplete="street-address" value={form.address} onChange={set('address')} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="City" autoComplete="address-level2" value={form.city} onChange={set('city')} />
                <Input label="State / ZIP" autoComplete="postal-code" value={`${form.state} ${form.zip}`} onChange={(event) => { const [state, zip = ''] = event.target.value.split(' '); setForm((current) => ({ ...current, state, zip })); }} />
              </div>
              <Input label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} />
              <Input label="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />
              <Action onClick={() => setStep(1)}>Continue to payment</Action>
            </div>}
            {step === 1 && <div className="space-y-4">
              <p className="flex gap-3 border-y border-amber/40 py-4 text-sm leading-6 text-muted"><ShieldCheck aria-hidden="true" className="shrink-0 text-ember" size={20} />Mock payment only—no card data is transmitted, charged, or processed.</p>
              <Input label="Card number" autoComplete="cc-number" value={form.card} onChange={set('card')} placeholder="4242 4242 4242 4242" />
              <div className="grid grid-cols-2 gap-4"><Input label="Expiry" autoComplete="cc-exp" placeholder="MM/YY" /><Input label="CVC" autoComplete="cc-csc" placeholder="123" /></div>
              <div className="flex gap-3"><Secondary onClick={() => setStep(0)}>Back</Secondary><Action onClick={() => setStep(2)}>Review order</Action></div>
            </div>}
            {step === 2 && <div className="space-y-5">
              <div className="border-y border-line py-5 text-sm"><strong>Ship to</strong><p className="mt-2 text-muted">{form.name}, {form.address}, {form.city} {form.state} {form.zip}</p><p className="text-muted">{form.email}</p><strong className="mt-4 block">Payment preview</strong><p className="text-muted">Mock card ending {form.card.slice(-4) || '••••'}</p></div>
              <div className="flex gap-3"><Secondary onClick={() => setStep(1)}>Back</Secondary><Action onClick={placeOrder} disabled={busy}>{busy ? 'Placing order…' : `Place order · ${formatUSD(total)}`}</Action></div>
            </div>}
          </section>
          <aside className="sticky top-24 h-fit border-t-2 border-ink bg-ivory p-6">
            <h2 className="font-serif text-2xl">Order summary</h2>
            <div className="mt-5 space-y-4">{items.map((item) => <div key={item.productId + (item.variant || '')} className="flex items-center gap-3 text-sm"><img src={item.image} alt="" className="h-12 w-12 object-cover" /><span className="flex-1">{item.title} <span className="text-muted">×{item.qty}</span></span><span>{formatUSD(item.price * item.qty)}</span></div>)}</div>
            <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatUSD(sub)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{ship ? formatUSD(ship) : 'Free'}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Tax (CO 2.9%)</dt><dd>{formatUSD(tax)}</dd></div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold"><dt>Total</dt><dd className="text-ember">{formatUSD(total)}</dd></div>
            </dl>
          </aside>
        </div>
      </div>
    </main>
  );
}

function Input({ label, autoComplete, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <label className="block"><span className="mb-1.5 block text-sm text-muted">{label}</span><input {...props} autoComplete={autoComplete} className="min-h-11 w-full border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember" /></label>;
}
function Action({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="min-h-11 bg-ember px-6 text-sm font-semibold uppercase tracking-wider text-white hover:bg-amber disabled:opacity-60">{children}</button>;
}
function Secondary({ children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className="min-h-11 border border-line px-6 text-sm font-semibold uppercase tracking-wider hover:border-ink">{children}</button>;
}
