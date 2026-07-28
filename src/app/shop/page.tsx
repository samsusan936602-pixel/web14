'use client';

import {
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterDrawer } from '@/components/FilterDrawer';
import { ProductCard } from '@/components/ProductCard';
import { api } from '@/lib/api/client';
import type { Product, ProductQuery } from '@/lib/api/types';
import { groupCatalogProducts } from '@/lib/data/catalog';
import { allProducts, categories } from '@/lib/data/products';
import { formatUSD } from '@/lib/format';

const tags = [
  'waterproof',
  'storage',
  'tools',
  'lures',
  'hooks',
  'bag',
  'electronics',
] as const;
const defaultMax =
  Math.ceil(Math.max(...allProducts.map((product) => product.price)) / 10) * 10;
const catalogGridClasses =
  'grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

type SortOption = NonNullable<ProductQuery['sort']>;
const sortOptions: readonly SortOption[] = [
  'featured',
  'price-asc',
  'price-desc',
  'rating',
];

function parseMax(value: string | null) {
  if (!value) return defaultMax;
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) return defaultMax;
  return Math.min(defaultMax, Math.max(10, parsed));
}

function parseSort(value: string | null): SortOption {
  return sortOptions.includes(value as SortOption)
    ? (value as SortOption)
    : 'featured';
}

