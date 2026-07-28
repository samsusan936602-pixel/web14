import { useState } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FilterDrawer } from './FilterDrawer';

type ChangeListener = (event: MediaQueryListEvent) => void;

function installMatchMedia(initialMatches = false) {
  const listeners = new Set<ChangeListener>();
  const mediaQuery = {
    matches: initialMatches,
    media: '(min-width: 768px)',
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.add(listener);
    }),
    removeEventListener: vi.fn((_type: string, listener: ChangeListener) => {
      listeners.delete(listener);
    }),
    dispatchEvent: vi.fn(),
  } as unknown as MediaQueryList;
  vi.stubGlobal('matchMedia', vi.fn(() => mediaQuery));

  return {
    mediaQuery,
    crossToDesktop() {
      Object.defineProperty(mediaQuery, 'matches', {
        configurable: true,
        value: true,
      });
      listeners.forEach((listener) =>
        listener({ matches: true } as MediaQueryListEvent)
      );
    },
  };
}

function DrawerHarness({
  activeCount = 2,
  onClear = vi.fn(),
  onApply = vi.fn(),
}: {
  activeCount?: number;
  onClear?: () => void;
  onApply?: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open filters
      </button>
      <FilterDrawer
        open={open}
        onClose={() => setOpen(false)}
        activeCount={activeCount}
        onClear={onClear}
        onApply={onApply}
        resultLabel="View 12 results"
      >
        <label>
          Search filters
          <input />
        </label>
      </FilterDrawer>
    </>
  );
}

describe('FilterDrawer', () => {
  beforeEach(() => {
    installMatchMedia();
    document.body.style.overflow = '';
    delete document.body.dataset.driftlineOverlayLock;
    delete document.body.dataset.driftlineOriginalOverflow;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('does not leave a dialog mounted while closed', () => {
    render(
      <FilterDrawer
        open={false}
        onClose={vi.fn()}
        activeCount={0}
        onClear={vi.fn()}
      >
        <p>Filter controls</p>
      </FilterDrawer>
    );

    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
  });

  it('renders a named modal with its active count and Lucide controls', () => {
    const { container } = render(
      <FilterDrawer
        open
        onClose={vi.fn()}
        activeCount={3}
        onClear={vi.fn()}
        resultLabel="View results"
      >
        <p>Filter controls</p>
      </FilterDrawer>
    );

    expect(screen.getByRole('dialog', { name: 'Filters' })).toHaveAttribute(
      'aria-modal',
      'true'
    );
    expect(screen.getByText('3 active filters')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close filters' })).toHaveFocus();
    expect(container.querySelector('.lucide-x')).toBeInTheDocument();
    expect(
      container.querySelector('.lucide-sliders-horizontal')
    ).toBeInTheDocument();
    expect(container.querySelectorAll('svg')).toHaveLength(2);
  });

  it('closes on Escape, restores trigger focus, and releases its body lock', async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);
    const trigger = screen.getByRole('button', { name: 'Open filters' });
    trigger.focus();

    await user.click(trigger);
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.body.dataset.driftlineOverlayLock).toBe('filters');

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('traps forward and reverse Tab navigation within the drawer', async () => {
    const user = userEvent.setup();
    render(<DrawerHarness />);
    await user.click(screen.getByRole('button', { name: 'Open filters' }));

    const close = screen.getByRole('button', { name: 'Close filters' });
    const apply = screen.getByRole('button', { name: 'View 12 results' });
    apply.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();

    close.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(apply).toHaveFocus();
  });

  it('closes atomically when crossing to desktop', async () => {
    const media = installMatchMedia();
    const user = userEvent.setup();
    render(<DrawerHarness />);
    await user.click(screen.getByRole('button', { name: 'Open filters' }));

    act(() => media.crossToDesktop());

    expect(screen.queryByRole('dialog', { name: 'Filters' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });

  it('invokes clear and apply callbacks', async () => {
    const onClear = vi.fn();
    const onApply = vi.fn();
    const user = userEvent.setup();
    render(<DrawerHarness onClear={onClear} onApply={onApply} />);
    await user.click(screen.getByRole('button', { name: 'Open filters' }));

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    await user.click(screen.getByRole('button', { name: 'View 12 results' }));

    expect(onClear).toHaveBeenCalledOnce();
    expect(onApply).toHaveBeenCalledOnce();
  });

  it('does not steal or release another overlay body-lock owner', () => {
    document.body.dataset.driftlineOverlayLock = 'cart';
    document.body.dataset.driftlineOriginalOverflow = 'scroll';
    document.body.style.overflow = 'hidden';

    const { unmount } = render(
      <FilterDrawer
        open
        onClose={vi.fn()}
        activeCount={0}
        onClear={vi.fn()}
      >
        <p>Filter controls</p>
      </FilterDrawer>
    );
    unmount();

    expect(document.body.dataset.driftlineOverlayLock).toBe('cart');
    expect(document.body.dataset.driftlineOriginalOverflow).toBe('scroll');
    expect(document.body.style.overflow).toBe('hidden');
  });
});
