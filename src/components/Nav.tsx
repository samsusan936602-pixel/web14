'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useCart, cartCount } from '@/lib/store/cart';
import { useAuth } from '@/lib/store/auth';
import { useUI } from '@/lib/store/ui';

export function Nav() {
  const items = useCart((s) => s.items);
  const count = cartCount(items);
  const user = useAuth((s) => s.user);
  const setCart = useUI((s) => s.setCart);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-300 ${
        scrolled ? 'bg-ink/90 backdrop-blur' : 'bg-ink'
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-bone">
        <Link href="/" className="font-serif text-xl tracking-wide">
          DRIFTLINE
        </Link>
        <div className="hidden gap-7 text-sm md:flex">
          <Link href="/shop" className="transition-colors hover:text-ember">
            Shop
          </Link>
          <Link href="/about" className="transition-colors hover:text-ember">
            Story
          </Link>
          <Link href="/account" className="transition-colors hover:text-ember">
            {user ? 'Account' : 'Login'}
          </Link>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCart(true)}
            className="rounded-full bg-ember px-3 py-1 text-sm text-white transition-colors hover:bg-amber"
          >
            Cart{count > 0 && <span className="ml-1 font-semibold">{count}</span>}
          </button>
          <button
            className="text-bone md:hidden"
            onClick={() => setMenu(!menu)}
            aria-label="Menu"
          >
            ☰
          </button>
        </div>
      </nav>
      {menu && (
        <div className="flex flex-col gap-2 border-t border-white/10 px-4 py-3 text-sm text-bone md:hidden">
          <Link href="/shop" onClick={() => setMenu(false)}>
            Shop
          </Link>
          <Link href="/about" onClick={() => setMenu(false)}>
            Story
          </Link>
          <Link href="/account" onClick={() => setMenu(false)}>
            {user ? 'Account' : 'Login'}
          </Link>
        </div>
      )}
    </header>
  );
}
