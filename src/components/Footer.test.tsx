import { render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { categoryNavigation } from '@/lib/data/navigation';
import { Footer } from './Footer';

const route = vi.hoisted(() => ({ pathname: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => route.pathname,
}));

describe('Footer', () => {
  beforeEach(() => {
    route.pathname = '/';
  });

  it('links every category and every support policy', () => {
    render(<Footer />);

    const shop = screen.getByRole('navigation', { name: 'Footer shop links' });
    for (const item of categoryNavigation) {
      expect(
        within(shop).getByRole('link', { name: item.label })
      ).toHaveAttribute('href', item.href);
    }

    for (const label of [
      'Shipping policy',
      'Returns & refunds',
      'Privacy policy',
      'Terms of service',
      'Cookie notice',
      'Accessibility',
      'Contact us',
    ]) {
      expect(screen.getByRole('link', { name: label })).toBeVisible();
    }
  });

  it('describes payment marks as non-guaranteed options', () => {
    render(<Footer />);

    expect(
      screen.getByRole('heading', { name: 'Payment options' })
    ).toBeVisible();
    expect(
      screen.getByText(/available methods are confirmed during checkout/i)
    ).toBeVisible();
    expect(
      screen.getByText(/Visa, Mastercard, American Express, PayPal/i)
    ).toHaveClass('sr-only');
  });

  it('uses the compact policy footer without unsupported claims', () => {
    route.pathname = '/privacy';
    render(<Footer />);

    expect(screen.queryByText(/designed and tested/i)).not.toBeInTheDocument();
    expect(screen.getByText(/© 2026 Driftline/i)).toBeVisible();
  });
});
