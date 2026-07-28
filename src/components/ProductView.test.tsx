import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { allProducts } from '@/lib/data/products';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { ProductView } from './ProductView';

const product = allProducts.find((item) => item.images.length >= 2)!;

describe('ProductView', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useUI.setState({ cartOpen: false });
    window.localStorage.clear();
  });

  it('uses the real product gallery and adds the selected image', async () => {
    const user = userEvent.setup();
    render(<ProductView product={product} related={[]} />);

    expect(screen.getByRole('img', { name: `${product.title}, view 1` })).toHaveAttribute(
      'src',
      product.images[0]
    );
    await user.click(screen.getByRole('button', { name: 'Show product view 2' }));
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(useCart.getState().items[0]).toEqual(
      expect.objectContaining({
        productId: product.id,
        image: product.images[1],
        qty: 2,
      })
    );
  });
});
