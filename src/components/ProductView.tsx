'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Check, Package, RotateCcw, ShieldCheck, Star } from 'lucide-react';
import type { Product } from '@/lib/api/types';
import { allProducts } from '@/lib/data/products';
import { groupCatalogProducts } from '@/lib/data/catalog';
import { useCart } from '@/lib/store/cart';
import { useUI } from '@/lib/store/ui';
import { formatUSD } from '@/lib/format';
import { ProductCard } from '@/components/ProductCard';
import { QuantityControl } from '@/components/QuantityControl';
import { Reveal } from '@/components/Reveal';

const baseSlug = (id: string) => id.replace(/-(ink|moss|amber)$/, '');

const colorClasses: Record<string, string> = {
  Ink: 'bg-ink',
  Moss: 'bg-moss',
  Amber: 'bg-ember',
};

export function ProductView({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const variants = useMemo(
    () =>
      allProducts.filter(
        (candidate) => baseSlug(candidate.id) === baseSlug(product.id)
      ),
    [product.id]
  );
  const initialVariant =
    variants.find((candidate) => candidate.id === product.id) ?? product;
  const [selected, setSelected] = useState(initialVariant);
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const add = useCart((state) => state.add);
  const setCart = useUI((state) => state.setCart);
  const relatedGroups = useMemo(
    () =>
      groupCatalogProducts(related).filter(
        (group) => group.slug !== baseSlug(product.id)
      ),
    [product.id, related]
  );
  const gallery = selected.images;
  const selectedImage = gallery[activeImg] ?? gallery[0];
  const color = selected.attributes.Color;

  const selectVariant = (variant: Product) => {
    setSelected(variant);
    setActiveImg(0);
  };

  const handleAdd = () => {
    add({
      productId: selected.id,
      title: selected.title,
      price: selected.price,
      image: selectedImage,
      qty,
      variant: color,
    });
    setCart(true);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <main className="pb-20 md:pb-28">
      <div className="mx-auto max-w-[90rem] px-4 pt-8 sm:px-6 lg:px-10">
        <nav aria-label="Breadcrumb" className="text-xs text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href="/" className="hover:text-ember">Home</Link></li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={`/shop?category=${selected.category}`} className="hover:text-ember">
                Shop
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">{selected.title}</li>
          </ol>
        </nav>

        <div className="mt-6 grid items-start gap-x-12 gap-y-8 md:grid-cols-[minmax(0,1.35fr)_minmax(22rem,.65fr)] lg:gap-x-20">
          <div className="overflow-hidden bg-bone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedImage}
              alt={`${selected.title}, view ${activeImg + 1}`}
              className="aspect-square w-full bg-bone object-contain p-5 sm:p-8"
            />
          </div>

          <section
            aria-labelledby="product-title"
            className="md:sticky md:top-28 md:row-span-2"
          >
            <p className="eyebrow text-ember">Field system / {selected.category.replace('-', ' ')}</p>
            <h1 id="product-title" className="mt-3 max-w-xl font-serif text-4xl leading-[.98] sm:text-5xl lg:text-6xl">
              {selected.title}
            </h1>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted">
              {selected.reviews > 0 ? (
                <>
                  <span className="inline-flex items-center gap-1 text-ink">
                    <Star aria-hidden="true" className="h-4 w-4 fill-amber text-amber" />
                    {selected.rating}
                  </span>
                  <span>{selected.reviews} field reviews</span>
                </>
              ) : (
                <span className="font-semibold text-ink">New procurement candidate</span>
              )}
              <span aria-hidden="true">·</span>
              <span>SKU {selected.sku}</span>
            </div>
            <p className="mt-6 text-2xl font-semibold text-ember">{formatUSD(selected.price)}</p>
            <p className="mt-5 max-w-lg text-base leading-7 text-muted">{selected.description}</p>

            {variants.length > 1 && color && <fieldset className="mt-7">
              <legend className="text-sm font-semibold">
                Color <span aria-live="polite" className="ml-2 font-normal text-muted">{color}</span>
              </legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const variantColor = variant.attributes.Color;
                  const active = variant.id === selected.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectVariant(variant)}
                      className={`inline-flex min-h-12 items-center gap-2 border px-4 text-sm font-semibold transition-colors ${
                        active ? 'border-ink bg-ink text-white' : 'border-line hover:border-ember'
                      }`}
                    >
                      <span aria-hidden="true" className={`h-4 w-4 rounded-full border border-white/30 ${colorClasses[variantColor] ?? 'bg-muted'}`} />
                      {variantColor}
                    </button>
                  );
                })}
              </div>
            </fieldset>}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <QuantityControl value={qty} onChange={setQty} />
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 bg-ember px-6 text-sm font-semibold text-white transition-colors hover:bg-ink"
              >
                <Check aria-hidden="true" className={`h-4 w-4 ${added ? 'block' : 'hidden'}`} />
                {added ? 'Added to your kit' : 'Add to cart'}
              </button>
            </div>

            <ul className="mt-7 grid gap-3 border-y border-line py-5 text-sm text-muted sm:grid-cols-3 md:grid-cols-1 lg:grid-cols-3">
              <li className="flex gap-2"><Package aria-hidden="true" className="h-5 w-5 shrink-0 text-moss" /><span>Free U.S. shipping over $75.</span></li>
              <li className="flex gap-2"><ShieldCheck aria-hidden="true" className="h-5 w-5 shrink-0 text-moss" /><span>Availability confirmed before fulfillment.</span></li>
              <li className="flex gap-2"><RotateCcw aria-hidden="true" className="h-5 w-5 shrink-0 text-moss" /><span>Return requests within 7 calendar days.</span></li>
            </ul>
          </section>

          <div aria-label="Product gallery" className="flex gap-3 overflow-x-auto pb-2">
            {gallery.map((image, index) => (
              <button
                key={image}
                type="button"
                aria-label={`Show product view ${index + 1}`}
                aria-pressed={activeImg === index}
                onClick={() => setActiveImg(index)}
                className={`shrink-0 overflow-hidden border-2 focus-visible:outline ${
                  activeImg === index ? 'border-ember' : 'border-transparent'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt=""
                  className="h-24 w-24 bg-bone object-contain p-2 sm:h-28 sm:w-28"
                />
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="mx-auto mt-20 grid max-w-[90rem] gap-12 border-t border-line px-4 pt-12 sm:px-6 md:grid-cols-2 lg:px-10">
        <div>
          <p className="eyebrow text-ember">Field notes</p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Made for the miles before first light.</h2>
          <p className="mt-5 max-w-xl leading-7 text-muted">
            {selected.description} Every detail is selected to keep the system dependable, packable, and ready for repeated use on the water.
          </p>
        </div>
        <div>
          <h2 className="font-serif text-3xl">Specifications</h2>
          <dl className="mt-5">
            {selected.specs.map((spec) => (
              <div key={spec.label} className="grid grid-cols-2 gap-4 border-b border-line py-4 text-sm">
                <dt className="text-muted">{spec.label}</dt>
                <dd className="font-semibold">{spec.value}</dd>
              </div>
            ))}
            {color && (
              <div className="grid grid-cols-2 gap-4 border-b border-line py-4 text-sm">
                <dt className="text-muted">Color</dt>
                <dd className="font-semibold">{color}</dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      {relatedGroups.length > 0 && (
        <section className="mx-auto mt-20 max-w-[90rem] border-t border-line px-4 pt-12 sm:px-6 lg:px-10">
          <Reveal>
            <p className="eyebrow text-ember">Complete the system</p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl">Built to travel together.</h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedGroups.slice(0, 3).map((group) => (
              <ProductCard key={group.slug} product={group.primary} variants={group.variants} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
