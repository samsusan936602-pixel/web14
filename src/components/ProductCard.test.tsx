import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { catalogImages } from '@/lib/data/brand';
import { allProducts } from '@/lib/data/products';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { ProductCard } from './ProductCard';

const ink = allProducts.find(
  (product) => product.id === 'line-wraps-pro-ink'
)!;
const moss = allProducts.find(
  (product) => product.id === 'line-wraps-pro-moss'
)!;

describe('ProductCard', () => {
  beforeEach(() => {
    useCart.setState({ items: [] });
    useUI.setState({ cartOpen: false });
    window.localStorage.clear();
  });

  it('renders the selected SKU with local catalog imagery and product details', () => {
    render(<ProductCard product={ink} variants={[ink, moss]} priority />);

    const image = screen.getByRole('img', { name: 'Line Wraps Pro in Ink' });
    expect(image).toHaveAttribute('src', catalogImages['line-storage']);
    expect(image.getAttribute('src')).not.toContain('data:image/svg+xml');
    expect(
      screen.getByRole('link', { name: /Line Wraps Pro in Ink/i })
    ).toHaveAttribute('href', '/product/line-wraps-pro-ink');
    expect(screen.getByText('Line Wraps Pro')).toBeInTheDocument();
    expect(screen.getByText('Ink', { selector: '[data-active-color]' })).toBeInTheDocument();
    expect(screen.getByText('$38.00')).toBeInTheDocument();
    expect(screen.getByText('4.8')).toBeInTheDocument();
  });

  it('switches the visible color, product link, and quick-add target accessibly', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={ink} variants={[ink, moss]} />);

    const inkControl = screen.getByRole('button', { name: 'Select Ink' });
    const mossControl = screen.getByRole('button', { name: 'Select Moss' });
    expect(inkControl).toHaveAttribute('aria-pressed', 'true');
    expect(mossControl).toHaveAttribute('aria-pressed', 'false');

    await user.click(mossControl);

    expect(mossControl).toHaveAttribute('aria-pressed', 'true');
    expect(inkControl).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByRole('link', { name: /Line Wraps Pro in Moss/i })
    ).toHaveAttribute('href', '/product/line-wraps-pro-moss');
    expect(screen.getByText('Moss', { selector: '[data-active-color]' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Quick add Line Wraps Pro in Moss to cart',
      })
    ).toBeInTheDocument();
  });

  it('adds the exact selected SKU to the real cart and opens it', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={ink} variants={[ink, moss]} />);

    await user.click(screen.getByRole('button', { name: 'Select Moss' }));
    await user.click(
      screen.getByRole('button', {
        name: 'Quick add Line Wraps Pro in Moss to cart',
      })
    );

    expect(useCart.getState().items).toEqual([
      {
        productId: moss.id,
        title: moss.title,
        price: moss.price,
        image: catalogImages[moss.category],
        qty: 1,
        variant: 'Moss',
      },
    ]);
    expect(useUI.getState().cartOpen).toBe(true);
  });

  it('does not render a generic full-width add-to-cart action', () => {
    render(<ProductCard product={ink} variants={[ink, moss]} />);

    expect(
      screen.queryByRole('button', { name: /^Add to cart$/i })
    ).not.toBeInTheDocument();
  });

  it('resets selection when the product group changes', async () => {
    const user = userEvent.setup();
    const amber = allProducts.find(
      (product) => product.id === 'braid-wraps-amber'
    )!;
    const braidInk = allProducts.find(
      (product) => product.id === 'braid-wraps-ink'
    )!;
    const { rerender } = render(
      <ProductCard product={ink} variants={[ink, moss]} />
    );
    await user.click(screen.getByRole('button', { name: 'Select Moss' }));

    rerender(
      <ProductCard product={braidInk} variants={[braidInk, amber]} />
    );

    expect(
      screen.getByRole('link', { name: /Braid Wraps in Ink/i })
    ).toHaveAttribute('href', '/product/braid-wraps-ink');
    expect(screen.getByRole('button', { name: 'Select Ink' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
