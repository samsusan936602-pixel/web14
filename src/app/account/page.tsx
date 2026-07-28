'use client';

import { useState } from 'react';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';
import { useAuth } from '@/lib/store/auth';
import { useCart } from '@/lib/store/cart';

const brandName = siteConfig.company.dbaName;

export default function AccountPage() {
  const { user, login, register, logout } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const ok =
      mode === 'login'
        ? await login(email, password)
        : await register(name, email, password);
    if (!ok)
      setError(
        mode === 'login'
          ? 'Invalid email or password.'
          : 'Could not create account.'
      );
    setBusy(false);
  };

  if (user) {
    return (
      <main className="min-h-[70vh] bg-bone">
        <header className="bg-ink text-bone"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8"><p className="text-xs font-semibold uppercase tracking-[.22em] text-amber">Field account</p><h1 className="mt-3 font-serif text-5xl">Welcome, {user.name}</h1><p className="mt-3 text-bone/55">{user.email}</p></div></header>
        <div className="mx-auto max-w-5xl px-5 py-12 sm:px-8">

        <div className="max-w-2xl border-t-2 border-ink bg-ivory p-6">
          <h2 className="font-serif text-2xl">Account</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Member ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Orders</dt>
              <dd>Saved on this device</dd>
            </div>
          </dl>
          <button
            onClick={logout}
            className="mt-5 min-h-11 border border-line px-6 text-sm transition-colors hover:border-ink"
          >
            Log out
          </button>
        </div>

        <Link
          href="/shop"
          className="mt-6 inline-flex min-h-11 items-center bg-ember px-6 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-amber"
        >
          Continue shopping
        </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[72vh] bg-ink px-5 py-16 text-bone sm:py-24">
      <div className="mx-auto max-w-md">
      <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber">Field account</p>
      <h1 className="mt-4 font-serif text-5xl">
        {mode === 'login' ? 'Login' : 'Create account'}
      </h1>
      <p className="mt-3 text-bone/55">
        {mode === 'login'
          ? `Welcome back to ${brandName}.`
          : 'Create a profile for this browser and keep your details close at hand.'}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === 'register' && (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            aria-label="Full name"
            autoComplete="name"
            required
            className="min-h-11 w-full border border-bone/25 bg-bone/5 px-4 py-3 text-sm outline-none focus:border-amber"
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          aria-label="Email"
          autoComplete="email"
          required
          className="min-h-11 w-full border border-bone/25 bg-bone/5 px-4 py-3 text-sm outline-none focus:border-amber"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          aria-label="Password"
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          required
          className="min-h-11 w-full border border-bone/25 bg-bone/5 px-4 py-3 text-sm outline-none focus:border-amber"
        />
        {error && <p className="text-sm text-ember">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="min-h-11 w-full bg-ember py-3 text-sm font-semibold uppercase tracking-wider text-white transition-colors hover:bg-amber disabled:opacity-60"
        >
          {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}
        </button>
      </form>

      <button
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setError('');
        }}
        className="min-h-11 text-sm text-bone/55 hover:text-bone"
      >
        {mode === 'login'
          ? 'Need an account? Register'
          : 'Have an account? Login'}
      </button>
      </div>
    </main>
  );
}
