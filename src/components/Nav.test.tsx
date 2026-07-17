import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { primaryNavigation } from '@/lib/data/brand';
import { useAuth } from '@/lib/store/auth';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { Nav } from './Nav';

vi.mock('next/navigation', () => ({
  usePathname: () => '/',
}));

describe('Nav', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useAuth.setState({ user: null });
    useUI.setState({ cartOpen: false });
    document.body.style.overflow = '';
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
      screen.getByRole('link', { name: 'Driftline home' })
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute(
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
});
