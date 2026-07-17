import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { brandImages, catalogImages } from '@/lib/data/brand';
import { allProducts } from '@/lib/data/products';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { ProductView } from './ProductView';

const ink = allProducts.find(
  (product) => product.id === 'line-wraps-pro-ink'
)!;
const moss = allProducts.find(
  (product) => product.id === 'line-wraps-pro-moss'
)!;

describe('ProductView', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useUI.setState({ cartOpen: false });
    window.localStorage.clear();
  });

  it('selects a sellable color SKU and adds it with the active local image', async () => {
    const user = userEvent.setup();
    render(<ProductView product={ink} related={[]} />);

    expect(screen.getByRole('img', { name: /Line Wraps Pro in Ink/ })).toHaveAttribute(
      'src',
      catalogImages['line-storage']
    );
    await user.click(screen.getByRole('button', { name: 'Moss' }));
    await user.click(screen.getByRole('button', { name: 'Show product view 2' }));
    await user.click(screen.getByRole('button', { name: /increase quantity/i }));
    await user.click(screen.getByRole('button', { name: 'Add to cart' }));

    expect(useCart.getState().items).toEqual([
      {
        productId: moss.id,
        title: moss.title,
        price: moss.price,
        image: brandImages.featured,
        qty: 2,
        variant: 'Moss',
      },
    ]);
    expect(useUI.getState().cartOpen).toBe(true);
  });
});