function ShopInner() {
  const params = useSearchParams();
  const router = useRouter();
  const push = router.push;
  const paramsString = params.toString();
  const cat = params.get('cat') || '';
  const sort = parseSort(params.get('sort'));
  const tag = params.get('tag') || '';
  const searchParam = params.get('q') || '';
  const max = parseMax(params.get('max'));

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [search, setSearch] = useState(searchParam);
  const [desktopMaxDraft, setDesktopMaxDraft] = useState(max);
  const [mobileMaxDraft, setMobileMaxDraft] = useState(max);
  const [filterOpen, setFilterOpen] = useState(false);
  const requestGeneration = useRef(0);
  const mounted = useRef(false);
  const queryDraft = useRef(new URLSearchParams(paramsString));
  const observedParams = useRef(paramsString);
  const pendingQuery = useRef<string | null>(null);

  if (observedParams.current !== paramsString) {
    observedParams.current = paramsString;
    if (
      pendingQuery.current === null ||
      pendingQuery.current === paramsString
    ) {
      queryDraft.current = new URLSearchParams(paramsString);
      if (pendingQuery.current === paramsString) pendingQuery.current = null;
    }
  }

  const setQuery = useCallback(
    (key: string, value: string) => {
      const next = new URLSearchParams(queryDraft.current.toString());
      if (
        !value ||
        (key === 'sort' && value === 'featured') ||
        (key === 'max' && Number(value) === defaultMax)
      ) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      const query = next.toString();
      queryDraft.current = next;
      pendingQuery.current = query;
      push(query ? `/shop?${query}` : '/shop');
    },
    [push]
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setDesktopMaxDraft(defaultMax);
    setMobileMaxDraft(defaultMax);
    queryDraft.current = new URLSearchParams();
    pendingQuery.current = '';
    push('/shop');
  }, [push]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => {
    setSearch(searchParam);
  }, [searchParam]);

  useEffect(() => {
    setDesktopMaxDraft(max);
    setMobileMaxDraft(max);
  }, [max]);

  useEffect(() => {
    if (search === searchParam) return;
    const timeout = window.setTimeout(() => {
      setQuery('q', search.trim());
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [search, searchParam, setQuery]);

  useEffect(() => {
    if (desktopMaxDraft === max) return;
    const timeout = window.setTimeout(() => {
      setQuery('max', String(desktopMaxDraft));
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [desktopMaxDraft, max, setQuery]);

  useEffect(() => {
    const generation = ++requestGeneration.current;
    let active = true;
    setLoading(true);
    setError(false);

    api
      .getProducts({
        category: cat || undefined,
        sort,
        tag: tag || undefined,
        search: searchParam || undefined,
        max,
      })
      .then((list) => {
        if (!active || !mounted.current || generation !== requestGeneration.current) {
          return;
        }
        setProducts(list);
        setLoading(false);
      })
      .catch(() => {
        if (!active || !mounted.current || generation !== requestGeneration.current) {
          return;
        }
        setProducts([]);
        setError(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [cat, max, retryKey, searchParam, sort, tag]);

  const groups = useMemo(() => groupCatalogProducts(products), [products]);
  const activeCategory = categories.find((category) => category.slug === cat);
  const activeFilters = [
    cat && {
      key: 'cat',
      label: activeCategory?.name ?? cat,
      removeLabel: `Remove category ${activeCategory?.name ?? cat}`,
    },
    tag && {
      key: 'tag',
      label: tag,
      removeLabel: `Remove attribute ${tag}`,
    },
    searchParam && {
      key: 'q',
      label: `“${searchParam}”`,
      removeLabel: `Remove search ${searchParam}`,
    },
    max !== defaultMax && {
      key: 'max',
      label: `Under ${formatUSD(max)}`,
      removeLabel: `Remove maximum price ${formatUSD(max)}`,
    },
    sort !== 'featured' && {
      key: 'sort',
      label:
        sort === 'rating'
          ? 'Top rated'
          : sort === 'price-asc'
            ? 'Price: low to high'
            : 'Price: high to low',
      removeLabel: 'Remove sort',
    },
  ].filter(Boolean) as { key: string; label: string; removeLabel: string }[];
  const allView = activeFilters.length === 0;
  const countLabel = `${groups.length} gear ${
    groups.length === 1 ? 'system' : 'systems'
  }`;
  const variantLabel = `${products.length} ${
    products.length === 1 ? 'variant' : 'variants'
  }`;

  const filters = (
    idPrefix: string,
    priceValue: number,
    onPriceChange: (value: number) => void
  ) => (
    <FilterControls
      idPrefix={idPrefix}
      cat={cat}
      tag={tag}
      priceValue={priceValue}
      onPriceChange={onPriceChange}
      setQuery={setQuery}
    />
  );

  return (
    <div className="bg-ivory text-ink">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-11">
        <header className="border-b border-line pb-7">
          <p className="text-xs font-semibold uppercase tracking-label text-ember">
            Field catalog
          </p>
          <div className="mt-3 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="font-serif text-4xl sm:text-5xl">
                {activeCategory?.name ?? 'Shop all gear'}
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
                Purpose-built storage and tools for ordered days on the water.
              </p>
            </div>
            {!loading && !error && (
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <span className="font-semibold text-ink">{countLabel}</span>
                {allView && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{variantLabel}</span>
                  </>
                )}
              </p>
            )}
          </div>
        </header>

        <div className="mt-6 flex flex-col gap-4 border-b border-line pb-6 md:flex-row md:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search gear</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              strokeWidth={1.6}
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search gear"
              className="min-h-11 w-full border border-line bg-bone pl-11 pr-4 text-sm outline-none transition-colors focus:border-ember focus:ring-1 focus:ring-ember"
            />
          </label>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open filters"
              aria-haspopup="dialog"
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen(true)}
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 border border-line px-4 text-sm font-semibold md:hidden"
            >
              <SlidersHorizontal
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={1.6}
              />
              Filters
              {activeFilters.length > 0 && (
                <span className="text-ember">({activeFilters.length})</span>
              )}
            </button>
            <label className="flex min-h-11 items-center gap-2 border border-line bg-bone px-3 text-sm">
              <span className="text-muted">Sort</span>
              <select
                aria-label="Sort products"
                value={sort}
                onChange={(event) => setQuery('sort', event.target.value)}
                className="min-h-10 bg-transparent font-semibold outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </label>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <section
            aria-label="Active filters"
            className="flex flex-wrap items-center gap-2 border-b border-line py-4"
          >
            <p className="mr-1 text-xs font-semibold uppercase tracking-label text-muted">
              {activeFilters.length} active{' '}
              {activeFilters.length === 1 ? 'filter' : 'filters'}
            </p>
            {activeFilters.map((filter) => (
              <button
                key={filter.key}
                type="button"
                aria-label={filter.removeLabel}
                onClick={() => setQuery(filter.key, '')}
                className="inline-flex min-h-11 items-center gap-2 border border-line px-3 text-xs font-semibold capitalize transition-colors hover:border-ember hover:text-ember"
              >
                {filter.label}
                <X aria-hidden="true" className="h-3.5 w-3.5" strokeWidth={1.6} />
              </button>
            ))}
            <button
              type="button"
              aria-label="Clear all filters"
              onClick={resetFilters}
              className="min-h-11 px-2 text-xs font-semibold underline underline-offset-4 hover:text-ember"
            >
              Clear all
            </button>
          </section>
        )}

        <div className="mt-8 grid gap-8 md:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10">
          <aside
            aria-label="Catalog filters"
            className="hidden border-r border-line pr-6 md:block"
          >
            {filters('desktop', desktopMaxDraft, setDesktopMaxDraft)}
          </aside>

          <section aria-label="Catalog results" className="min-w-0">
            {loading ? (
              <CatalogSkeleton />
            ) : error ? (
              <div className="border-y border-line py-16 text-center">
                <h2 className="font-serif text-2xl">We couldn’t load the gear.</h2>
                <p className="mt-2 text-sm text-muted">
                  Check your connection and try again.
                </p>
                <button
                  type="button"
                  onClick={() => setRetryKey((value) => value + 1)}
                  className="mt-6 min-h-11 bg-ember px-6 text-sm font-semibold text-white hover:bg-amber"
                >
                  Retry
                </button>
              </div>
            ) : groups.length === 0 ? (
              <div className="border-y border-line py-16 text-center">
                <h2 className="font-serif text-2xl">
                  No gear systems match those filters.
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Broaden the search or return to the full field catalog.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 min-h-11 border border-ink px-6 text-sm font-semibold hover:border-ember hover:text-ember"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div data-catalog-grid className={catalogGridClasses}>
                {groups.map((group, index) => (
                  <ProductCard
                    key={group.slug}
                    product={group.primary}
                    variants={group.variants}
                    priority={index < 3}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      <FilterDrawer
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        activeCount={activeFilters.length}
        onClear={resetFilters}
        onApply={() => {
          if (mobileMaxDraft !== max) {
            setQuery('max', String(mobileMaxDraft));
          }
        }}
        resultLabel={
          loading ? 'View results' : `View ${groups.length} ${groups.length === 1 ? 'result' : 'results'}`
        }
      >
        {filters('mobile', mobileMaxDraft, setMobileMaxDraft)}
      </FilterDrawer>
    </div>
  );
}

function FilterControls({
  idPrefix,
  cat,
  tag,
  priceValue,
  onPriceChange,
  setQuery,
}: {
  idPrefix: string;
  cat: string;
  tag: string;
  priceValue: number;
  onPriceChange: (value: number) => void;
  setQuery: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-label">
          Category
        </legend>
        <div className="mt-3 space-y-1">
          <button
            type="button"
            aria-pressed={!cat}
            onClick={() => setQuery('cat', '')}
            className={`min-h-11 w-full border-b border-line text-left text-sm transition-colors ${
              !cat ? 'font-semibold text-ember' : 'text-muted hover:text-ink'
            }`}
          >
            All gear
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              aria-pressed={cat === category.slug}
              onClick={() => setQuery('cat', category.slug)}
              className={`min-h-11 w-full border-b border-line text-left text-sm transition-colors ${
                cat === category.slug
                  ? 'font-semibold text-ember'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-semibold uppercase tracking-label">
          Attributes
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {tags.map((attribute) => (
            <button
              key={attribute}
              type="button"
              aria-label={`Filter by ${attribute}`}
              aria-pressed={tag === attribute}
              onClick={() => setQuery('tag', tag === attribute ? '' : attribute)}
              className={`min-h-11 border px-3 text-xs font-semibold capitalize transition-colors ${
                tag === attribute
                  ? 'border-ink bg-ink text-bone'
                  : 'border-line text-muted hover:border-ember hover:text-ink'
              }`}
            >
              {attribute}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor={`${idPrefix}-maximum-price`}
          className="flex items-baseline justify-between gap-3 text-xs font-semibold uppercase tracking-label"
        >
          Price
          <span className="font-sans text-xs normal-case tracking-normal text-muted">
            Up to {formatUSD(priceValue)}
          </span>
        </label>
        <input
          id={`${idPrefix}-maximum-price`}
          aria-label="Maximum price"
          type="range"
          min={10}
          max={defaultMax}
          step={5}
          value={priceValue}
          onChange={(event) => onPriceChange(Number(event.target.value))}
          className="mt-4 min-h-11 w-full accent-ember"
        />
      </div>
    </div>
  );
}

function CatalogSkeleton() {
  return (
    <div role="status" aria-label="Loading gear">
      <span className="sr-only">Loading gear</span>
      <div data-catalog-grid aria-hidden="true" className={catalogGridClasses}>
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={index} data-product-skeleton className="border-b border-line pb-5">
            <div data-product-media className="aspect-[4/5] animate-pulse bg-bone" />
            <div className="mt-4 h-5 w-2/3 animate-pulse bg-line" />
            <div className="mt-2 h-3 w-1/3 animate-pulse bg-line" />
            <div className="mt-4 h-11 w-full animate-pulse bg-bone" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-5 py-16 text-sm text-muted">
          Loading gear
        </div>
      }
    >
      <ShopInner />
    </Suspense>
  );
}
