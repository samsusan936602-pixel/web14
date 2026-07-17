import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api/client';
import { allProducts } from '@/lib/data/products';
import ShopPage from './page';

const navigation = vi.hoisted(() => ({
  query: '',
  push: vi.fn(),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: navigation.push }),
  useSearchParams: () => new URLSearchParams(navigation.query),
}));

vi.mock('@/lib/api/client', () => ({
  api: {
    getProducts: vi.fn(),
  },
}));

const getProductsMock = vi.mocked(api.getProducts);

function installMatchMedia() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      media: '(min-width: 768px)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))
  );
}

describe('ShopPage', () => {
  beforeEach(() => {
    navigation.query = '';
    navigation.push.mockReset();
    getProductsMock.mockReset();
    installMatchMedia();
  });

  it('groups the complete 52-SKU catalog into 26 two-color gear systems', async () => {
    getProductsMock.mockResolvedValue(allProducts);

    render(<ShopPage />);

    expect(await screen.findByText('26 gear systems')).toBeInTheDocument();
    expect(screen.getByText('52 variants')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(26);
    expect(screen.getAllByRole('button', { name: /^Select / })).toHaveLength(52);
    expect(screen.getAllByText('Line Wraps Pro')).toHaveLength(1);
    expect(getProductsMock).toHaveBeenCalledWith({
      category: undefined,
      sort: 'featured',
      tag: undefined,
      search: undefined,
      max: 160,
    });
  });

  it('parses category, sort, tag, search, and a safe numeric maximum from the URL', async () => {
    navigation.query = 'cat=tools&sort=rating&tag=tools&q=plier&max=72';
    getProductsMock.mockResolvedValue(
      allProducts.filter((product) => product.id.startsWith('plier-combo'))
    );

    render(<ShopPage />);

    await screen.findByText('1 gear system');
    expect(screen.queryByText('2 variants')).not.toBeInTheDocument();
    expect(getProductsMock).toHaveBeenCalledWith({
      category: 'tools',
      sort: 'rating',
      tag: 'tools',
      search: 'plier',
      max: 72,
    });
  });

  it('falls back to the default maximum when the URL value is invalid', async () => {
    navigation.query = 'max=not-a-number';
    getProductsMock.mockResolvedValue([]);

    render(<ShopPage />);

    await screen.findByText(/No gear systems match/i);
    expect(getProductsMock).toHaveBeenCalledWith(
      expect.objectContaining({ max: 160 })
    );
  });

  it('updates URL queries from category, tag, price, sort, and debounced search controls', async () => {
    const user = userEvent.setup();
    getProductsMock.mockResolvedValue(allProducts);
    render(<ShopPage />);
    await screen.findByText('26 gear systems');
    const filters = screen.getByRole('complementary', {
      name: 'Catalog filters',
    });

    await user.click(within(filters).getByRole('button', { name: 'Tools' }));
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?cat=tools');

    await user.click(
      within(filters).getByRole('button', { name: 'Filter by waterproof' })
    );
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?tag=waterproof');

    fireEvent.change(within(filters).getByLabelText('Maximum price'), {
      target: { value: '95' },
    });
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?max=95');

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Sort products' }),
      'rating'
    );
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?sort=rating');

    await user.type(
      screen.getByRole('searchbox', { name: 'Search gear' }),
      'fly'
    );
    await waitFor(
      () => expect(navigation.push).toHaveBeenLastCalledWith('/shop?q=fly'),
      { timeout: 1000 }
    );
  });

  it('shows active filters, removes them individually, and clears without a trailing query', async () => {
    navigation.query = 'cat=tools&sort=rating&tag=tools&q=plier&max=72';
    getProductsMock.mockResolvedValue([]);
    const user = userEvent.setup();

    render(<ShopPage />);
    await screen.findByText(/No gear systems match/i);

    expect(screen.getByText('5 active filters')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove category Tools' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Remove search plier' })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Remove category Tools' })
    );
    expect(navigation.push).toHaveBeenLastCalledWith(
      '/shop?sort=rating&tag=tools&q=plier&max=72'
    );

    await user.click(screen.getByRole('button', { name: 'Clear all filters' }));
    expect(navigation.push).toHaveBeenLastCalledWith('/shop');
  });

  it('uses stable catalog-tile skeleton geometry while loading', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    const { container } = render(<ShopPage />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading gear');
    const grid = container.querySelector('[data-catalog-grid]');
    expect(grid).toHaveClass('md:grid-cols-2', 'lg:grid-cols-3');
    const skeletons = container.querySelectorAll('[data-product-skeleton]');
    expect(skeletons).toHaveLength(9);
    skeletons.forEach((skeleton) => {
      expect(skeleton.querySelector('[data-product-media]')).toHaveClass(
        'aspect-[4/5]'
      );
    });
  });

  it('offers a concise retry state after failure and can recover', async () => {
    const user = userEvent.setup();
    getProductsMock
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(allProducts);

    render(<ShopPage />);

    expect(
      await screen.findByText('We couldn’t load the gear.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('26 gear systems')).toBeInTheDocument();
  });

  it('offers a reset action for empty results', async () => {
    navigation.query = 'q=nonexistent';
    getProductsMock.mockResolvedValue([]);
    const user = userEvent.setup();

    render(<ShopPage />);

    expect(
      await screen.findByText('No gear systems match those filters.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(navigation.push).toHaveBeenLastCalledWith('/shop');
  });

  it('opens the mobile filter dialog while retaining semantic desktop controls', async () => {
    getProductsMock.mockResolvedValue(allProducts);
    const user = userEvent.setup();
    render(<ShopPage />);
    await screen.findByText('26 gear systems');

    expect(
      screen.getByRole('complementary', { name: 'Catalog filters' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Sort products' })
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Open filters' }));
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
  });
});
