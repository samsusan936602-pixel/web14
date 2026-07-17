import { StrictMode } from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { allProducts } from '@/lib/data/products';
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

    expect(screen.getByText('Colorado · Field tested')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Built for the hours no one sees.',
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Disciplined organization. Trusted materials. More time on the water that matters.'
      )
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Explore the collection' })
    ).toHaveAttribute('href', '/shop');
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
      name: 'Built for the hours no one sees.',
    });

    expect(within(heroRegion).getByText('Colorado')).toBeInTheDocument();
    expect(within(heroRegion).getByText('Field tested')).toBeInTheDocument();
    expect(within(heroRegion).getByText('Lifetime repair')).toBeInTheDocument();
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
    const productLinks = within(bestsellers)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/product/'));

    expect(getProductsMock).toHaveBeenCalledWith({ sort: 'rating' });
    expect(productLinks).toHaveLength(3);
    expect(productLinks.map((link) => link.textContent)).toEqual([
      expect.stringContaining('Tackle Tote'),
      expect.stringContaining('Fly Box Classic'),
      expect.stringContaining('Line Wraps Pro'),
    ]);
    expect(productLinks.map((link) => link.getAttribute('href'))).toEqual([
      '/product/tackle-tote-moss',
      '/product/fly-box-classic-ink',
      '/product/line-wraps-pro-moss',
    ]);
    expect(within(bestsellers).getByText('$89.00')).toBeInTheDocument();
    expect(within(bestsellers).getByText('$34.00')).toBeInTheDocument();
    expect(within(bestsellers).getByText('$38.00')).toBeInTheDocument();
    expect(
      productLinks.map((link) =>
        within(link).getByText(/^(Moss|Ink)$/).textContent
      )
    ).toEqual(['Moss', 'Ink', 'Moss']);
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
      screen.queryByRole('link', { name: /Tackle Tote|Fly Box|Line Wraps/i })
    ).not.toBeInTheDocument();
  });

  it('offers retry after an API failure and can recover', async () => {
    const user = userEvent.setup();
    getProductsMock
      .mockRejectedValueOnce(new Error('network unavailable'))
      .mockResolvedValueOnce(allProducts);

    render(<HomePage />);

    expect(
      await screen.findByText('We couldn’t load the bestsellers.')
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    await waitFor(() => expect(getProductsMock).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByRole('link', { name: /Tackle Tote/ })
    ).toHaveAttribute('href', '/product/tackle-tote-moss');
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
      await screen.findByRole('link', { name: /Tackle Tote/ })
    ).toHaveAttribute('href', '/product/tackle-tote-moss');

    await act(async () => {
      olderRequest.resolve([]);
      await olderRequest.promise;
    });

    expect(
      screen.getByRole('link', { name: /Tackle Tote/ })
    ).toHaveAttribute('href', '/product/tackle-tote-moss');
    expect(
      screen.queryByText('The field selection is being restocked.')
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
      await screen.findByText('The field selection is being restocked.')
    ).toBeInTheDocument();
    const bestsellers = screen.getByRole('region', { name: 'Bestsellers' });
    expect(
      within(bestsellers).getByRole('link', { name: 'Shop the collection' })
    ).toHaveAttribute('href', '/shop');
  });
});
