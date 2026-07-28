import { StrictMode } from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { allProducts } from '@/lib/data/products';
import { featuredProductSlugs } from '@/lib/data/brand';
import { pickProductsBySlug } from '@/lib/data/catalog';
import { api } from '@/lib/api/client';
import HomePage from './page';

class TestIntersectionObserver implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly thresholds = [0];
  disconnect() {}
  observe() {}
  takeRecords() {
    return [];
  }
  unobserve() {}
}

vi.stubGlobal('IntersectionObserver', TestIntersectionObserver);

vi.mock('@/lib/api/client', () => ({
  api: {
    getProducts: vi.fn(),
  },
}));

const getProductsMock = vi.mocked(api.getProducts);
const featuredProducts = pickProductsBySlug(
  allProducts,
  featuredProductSlugs
);

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return { promise, resolve, reject };
}

describe('HomePage', () => {
  beforeEach(() => {
    getProductsMock.mockReset();
  });

  it('renders the approved hero content and actions immediately', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    render(<HomePage />);

    expect(screen.getByText('140 products · 7 focused categories')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Put every piece in its place.',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Fishing storage, tools, waterproof gear, and compact electronics selected for a more deliberate kit.'
      )
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Shop all gear' })).toHaveAttribute(
      'href',
      '/shop'
    );
    expect(screen.getByRole('link', { name: 'Our story' })).toHaveAttribute(
      'href',
      '/about'
    );
  });

  it('removes the old generic homepage sections', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    render(<HomePage />);

    expect(screen.queryByText('Shop by category')).not.toBeInTheDocument();
    expect(screen.queryByText('From the water')).not.toBeInTheDocument();
    expect(screen.queryByText('Join the drift')).not.toBeInTheDocument();
  });

  it('renders the compact field proof row inside the hero', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    const { container } = render(<HomePage />);
    const heroRegion = screen.getByRole('region', {
      name: 'Put every piece in its place.',
    });

    expect(
      within(heroRegion).getByText('Authentic photography')
    ).toBeInTheDocument();
    expect(
      within(heroRegion).getByText('Manufacturer details')
    ).toBeInTheDocument();
    expect(
      within(heroRegion).getByText('7-day return requests')
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll('[data-hero-proof-item] svg')
    ).toHaveLength(3);
  });

  it('renders the approved bestsellers once the catalog loads', async () => {
    getProductsMock.mockResolvedValue(allProducts);

    render(<HomePage />);

    const bestsellers = await screen.findByRole('region', {
      name: 'Bestsellers',
    });
    await waitFor(
      () =>
        expect(
          within(bestsellers)
            .getAllByRole('link')
            .filter((link) => link.getAttribute('href')?.startsWith('/product/'))
        ).toHaveLength(3),
      { timeout: 10000 }
    );
    const productLinks = within(bestsellers)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/product/'));

    expect(getProductsMock).toHaveBeenCalledWith({ sort: 'rating' });
    expect(productLinks).toHaveLength(3);
    expect(productLinks.map((link) => link.textContent)).toEqual(
      featuredProducts.map((product) =>
        expect.stringContaining(product.title)
      )
    );
    expect(productLinks.map((link) => link.getAttribute('href'))).toEqual(
      featuredProducts.map((product) => `/product/${product.id}`)
    );
    for (const product of featuredProducts) {
      expect(
        within(bestsellers).getByText(
          new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
          }).format(product.price)
        )
      ).toBeInTheDocument();
    }
    productLinks.forEach((link) => {
      expect(link.querySelector('[data-product-media]')).toHaveClass(
        'aspect-square'
      );
      expect(link.querySelectorAll('[data-product-text-row]')).toHaveLength(3);
    });
  });

  it('renders the approved featured collection and journal hierarchy', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    render(<HomePage />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Organized for the moments that stay with you.',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Notes from the water.' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /read (our story|the journal)/i })
    ).toHaveAttribute('href', '/about');
  });

  it('uses three stable loading placeholders without announcing products', () => {
    getProductsMock.mockReturnValue(new Promise(() => {}));

    const { container } = render(<HomePage />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading bestsellers'
    );
    const skeletons = container.querySelectorAll('[data-product-skeleton]');
    expect(skeletons).toHaveLength(3);
    expect(
      container.querySelectorAll('[data-product-skeleton][aria-hidden="true"]')
    ).toHaveLength(3);
    skeletons.forEach((skeleton) => {
      expect(skeleton.querySelector('[data-product-media]')).toHaveClass(
        'aspect-square'
      );
      expect(
        skeleton.querySelectorAll('[data-product-text-row]')
      ).toHaveLength(3);
    });
    expect(
      screen.queryByRole('link', {
        name: new RegExp(featuredProducts.map((product) => product.title).join('|')),
      })
    ).not.toBeInTheDocument();
  });

  it('offers retry after an API failure and can recover', async () => {
    const user = userEvent.setup();
    getProductsMock
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(allProducts);

    render(<HomePage />);

    expect(
      await screen.findByText('We could not load the top-rated products.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByRole('link', {
        name: new RegExp(featuredProducts[0].title),
      })
    ).toHaveAttribute('href', `/product/${featuredProducts[0].id}`);
  });

  it('ignores an older StrictMode request that resolves after the current request', async () => {
    const olderRequest = deferred<typeof allProducts>();
    const newerRequest = deferred<typeof allProducts>();
    getProductsMock
      .mockReturnValueOnce(olderRequest.promise)
      .mockReturnValueOnce(newerRequest.promise);

    render(
      <StrictMode>
        <HomePage />
      </StrictMode>
    );

    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    await act(async () => {
      newerRequest.resolve(allProducts);
      await newerRequest.promise;
    });
    expect(
      await screen.findByRole('link', {
        name: new RegExp(featuredProducts[0].title),
      })
    ).toHaveAttribute('href', `/product/${featuredProducts[0].id}`);

    await act(async () => {
      olderRequest.resolve([]);
      await olderRequest.promise;
    });

    expect(
      screen.getByRole('link', {
        name: new RegExp(featuredProducts[0].title),
      })
    ).toHaveAttribute('href', `/product/${featuredProducts[0].id}`);
    expect(
      screen.queryByText('The featured selection is temporarily unavailable.')
    ).not.toBeInTheDocument();
  });

  it('does not consume or report errors from a catalog result after unmount', async () => {
    const request = deferred<typeof allProducts>();
    const catalogRead = vi.fn();
    const lateProducts = new Proxy([] as typeof allProducts, {
      get(target, property, receiver) {
        if (property === Symbol.iterator) catalogRead();
        return Reflect.get(target, property, receiver);
      },
    });
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    getProductsMock.mockReturnValue(request.promise);

    const { unmount } = render(<HomePage />);
    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(1));
    unmount();

    try {
      await act(async () => {
        request.resolve(lateProducts);
        await request.promise;
        await Promise.resolve();
      });

      expect(catalogRead).not.toHaveBeenCalled();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('offers a useful collection action when no products are available', async () => {
    getProductsMock.mockResolvedValue([]);

    render(<HomePage />);

    expect(
      await screen.findByText('The featured selection is temporarily unavailable.')
    ).toBeInTheDocument();
    const bestsellers = screen.getByRole('region', { name: 'Bestsellers' });
    expect(
      within(bestsellers).getByRole('link', { name: 'Shop the collection' })
    ).toHaveAttribute('href', '/shop');
  });
});
