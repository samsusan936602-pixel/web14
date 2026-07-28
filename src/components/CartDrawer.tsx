'use client';

import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { IconButton } from '@/components/IconButton';
import { formatUSD } from '@/lib/format';
import { cartSubtotal, useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

const focusableSelector =
  'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const cartLockOwner = 'cart';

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

export function CartDrawer() {
  const items = useCart((state) => state.items);
  const setQty = useCart((state) => state.setQty);
  const remove = useCart((state) => state.remove);
  const open = useUI((state) => state.cartOpen);
  const setCart = useUI((state) => state.setCart);
  const subtotal = cartSubtotal(items);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    lockBodyScroll(cartLockOwner);
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setCart(false);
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

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockBodyScroll(cartLockOwner);
      restoreFocusRef.current?.focus();
    };
  }, [open, setCart]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            aria-hidden="true"
            className="fixed inset-0 z-[60] bg-ink/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => setCart(false)}
          />
          <motion.aside
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="fixed right-0 top-0 z-[70] flex h-full w-full max-w-md flex-col bg-ivory text-ink shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            transition={{ type: 'tween', duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex min-h-20 items-center justify-between border-b border-line px-5 sm:px-7">
              <div>
                <p className="eyebrow text-ember">Field provisions</p>
                <h2 id="cart-drawer-title" className="mt-1 font-serif text-2xl">
                  Your cart
                </h2>
              </div>
              <IconButton
                ref={closeButtonRef}
                label="Close cart"
                onClick={() => setCart(false)}
                className="text-ink"
              >
                <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
              </IconButton>
            </div>

            <div className="flex-1 overflow-y-auto px-5 sm:px-7">
              {items.length === 0 ? (
                <div className="flex min-h-full flex-col items-center justify-center py-16 text-center">
                  <ShoppingBagMark />
                  <h3 className="mt-7 font-serif text-2xl">Your cart is empty.</h3>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-muted">
                    Find considered gear made for long days beside moving water.
                  </p>
                  <Link
                    href="/shop"
                    onClick={() => setCart(false)}
                    className="mt-7 inline-flex min-h-11 items-center rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-amber"
                  >
                    Shop all gear
                  </Link>
                </div>
              ) : (
                <ul aria-label="Cart items" className="divide-y divide-line">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variant ?? 'default'}`}
                      className="grid grid-cols-[5rem_1fr] gap-4 py-6"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.title}
                        className="h-24 w-20 bg-bone object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-serif text-lg leading-tight">
                              {item.title}
                            </h3>
                            {item.variant && (
                              <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                                {item.variant}
                              </p>
                            )}
                          </div>
                          <p className="shrink-0 text-sm font-semibold">
                            {formatUSD(item.price * item.qty)}
                          </p>
                        </div>
                        <div className="mt-5 flex items-center">
                          <button
                            type="button"
                            aria-label={`Decrease quantity for ${item.title}`}
                            onClick={() =>
                              setQty(
                                item.productId,
                                item.qty - 1,
                                item.variant
                              )
                            }
                            className="inline-flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-ember hover:text-ember"
                          >
                            <Minus
                              aria-hidden="true"
                              className="h-4 w-4"
                              strokeWidth={1.6}
                            />
                          </button>
                          <span
                            aria-label={`Quantity for ${item.title}`}
                            className="inline-flex h-11 min-w-10 items-center justify-center border-y border-line text-sm"
                          >
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase quantity for ${item.title}`}
                            onClick={() =>
                              setQty(
                                item.productId,
                                item.qty + 1,
                                item.variant
                              )
                            }
                            className="inline-flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-ember hover:text-ember"
                          >
                            <Plus
                              aria-hidden="true"
                              className="h-4 w-4"
                              strokeWidth={1.6}
                            />
                          </button>
                          <button
                            type="button"
                            aria-label={`Remove ${item.title}`}
                            onClick={() =>
                              remove(item.productId, item.variant)
                            }
                            className="ml-auto min-h-11 text-xs font-semibold uppercase tracking-wider text-muted underline-offset-4 hover:text-ember hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-line bg-bone px-5 py-5 sm:px-7">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-semibold">Subtotal</span>
                  <span className="font-serif text-2xl">{formatUSD(subtotal)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Shipping and taxes calculated at checkout.
                </p>
                <Link
                  href="/checkout"
                  onClick={() => setCart(false)}
                  className="mt-5 flex min-h-12 items-center justify-center rounded-full bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-amber"
                >
                  Checkout
                </Link>
                <Link
                  href="/cart"
                  onClick={() => setCart(false)}
                  className="mt-2 flex min-h-11 items-center justify-center text-sm font-semibold underline-offset-4 hover:text-ember hover:underline"
                >
                  View cart
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function ShoppingBagMark() {
  return (
    <div
      aria-hidden="true"
      className="flex h-16 w-16 items-center justify-center rounded-full border border-line text-ember"
    >
      <ShoppingBag className="h-6 w-6" strokeWidth={1.5} />
    </div>
  );
}
