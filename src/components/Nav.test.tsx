import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  categoryNavigation,
  primaryNavigation,
} from '@/lib/data/navigation';
import { useAuth } from '@/lib/store/auth';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { Nav } from './Nav';

const route = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
}));

describe('Nav', () => {
  let desktopListener: ((event: MediaQueryListEvent) => void) | undefined;

  beforeEach(() => {
    route.pathname = '/';
    useCart.setState({ items: [] });
    useAuth.setState({ user: null });
    useUI.setState({ cartOpen: false });
    document.body.style.overflow = '';
    delete document.body.dataset.driftlineOverlayLock;
    delete document.body.dataset.driftlineOriginalOverflow;
    desktopListener = undefined;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (
        _type: string,
        listener: (event: MediaQueryListEvent) => void
      ) => {
        desktopListener = listener;
      },
      removeEventListener: (
        _type: string,
        listener: (event: MediaQueryListEvent) => void
      ) => {
        if (desktopListener === listener) desktopListener = undefined;
      },
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it('reserves the full commerce-header height on every route', () => {
    const { rerender } = render(<Nav />);

    expect(screen.getByRole('banner')).toHaveClass('fixed', 'shadow-lg');
    expect(screen.getByTestId('nav-spacer')).toHaveClass('h-[138px]');

    route.pathname = '/shop';
    rerender(<Nav />);

    expect(screen.getByRole('banner')).toHaveClass('fixed', 'shadow-lg');
    expect(screen.getByTestId('nav-spacer')).toHaveClass('h-[138px]');
  });

  it('shows the home link, approved navigation, and named commerce actions', () => {
    useCart.setState({
      items: [
        {
          productId: 'tackle-tote',
          title: 'Tackle Tote',
          price: 148,
          image: '/images/driftline/products/tackle-tote.webp',
          qty: 2,
          variant: 'Riverbed',
        },
      ],
    });

    render(<Nav />);

    expect(
      screen.getByRole('link', { name: 'GERANO PRIME home' })
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Search products' })).toHaveAttribute(
      'href',
      '/shop'
    );
    expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute(
      'href',
      '/account'
    );
    expect(screen.getByRole('button', { name: 'Cart, 2 items' })).toBeVisible();

    for (const item of primaryNavigation) {
      expect(
        screen.getAllByRole('link', { name: item.label }).length
      ).toBeGreaterThan(0);
    }
    for (const item of categoryNavigation) {
      expect(
        screen.getAllByRole('link', { name: item.label }).length
      ).toBeGreaterThan(0);
    }
  });

  it('opens an accessible mobile dialog and focuses its close button', async () => {
    const user = userEvent.setup();
    render(<Nav />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));

    expect(
      screen.getByRole('dialog', { name: 'Navigation menu' })
    ).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveFocus();
  });

  it('closes on Escape and restores focus to the menu trigger', async () => {
    const user = userEvent.setup();
    render(<Nav />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    await user.click(trigger);
    await user.keyboard('{Escape}');

    await waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Navigation menu' })
      ).not.toBeInTheDocument()
    );
    expect(trigger).toHaveFocus();
  });

  it('cycles keyboard focus inside the open navigation dialog', async () => {
    const user = userEvent.setup();
    render(<Nav />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const close = screen.getByRole('button', { name: 'Close menu' });
    const dialog = screen.getByRole('dialog', { name: 'Navigation menu' });
    const account = within(dialog).getByRole('link', { name: 'Login' });

    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(account).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
  });

  it('locks body scrolling while open and restores it after close and unmount', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'scroll';
    const { unmount } = render(<Nav />);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(document.body.style.overflow).toBe('scroll');

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    unmount();
    expect(document.body.style.overflow).toBe('scroll');
  });

  it('closes the mobile menu when the viewport enters the desktop breakpoint', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    render(<Nav />);
    const trigger = screen.getByRole('button', { name: 'Open menu' });

    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible();
    expect(document.body.style.overflow).toBe('hidden');

    act(() => {
      desktopListener?.({ matches: true } as MediaQueryListEvent);
    });

    expect(
      screen.queryByRole('dialog', { name: 'Navigation menu' })
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('auto');
    expect(trigger).toHaveFocus();
    expect(desktopListener).toBeUndefined();
  });
});
