'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
  activeCount: number;
  onClear: () => void;
  children: ReactNode;
  resultLabel?: string;
  onApply?: () => void;
}

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
const filterLockOwner = 'filters';

function acquireBodyLock() {
  if (document.body.dataset.driftlineOverlayLock) return false;
  document.body.dataset.driftlineOriginalOverflow =
    document.body.style.overflow;
  document.body.dataset.driftlineOverlayLock = filterLockOwner;
  document.body.style.overflow = 'hidden';
  return true;
}

function releaseBodyLock() {
  if (document.body.dataset.driftlineOverlayLock !== filterLockOwner) return;
  document.body.style.overflow =
    document.body.dataset.driftlineOriginalOverflow ?? '';
  delete document.body.dataset.driftlineOverlayLock;
  delete document.body.dataset.driftlineOriginalOverflow;
}

export function FilterDrawer({
  open,
  onClose,
  activeCount,
  onClear,
  children,
  resultLabel = 'Apply',
  onApply,
}: FilterDrawerProps) {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const ownsBodyLock = acquireBodyLock();
    closeButtonRef.current?.focus();
    const desktopQuery = window.matchMedia('(min-width: 768px)');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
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
      if (event.matches) onCloseRef.current();
    };

    document.addEventListener('keydown', onKeyDown);
    desktopQuery.addEventListener('change', onDesktopChange);
    if (desktopQuery.matches) onCloseRef.current();

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      desktopQuery.removeEventListener('change', onDesktopChange);
      if (ownsBodyLock) releaseBodyLock();
      restoreFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] md:hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-ink/65"
        onMouseDown={onClose}
      />
      <aside
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="filter-drawer-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-ivory text-ink shadow-2xl"
      >
        <header className="flex min-h-20 items-center justify-between border-b border-line px-5">
          <div>
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-label text-ember">
              <SlidersHorizontal
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={1.6}
              />
              Refine
            </p>
            <h2 id="filter-drawer-title" className="mt-1 font-serif text-2xl">
              Filters
            </h2>
            <p className="mt-1 text-xs text-muted" aria-live="polite">
              {activeCount} active {activeCount === 1 ? 'filter' : 'filters'}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close filters"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center border border-line transition-colors hover:border-ember hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
          >
            <X aria-hidden="true" className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-6">{children}</div>

        <footer className="grid grid-cols-2 gap-3 border-t border-line bg-bone px-5 py-5">
          <button
            type="button"
            onClick={onClear}
            className="min-h-11 border border-line px-4 text-sm font-semibold transition-colors hover:border-ember hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            Clear filters
          </button>
          <button
            type="button"
            onClick={() => {
              onApply?.();
              onClose();
            }}
            className="min-h-11 bg-ember px-4 text-sm font-semibold text-white transition-colors hover:bg-amber focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
          >
            {resultLabel}
          </button>
        </footer>
      </aside>
    </div>
  );
}
