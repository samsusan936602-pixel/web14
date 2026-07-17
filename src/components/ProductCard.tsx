'use client';

import Link from 'next/link';
import { Plus, ShoppingBag, Star } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Product } from '@/lib/api/types';
import { catalogImages } from '@/lib/data/brand';
import { formatUSD } from '@/lib/format';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';

export interface ProductCardProps {
  product: Product;
  variants?: Product[];
  priority?: boolean;
}

const colorClasses: Record<string, string> = {
  Ink: 'bg-ink',
  Moss: 'bg-moss',
  Amber: 'bg-ember',
};

export function ProductCard({
  product,
  variants,
  priority = false,
}: ProductCardProps) {
  const [selected, setSelected] = useState(product);
  const availableVariants = useMemo(
    () => variants ?? [product],
    [product, variants]
  );
  const add = useCart((state) => state.add);
  const setCart = useUI((state) => state.setCart);
  const color = selected.attributes.Color;
  const productUrl = `/product/${selected.id}`;

  useEffect(() => {
    setSelected(product);
  }, [product, variants]);

  const quickAdd = () => {
    add({
      productId: selected.id,
      title: selected.title,
      price: selected.price,
      image: catalogImages[selected.category],
      qty: 1,
      variant: color,
    });
    setCart(true);
  };

  return (
    <article
      data-product-card
      className="group min-w-0 border-b border-line pb-5 text-ink"
    >
      <Link
        href={productUrl}
        aria-label={`${selected.title} in ${color}`}
        className="block overflow-hidden bg-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={catalogImages[selected.category]}
          alt={`${selected.title} in ${color}`}
          loading={priority ? 'eager' : 'lazy'}
          className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-cinematic group-hover:scale-[1.025]"
        />
      </Link>

      <div className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link
              href={productUrl}
              className="font-serif text-xl leading-tight underline-offset-4 transition-colors hover:text-ember focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
            >
              {selected.title}
            </Link>
            <p
              data-active-color
              className="mt-1 text-xs font-semibold uppercase tracking-label text-muted"
            >
              {color}
            </p>
          </div>
          <button
            type="button"
            aria-label={`Quick add ${selected.title} in ${color} to cart`}
            onClick={quickAdd}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-line transition-colors hover:border-ember hover:bg-ember hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ember"
          >
            <ShoppingBag aria-hidden="true" className="h-4 w-4" strokeWidth={1.6} />
            <Plus
              aria-hidden="true"
              className="-ml-1 -mt-3 h-3 w-3 rounded-full bg-ivory"
              strokeWidth={2}
            />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ember">
            {formatUSD(selected.price)}
          </p>
          <p className="inline-flex items-center gap-1 text-xs text-muted">
            <Star
              aria-hidden="true"
              className="h-3.5 w-3.5 fill-amber text-amber"
              strokeWidth={1.4}
            />
            <span>{selected.rating}</span>
            <span className="sr-only">out of 5 stars</span>
          </p>
        </div>

        {availableVariants.length > 1 && (
          <div
            role="group"
            aria-label={`Colors for ${selected.title}`}
            className="mt-4 flex flex-wrap gap-2"
          >
            {availableVariants.map((variant) => {
              const variantColor = variant.attributes.Color;
              const isSelected = variant.id === selected.id;

              return (
                <button
                  key={variant.id}
                  type="button"
                  aria-label={`Select ${variantColor}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(variant)}
                  className={`inline-flex min-h-11 items-center gap-2 border px-2.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember ${
                    isSelected
                      ? 'border-ink text-ink'
                      : 'border-line text-muted hover:border-ember hover:text-ink'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-4 w-4 rounded-full border border-ink/15 ${
                      colorClasses[variantColor] ?? 'bg-muted'
                    }`}
                  />
                  <span>{variantColor}</span>
                  {isSelected && (
                    <span className="sr-only">, selected</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </article>
  );
}
