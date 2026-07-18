import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCart } from '@/lib/store/cart';
import CheckoutPage from './page';

describe('CheckoutPage', () => {
  beforeEach(() => {
    useCart.setState({
      items: [
        {
          productId: 'test-product',
          title: 'Waterproof Tackle Box',
          price: 59.99,
          image: '/images/driftline/products/verified/test/01-packshot.webp',
          qty: 1,
          variant: 'Standard',
        },
      ],
    });
  });

  it('shows a production-safe unavailable state without collecting payment data', () => {
    render(<CheckoutPage />);

    expect(
      screen.getByRole('heading', {
        name: 'Online checkout is temporarily unavailable.',
      })
    ).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.queryByText(/\b(?:preview|prototype|mock)\b/i)).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Return to cart' })).toHaveAttribute(
      'href',
      '/cart'
    );
  });
});
