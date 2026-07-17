import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { CartDrawer } from './CartDrawer';
import { Nav } from './Nav';

vi.mock('next/navigation', () => ({
  usePathname: () => '/shop',
}));

const item = {
  productId: 'tackle-tote',
  title: 'Tackle Tote',
  price: 148,
  image: '/images/driftline/products/tackle-tote.webp',
  qty: 2,
  variant: 'Riverbed',
};

describe('CartDrawer', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useUI.setState({ cartOpen: false });
    document.body.style.overflow = '';
    delete document.body.dataset.driftlineOverlayLock;
    delete document.body.dataset.driftlineOriginalOverflow;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it('presents a named modal with item details, subtotal, and checkout', async () => {
    useCart.setState({ items: [item] });
    useUI.getState().setCart(true);
    render(<CartDrawer />);

    const dialog = await screen.findByRole('dialog', { name: 'Your cart' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(within(dialog).getByRole('img', { name: item.title })).toHaveAttribute(
      'src',
      item.image
    );
    expect(within(dialog).getByText(item.variant)).toBeVisible();
    expect(within(dialog).getAllByText('$296.00')).toHaveLength(2);
    expect(within(dialog).getByText('Subtotal')).toBeVisible();
    expect(within(dialog).getByRole('link', { name: 'Checkout' })).toHaveAttribute(
      'href',
      '/checkout'
    );
    expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus();
  });

  it('closes on Escape and restores focus to the Nav cart trigger', async () => {
    const user = userEvent.setup();
    useCart.setState({ items: [item] });
    render(
      <>
        <Nav />
        <CartDrawer />
      </>
    );
    const trigger = screen.getByRole('button', { name: 'Cart, 2 items' });

    await user.click(trigger);
    expect(await screen.findByRole('dialog', { name: 'Your cart' })).toBeVisible();
    await user.keyboard('{Escape}');

    expect(
      screen.queryByRole('dialog', { name: 'Your cart' })
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
  });

  it('cycles focus within the drawer', async () => {
    const user = userEvent.setup();
    useCart.setState({ items: [item] });
    useUI.getState().setCart(true);
    render(<CartDrawer />);

    const close = await screen.findByRole('button', { name: 'Close cart' });
    const viewCart = screen.getByRole('link', { name: 'View cart' });

    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(viewCart).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
  });

  it('keeps readable 44px quantity controls and existing quantity/remove behavior', async () => {
    const user = userEvent.setup();
    useCart.setState({ items: [item] });
    useUI.getState().setCart(true);
    render(<CartDrawer />);

    const decrease = await screen.findByRole('button', {
      name: `Decrease quantity for ${item.title}`,
    });
    const increase = screen.getByRole('button', {
      name: `Increase quantity for ${item.title}`,
    });
    expect(decrease).toHaveClass('h-11', 'w-11');
    expect(increase).toHaveClass('h-11', 'w-11');

    await user.click(increase);
    expect(useCart.getState().items[0].qty).toBe(3);
    await user.click(decrease);
    expect(useCart.getState().items[0].qty).toBe(2);
    await user.click(screen.getByRole('button', { name: `Remove ${item.title}` }));
    expect(useCart.getState().items).toHaveLength(0);
  });

  it('locks body scroll while open and restores it after close and unmount', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'auto';
    useUI.getState().setCart(true);
    const { unmount } = render(<CartDrawer />);

    await screen.findByRole('dialog', { name: 'Your cart' });
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(document.body.style.overflow).toBe('auto');

    useUI.getState().setCart(true);
    await screen.findByRole('dialog', { name: 'Your cart' });
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('keeps the empty state readable with a way back to the shop', async () => {
    useUI.getState().setCart(true);
    render(<CartDrawer />);

    const dialog = await screen.findByRole('dialog', { name: 'Your cart' });
    expect(within(dialog).getByText('Your cart is empty.')).toBeVisible();
    expect(within(dialog).getByRole('link', { name: 'Shop all gear' })).toHaveAttribute(
      'href',
      '/shop'
    );
  });

  it('hands off atomically from the mobile menu to the cart without stale locks', async () => {
    const user = userEvent.setup();
    document.body.style.overflow = 'scroll';
    render(
      <>
        <Nav />
        <CartDrawer />
      </>
    );
    const menuTrigger = screen.getByRole('button', { name: 'Open menu' });

    await user.click(menuTrigger);
    expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible();

    act(() => useUI.getState().setCart(true));

    expect(
      screen.queryByRole('dialog', { name: 'Navigation menu' })
    ).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Close cart' })).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');
    expect(
      screen.queryByRole('dialog', { name: 'Your cart' })
    ).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('scroll');
    expect(menuTrigger).toHaveFocus();
  });
});
