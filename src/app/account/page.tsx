'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/store/auth';
import { useCart } from '@/lib/store/cart';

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
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="font-serif text-4xl">Welcome, {user.name}</h1>
        <p className="mt-2 text-muted">{user.email}</p>

        <div className="mt-8 rounded-xl border border-line bg-white p-6">
          <h2 className="font-serif text-xl">Account</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Member ID</dt>
              <dd>{user.id}</dd>
            </div>
            <div className="flex justify-between border-b border-line pb-2">
              <dt className="text-muted">Orders</dt>
              <dd>Mock — none yet in this prototype</dd>
            </div>
          </dl>
          <button
            onClick={logout}
            className="mt-5 rounded-full border border-line px-6 py-2 text-sm transition-colors hover:bg-ivory"
          >
            Log out
          </button>
        </div>

        <Link
          href="/shop"
          className="mt-6 inline-block rounded-full bg-ember px-6 py-3 text-white transition-colors hover:bg-amber"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-serif text-4xl">
        {mode === 'login' ? 'Login' : 'Create account'}
      </h1>
      <p className="mt-2 text-muted">
        {mode === 'login'
          ? 'Welcome back to Driftline.'
          : 'Join the drift — accounts are stored locally in this prototype.'}
      </p>

      <form onSubmit={submit} className="mt-8 space-y-4">
        {mode === 'register' && (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            required
            className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
          />
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
          className="w-full rounded-lg border border-line bg-white px-4 py-3 text-sm outline-none focus:border-ember"
        />
        {error && <p className="text-sm text-ember">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-full bg-ember py-3 text-white transition-colors hover:bg-amber disabled:opacity-60"
        >
          {busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register'}
        </button>
      </form>

      <button
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setError('');
        }}
        className="mt-4 text-sm text-muted hover:text-ink"
      >
        {mode === 'login'
          ? 'Need an account? Register'
          : 'Have an account? Login'}
      </button>
    </div>
  );
}
