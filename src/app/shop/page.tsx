'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api/client';
import { categories } from '@/lib/data/products';
import { Product } from '@/lib/api/types';
import { ProductCard } from '@/components/ProductCard';
import { formatUSD } from '@/lib/format';

const tags = ['waterproof', 'storage', 'tools', 'lures', 'hooks', 'bag', 'electronics'];

function ShopInner() {
  const params = useSearchParams();
  const router = useRouter();
  const cat = params.get('cat') || '';
  const sort = params.get('sort') || 'featured';
  const tag = params.get('tag') || '';
  const searchParam = params.get('q') || '';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParam);

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .getProducts({
          category: cat || undefined,
          sort: (sort as any) || undefined,
          tag: tag || undefined,
          search: search || undefined,
          max: 160,
        })
        .then((list) => {
          setProducts(list);
          setLoading(false);
        });
    }, 150);
    return () => clearTimeout(t);
  }, [cat, sort, tag, search]);

  const setQuery = (key: string, value: string) => {
    const sp = new URLSearchParams(params.toString());
    if (value) sp.set(key, value);
    else sp.delete(key);
    router.push(`/shop?${sp.toString()}`);
  };

  const activeCat = categories.find((c) => c.slug === cat);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-serif text-4xl">{activeCat ? activeCat.name : 'Shop All'}</h1>
      <p className="mt-1 text-muted">
        {products.length} product{products.length === 1 ? '' : 's'} · storage,
        organization & tools
      </p>

      <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]">
        {/* Filters */}
        <aside className="space-y-6">
          <div>
            <div className="mb-2 text-sm font-semibold">Category</div>
            <ul className="space-y-1 text-sm">
              <li>
                <button
                  onClick={() => setQuery('cat', '')}
                  className={`block w-full text-left ${!cat ? 'text-ember' : 'text-muted hover:text-ink'}`}
                >
                  All
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <button
                    onClick={() => setQuery('cat', c.slug)}
                    className={`block w-full text-left ${cat === c.slug ? 'text-ember' : 'text-muted hover:text-ink'}`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">Attributes</div>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button
                  key={t}
                  onClick={() => setQuery('tag', tag === t ? '' : t)}
                  className={`rounded-full border px-3 py-1 text-xs capitalize transition-colors ${
                    tag === t
                      ? 'border-ember bg-ember text-white'
                      : 'border-line text-muted hover:border-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-2 text-sm font-semibold">Price</div>
            <div className="text-xs text-muted">Up to {formatUSD(160)}</div>
            <input
              type="range"
              min={10}
              max={160}
              defaultValue={160}
              className="mt-2 w-full accent-ember"
              onChange={(e) => setQuery('max', e.target.value)}
            />
          </div>
        </aside>

        {/* Grid */}
        <div>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search gear…"
              className="flex-1 rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-ember"
            />
            <select
              value={sort}
              onChange={(e) => setQuery('sort', e.target.value)}
              className="rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-ember"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 animate-pulse rounded-xl border border-line bg-white"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-line bg-white p-10 text-center text-muted">
              No products match your filters.{' '}
              <Link href="/shop" className="text-ember underline">
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-20 text-muted">Loading…</div>
      }
    >
      <ShopInner />
    </Suspense>
  );
}
