import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { allProducts } from '@/lib/data/products';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { ProductCard } from './ProductCard';

const product = allProducts[0];

describe('ProductCard', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useUI.setState({ cartOpen: false });
    window.localStorage.clear();
  });

  it('renders exact local product photography and traceable product details', () => {
    render(<ProductCard product={product} priority />);

    expect(screen.getByRole('img', { name: product.title })).toHaveAttribute(
      'src',
      product.images[0]
    );
    expect(
      screen.getAllByRole('link', { name: product.title })[0]
    ).toHaveAttribute('href', `/product/${product.id}`);
    expect(screen.getByText(product.attributes.Brand)).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
  });

  it('adds the exact real product to cart', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={product} />);
    await user.click(
      screen.getByRole('button', { name: `Quick add ${product.title} to cart` })
    );

    expect(useCart.getState().items[0]).toEqual(
      expect.objectContaining({
        productId: product.id,
        image: product.images[0],
        qty: 1,
      })
    );
    expect(useUI.getState().cartOpen).toBe(true);
  });
});
