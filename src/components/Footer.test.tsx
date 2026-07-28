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

  it('discloses the DBA, legal entity, address, and support channels', () => {
    render(<Footer />);

    expect(
      screen.getByRole('link', { name: 'GERANO PRIME home' })
    ).toBeVisible();
    expect(screen.getByText('GERANO VELTIS LLC')).toBeVisible();
    expect(
      screen.getByText('Doing business as GERANO PRIME')
    ).toBeVisible();
    expect(
      screen.getByText(
        '102 S 200 E, Suite 136, Salt Lake City, UT 84111'
      )
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'support@geranoprime.com' })
    ).toHaveAttribute('href', 'mailto:support@geranoprime.com');
    expect(
      screen.getByRole('link', { name: '+1 (332) 265-8883' })
    ).toHaveAttribute('href', 'tel:+13322658883');
    expect(screen.getByText(/© 2026 GERANO PRIME/i)).toBeVisible();
  });

  it('uses the compact policy footer without unsupported claims', () => {
    route.pathname = '/privacy';
    render(<Footer />);

    expect(screen.queryByText(/designed and tested/i)).not.toBeInTheDocument();
    expect(screen.getByText(/© 2026 GERANO PRIME/i)).toBeVisible();
  });
});
