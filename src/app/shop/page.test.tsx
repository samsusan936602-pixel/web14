import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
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
const sampleProducts = allProducts.slice(0, 3);
const catalogMax = Math.ceil(
  Math.max(...allProducts.map((product) => product.price)) / 10
) * 10;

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

  it('renders real products as distinct gear systems', async () => {
    getProductsMock.mockResolvedValue(sampleProducts);

    render(<ShopPage />);

    expect(await screen.findByText('3 gear systems')).toBeInTheDocument();
    expect(screen.getByText('3 variants')).toBeInTheDocument();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.queryAllByRole('button', { name: /^Select / })).toHaveLength(0);
    expect(getProductsMock).toHaveBeenCalledWith({
      category: undefined,
      sort: 'featured',
      tag: undefined,
      search: undefined,
      max: catalogMax,
    });
  }, 15000);

  it('parses category, sort, tag, search, and a safe numeric maximum from the URL', async () => {
    navigation.query = 'cat=tools&sort=rating&tag=tools&q=plier&max=72';
    getProductsMock.mockResolvedValue(
      allProducts.filter((product) => product.category === 'tools').slice(0, 1)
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
      expect.objectContaining({ max: catalogMax })
    );
  });

  it('falls back to featured when the URL sort value is not supported', async () => {
    navigation.query = 'sort=unexpected';
    getProductsMock.mockResolvedValue([]);

    render(<ShopPage />);

    await screen.findByText(/No gear systems match/i);
    expect(getProductsMock).toHaveBeenCalledWith(
      expect.objectContaining({ sort: 'featured' })
    );
    expect(
      screen.getByRole('combobox', { name: 'Sort products' })
    ).toHaveValue('featured');
  });

  it('updates URL queries from category, tag, price, sort, and debounced search controls', async () => {
    const user = userEvent.setup();
    getProductsMock.mockResolvedValue(sampleProducts);
    render(<ShopPage />);
    await screen.findByText('3 gear systems');
    const filters = screen.getByRole('complementary', {
      name: 'Catalog filters',
    });

    await user.click(within(filters).getByRole('button', { name: 'Tools' }));
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?cat=tools');

    await user.click(
      within(filters).getByRole('button', { name: 'Filter by waterproof' })
    );
    expect(navigation.push).toHaveBeenLastCalledWith(
      '/shop?cat=tools&tag=waterproof'
    );

    fireEvent.change(within(filters).getByLabelText('Maximum price'), {
      target: { value: '95' },
    });
    await waitFor(() =>
      expect(navigation.push).toHaveBeenLastCalledWith(
        '/shop?cat=tools&tag=waterproof&max=95'
      )
    );

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Sort products' }),
      'rating'
    );
    expect(navigation.push).toHaveBeenLastCalledWith(
      '/shop?cat=tools&tag=waterproof&max=95&sort=rating'
    );

    await user.type(
      screen.getByRole('searchbox', { name: 'Search gear' }),
      'fly'
    );
    await waitFor(
      () =>
        expect(navigation.push).toHaveBeenLastCalledWith(
          '/shop?cat=tools&tag=waterproof&max=95&sort=rating&q=fly'
        ),
      { timeout: 1000 }
    );
  }, 15000);

  it('composes rapid category, tag, and debounced search updates atomically', async () => {
    const user = userEvent.setup();
    getProductsMock.mockResolvedValue(sampleProducts);
    render(<ShopPage />);
    await screen.findByText('3 gear systems');
    const filters = screen.getByRole('complementary', {
      name: 'Catalog filters',
    });

    await user.click(within(filters).getByRole('button', { name: 'Tools' }));
    await user.click(
      within(filters).getByRole('button', { name: 'Filter by waterproof' })
    );

    expect(navigation.push).toHaveBeenNthCalledWith(1, '/shop?cat=tools');
    expect(navigation.push).toHaveBeenNthCalledWith(
      2,
      '/shop?cat=tools&tag=waterproof'
    );

    await user.type(
      screen.getByRole('searchbox', { name: 'Search gear' }),
      'fly'
    );
    await waitFor(
      () =>
        expect(navigation.push).toHaveBeenLastCalledWith(
          '/shop?cat=tools&tag=waterproof&q=fly'
        ),
      { timeout: 1000 }
    );
  });

  it('debounces desktop price changes into one final navigation and API refresh', async () => {
    getProductsMock.mockResolvedValue(sampleProducts);
    navigation.push.mockImplementation((url: string) => {
      navigation.query = url.split('?')[1] ?? '';
    });
    const { rerender } = render(<ShopPage />);
    await screen.findByText('3 gear systems');
    const price = within(
      screen.getByRole('complementary', { name: 'Catalog filters' })
    ).getByLabelText('Maximum price');

    vi.useFakeTimers();
    try {
      fireEvent.change(price, { target: { value: '120' } });
      fireEvent.change(price, { target: { value: '105' } });
      fireEvent.change(price, { target: { value: '95' } });

      expect(navigation.push).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(249));
      expect(navigation.push).not.toHaveBeenCalled();
      act(() => vi.advanceTimersByTime(1));
      expect(navigation.push).toHaveBeenCalledTimes(1);
      expect(navigation.push).toHaveBeenLastCalledWith('/shop?max=95');
    } finally {
      vi.useRealTimers();
    }

    rerender(<ShopPage />);
    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    expect(getProductsMock).toHaveBeenLastCalledWith(
      expect.objectContaining({ max: 95 })
    );
  });

  it('commits a mobile price draft only when viewing results', async () => {
    const user = userEvent.setup();
    getProductsMock.mockResolvedValue(sampleProducts);
    render(<ShopPage />);
    await screen.findByText('3 gear systems');
    await user.click(screen.getByRole('button', { name: 'Open filters' }));
    const drawer = screen.getByRole('dialog', { name: 'Filters' });

    fireEvent.change(within(drawer).getByLabelText('Maximum price'), {
      target: { value: '95' },
    });
    expect(navigation.push).not.toHaveBeenCalled();

    await user.click(
      within(drawer).getByRole('button', { name: 'View 3 results' })
    );
    expect(navigation.push).toHaveBeenCalledOnce();
    expect(navigation.push).toHaveBeenLastCalledWith('/shop?max=95');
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
    expect(grid).toHaveClass(
      'sm:grid-cols-2',
      'lg:grid-cols-3',
      'xl:grid-cols-4'
    );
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
      .mockResolvedValueOnce(sampleProducts);

    render(<ShopPage />);

    expect(
      await screen.findByText('We couldn’t load the gear.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    expect(await screen.findByText('3 gear systems')).toBeInTheDocument();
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
    getProductsMock.mockResolvedValue(sampleProducts);
    const user = userEvent.setup();
    render(<ShopPage />);
    await screen.findByText('3 gear systems');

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
