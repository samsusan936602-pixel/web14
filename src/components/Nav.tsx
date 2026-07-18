'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CategoryNav } from '@/components/CategoryNav';
import { CommerceNotice } from '@/components/CommerceNotice';
import { IconButton } from '@/components/IconButton';
import {
  categoryNavigation,
  primaryNavigation,
} from '@/lib/data/navigation';
import { useAuth } from '@/lib/store/auth';
import { cartCount, useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

const focusableSelector =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const navLockOwner = 'navigation';

function lockBodyScroll(owner: string) {
  if (!document.body.dataset.driftlineOverlayLock) {
    document.body.dataset.driftlineOriginalOverflow =
      document.body.style.overflow;
  }
  document.body.dataset.driftlineOverlayLock = owner;
  document.body.style.overflow = 'hidden';
}

function unlockBodyScroll(owner: string) {
  if (document.body.dataset.driftlineOverlayLock !== owner) return;
  document.body.style.overflow =
    document.body.dataset.driftlineOriginalOverflow ?? '';
  delete document.body.dataset.driftlineOverlayLock;
  delete document.body.dataset.driftlineOriginalOverflow;
}

export function Nav() {
  const pathname = usePathname();
  const items = useCart((state) => state.items);
  const count = cartCount(items);
  const user = useAuth((state) => state.user);
  const setCart = useUI((state) => state.setCart);
  const cartOpen = useUI((state) => state.cartOpen);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const cartOpenRef = useRef(cartOpen);
  cartOpenRef.current = cartOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    lockBodyScroll(navLockOwner);
    closeButtonRef.current?.focus();
    const desktopQuery = window.matchMedia('(min-width: 1024px)');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMenuOpen(false);
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(focusableSelector)
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMenuOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    desktopQuery.addEventListener('change', onDesktopChange);
    if (desktopQuery.matches) setMenuOpen(false);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktopQuery.removeEventListener('change', onDesktopChange);
      unlockBodyScroll(navLockOwner);
      if (!cartOpenRef.current) menuTriggerRef.current?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!cartOpen || !menuOpen) return;
    menuTriggerRef.current?.focus();
    setMenuOpen(false);
  }, [cartOpen, menuOpen]);

  const homeOverlay = pathname === '/' && !scrolled;
  const accountLabel = user ? 'Account' : 'Login';
  const cartLabel = `Cart, ${count} ${count === 1 ? 'item' : 'items'}`;
  const iconLinkClasses =
    'inline-flex h-11 w-11 items-center justify-center rounded-full border border-current/20 transition-colors duration-300 ease-cinematic hover:border-ember hover:bg-ember hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember';

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 text-bone transition-shadow duration-300 ${
          homeOverlay ? '' : 'shadow-lg'
        }`}
      >
        <CommerceNotice />
        <nav
          aria-label="Primary navigation"
          className={`transition-colors duration-300 ${
            homeOverlay
              ? 'bg-gradient-to-b from-ink/80 to-ink/45 backdrop-blur-sm'
              : 'bg-ink/95 backdrop-blur-md'
          }`}
        >
          <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-5 px-5 sm:px-8">
            <Link
              href="/"
              aria-label="Driftline home"
              className="font-serif text-xl tracking-[0.16em] sm:text-2xl"
            >
              DRIFTLINE
            </Link>

            <div className="hidden items-center gap-7 lg:flex">
              {primaryNavigation.map((item) => (
                <Link
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  className="text-xs font-semibold uppercase tracking-[0.14em] transition-colors hover:text-amber"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              <Link
                href="/shop"
                aria-label="Search products"
                className={iconLinkClasses}
              >
                <Search
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.6}
                />
              </Link>
              <Link
                href="/account"
                aria-label={accountLabel}
                className={`${iconLinkClasses} hidden sm:inline-flex`}
              >
                <UserRound
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.6}
                />
              </Link>
              <IconButton
                label={cartLabel}
                onClick={() => setCart(true)}
                className="relative border-current/20"
              >
                <ShoppingBag
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.6}
                />
                {count > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -right-1 -top-1 flex min-h-5 min-w-5 items-center justify-center rounded-full bg-ember px-1 text-[10px] font-bold text-white"
                  >
                    {count}
                  </span>
                )}
              </IconButton>
              <IconButton
                ref={menuTriggerRef}
                label="Open menu"
                onClick={() => {
                  setCart(false);
                  setMenuOpen(true);
                }}
                aria-haspopup="dialog"
                aria-expanded={menuOpen && !cartOpen}
                className="lg:hidden"
              >
                <Menu aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
              </IconButton>
            </div>
          </div>
        </nav>
        <CategoryNav />

        {menuOpen && !cartOpen && (
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="navigation-menu-title"
            className="fixed inset-0 z-[80] flex min-h-dvh flex-col overflow-y-auto bg-ink px-5 pb-10 text-bone sm:px-8 lg:hidden"
          >
            <div className="flex min-h-20 items-center justify-between border-b border-white/15">
              <p
                id="navigation-menu-title"
                className="font-serif text-xl tracking-[0.16em]"
              >
                Navigation menu
              </p>
              <IconButton
                ref={closeButtonRef}
                label="Close menu"
                onClick={() => setMenuOpen(false)}
              >
                <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
              </IconButton>
            </div>
            <div className="flex flex-1 flex-col justify-center">
              {primaryNavigation.map((item, index) => (
                <Link
                  key={`${item.label}-${item.href}`}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-white/15 py-5 font-serif text-3xl transition-colors hover:text-amber sm:text-5xl"
                >
                  <span
                    aria-hidden="true"
                    className="mr-5 align-middle font-sans text-xs text-ember"
                  >
                    0{index + 1}
                  </span>
                  {item.label}
                </Link>
              ))}
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-amber">
                Shop by category
              </p>
              <div className="grid grid-cols-2 gap-x-5">
                {categoryNavigation.map((item) => (
                  <Link
                    key={item.slug}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-white/15 py-3 text-sm font-semibold transition-colors hover:text-amber"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <Link
                href="/account"
                onClick={() => setMenuOpen(false)}
                className="border-b border-white/15 py-5 font-serif text-3xl transition-colors hover:text-amber sm:text-5xl"
              >
                <span
                  aria-hidden="true"
                  className="mr-5 align-middle font-sans text-xs text-ember"
                >
                  05
                </span>
                {accountLabel}
              </Link>
            </div>
          </div>
        )}
      </header>
      {pathname !== '/' && (
        <div data-testid="nav-spacer" aria-hidden="true" className="h-[138px]" />
      )}
    </>
  );
}
