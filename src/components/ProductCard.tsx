'use client';

import Link from 'next/link';
import { Product } from '@/lib/api/types';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { formatUSD } from '@/lib/format';

export function ProductCard({ product }: { product: Product }) {
  const add = useCart((s) => s.add);
  const setCart = useUI((s) => s.setCart);
  const color = product.attributes.Color;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <Link href={`/product/${product.id}`} className="block">
        <div className="aspect-square overflow-hidden bg-ink">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.images[0]}
            alt={product.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <Link
          href={`/product/${product.id}`}
          className="font-medium text-ink transition-colors hover:text-ember"
        >
          {product.title}
        </Link>
        <div className="mt-1 text-xs text-muted">{color}</div>
        <div className="mt-2 flex items-center justify-between">
          <span className="font-semibold text-ember">
            {formatUSD(product.price)}
          </span>
          <span className="text-xs text-muted">★ {product.rating}</span>
        </div>
        <button
          onClick={() => {
            add({
              productId: product.id,
              title: product.title,
              price: product.price,
              image: product.images[0],
              qty: 1,
              variant: color,
            });
            setCart(true);
          }}
          className="mt-3 rounded-full bg-ink px-4 py-2 text-sm text-bone transition-colors hover:bg-ember"
        >
          Add to cart
        </button>
      </div>
    </div>
  );
}
