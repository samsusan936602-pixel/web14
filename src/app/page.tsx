'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Mountain,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { MediaFrame } from '@/components/MediaFrame';
import { Reveal } from '@/components/Reveal';
import { api } from '@/lib/api/client';
import type { Product } from '@/lib/api/types';
import {
  brandImages,
  catalogImages,
  featuredProductSlugs,
} from '@/lib/data/brand';
import { pickProductsBySlug } from '@/lib/data/catalog';
import { formatUSD } from '@/lib/format';

type CatalogState =
  | { status: 'loading'; products: Product[] }
  | { status: 'success'; products: Product[] }
  | { status: 'error'; products: Product[] };

const hero = {
  eyebrow: 'Colorado · Field tested',
  title: 'Built for the hours no one sees.',
  body: 'Disciplined organization. Trusted materials. More time on the water that matters.',
  primary: { label: 'Explore the collection', href: '/shop' },
  secondary: { label: 'Our story', href: '/about' },
} as const;

const heroProof = [
  { label: 'Colorado', icon: Mountain },
  { label: 'Field tested', icon: ShieldCheck },
  { label: 'Lifetime repair', icon: Wrench },
] as const satisfies readonly { label: string; icon: LucideIcon }[];

const preferredFeaturedColors = {
  'tackle-tote': 'moss',
  'fly-box-classic': 'ink',
  'line-wraps-pro': 'moss',
} as const satisfies Record<(typeof featuredProductSlugs)[number], string>;

const productGridClass =
  'grid gap-x-5 gap-y-8 pt-5 sm:grid-cols-3';
const productMediaClass = 'aspect-square bg-ink';
const productTextRowClasses = [
  'mt-3 min-h-6',
  'mt-1 min-h-4',
  'mt-3 min-h-5',
] as const;

function selectFeaturedVariants(products: readonly Product[]): Product[] {
  const orderedProducts = pickProductsBySlug(products, featuredProductSlugs);

  return orderedProducts.map((primary) => {
    const slug = featuredProductSlugs.find((candidate) =>
      primary.id.startsWith(`${candidate}-`)
    );

    if (!slug) return primary;

    const preferredId = `${slug}-${preferredFeaturedColors[slug]}`;
    return products.find((product) => product.id === preferredId) ?? primary;
  });
}

export default function HomePage() {
  const [catalog, setCatalog] = useState<CatalogState>({
    status: 'loading',
    products: [],
  });
  const mountedRef = useRef(false);
  const requestIdRef = useRef(0);

  const loadBestsellers = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (mountedRef.current) {
      setCatalog({ status: 'loading', products: [] });
    }

    try {
      const products = await api.getProducts({ sort: 'rating' });

      if (
        !mountedRef.current ||
        requestId !== requestIdRef.current
      ) {
        return;
      }

      setCatalog({
        status: 'success',
        products: selectFeaturedVariants(products),
      });
    } catch {
      if (
        mountedRef.current &&
        requestId === requestIdRef.current
      ) {
        setCatalog({ status: 'error', products: [] });
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void loadBestsellers();

    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, [loadBestsellers]);

  return (
    <div className="overflow-hidden bg-ivory">
      <section
        aria-labelledby="home-hero-title"
        className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-ivory sm:min-h-[min(900px,100svh)]"
      >
        <MediaFrame
          desktopSrc={brandImages.heroDesktop}
          mobileSrc={brandImages.heroMobile}
          alt="Angler organizing Driftline field gear beside a Colorado river at dawn"
          sizes="100vw"
          className="absolute inset-0 -z-20"
          imageClassName="object-[54%_center] sm:object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-black/35 sm:bg-black/20"
        />

        <div className="mx-auto flex w-full max-w-7xl flex-col justify-end px-5 pb-10 pt-32 sm:px-8 sm:pb-14 lg:min-h-[min(900px,100svh)] lg:px-12 lg:pb-12">
          <div className="max-w-2xl">
            <p className="eyebrow text-white/75">{hero.eyebrow}</p>
            <h1
              id="home-hero-title"
              className="mt-4 max-w-[13ch] font-serif text-[clamp(2.8rem,6vw,5.75rem)] leading-[0.98] tracking-[-0.035em] text-white"
            >
              {hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-7 text-white/85 sm:text-base">
              {hero.body}
            </p>
            <div className="mt-8 flex flex-col items-start gap-5 xs:flex-row xs:items-center sm:mt-9 sm:flex-row sm:gap-8">
              <Link
                href={hero.primary.href}
                className="inline-flex min-h-12 w-full items-center justify-center bg-ember px-6 py-3.5 text-sm font-semibold text-white transition-colors duration-300 hover:bg-amber focus-visible:outline-white sm:w-auto"
              >
                {hero.primary.label}
              </Link>
              <Link
                href={hero.secondary.href}
                className="border-b border-white/65 pb-1 text-sm font-medium text-white transition-colors hover:border-amber hover:text-amber"
              >
                {hero.secondary.label}
              </Link>
            </div>
            <ul className="mt-9 grid max-w-xl grid-cols-3 gap-3 border-t border-white/25 pt-5">
              {heroProof.map(({ label, icon: Icon }) => (
                <li
                  key={label}
                  data-hero-proof-item
                  className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-white/75 sm:text-xs"
                >
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-white/80"
                    strokeWidth={1.5}
                  />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="featured-collection-title"
        className="bg-bone px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 xl:gap-20">
          <Reveal>
            <MediaFrame
              desktopSrc={brandImages.featured}
              alt="Water-beaded Driftline tackle organizer, fly boxes, and line storage laid out on river rock"
              sizes="(min-width: 1024px) 52vw, 100vw"
              className="aspect-[4/5] min-h-full bg-ink sm:aspect-[5/4] lg:aspect-auto"
              imageClassName="object-center"
            />
          </Reveal>

          <div className="flex min-w-0 flex-col justify-between gap-14 lg:py-8">
            <Reveal>
              <p className="eyebrow text-ember">Featured collection</p>
              <h2
                id="featured-collection-title"
                className="mt-4 max-w-[12ch] font-serif text-4xl leading-[1.06] tracking-[-0.025em] sm:text-5xl"
              >
                Organized for the moments that{' '}
                <span className="text-ember">stay with you.</span>
              </h2>
              <div className="mt-7 h-px w-12 bg-ember" aria-hidden="true" />
              <p className="mt-7 max-w-md text-[15px] leading-7 text-ink/65">
                Every piece we build has a purpose—durability you can feel,
                details that save time, and a system that keeps you ready for
                what’s next. No clutter. No compromise.
              </p>
              <Link
                href="/shop"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ember transition-colors hover:text-ink"
              >
                Shop the collection
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </Reveal>

            <div
              role="region"
              aria-labelledby="bestsellers-heading"
              className="min-w-0"
            >
              <div className="flex items-end justify-between gap-4 border-b border-line pb-3">
                <h3
                  id="bestsellers-heading"
                  className="eyebrow text-ink"
                >
                  Bestsellers
                </h3>
                <Link
                  href="/shop"
                  className="text-xs font-medium text-ember transition-colors hover:text-ink"
                >
                  View all
                </Link>
              </div>

              {catalog.status === 'loading' ? (
                <div className={productGridClass}>
                  <p role="status" className="sr-only">
                    Loading bestsellers
                  </p>
                  {Array.from({ length: 3 }, (_, index) => (
                    <div
                      key={index}
                      data-product-skeleton
                      aria-hidden="true"
                      className="min-w-0 animate-pulse"
                    >
                      <div
                        data-product-media
                        className={`${productMediaClass} bg-line/70`}
                      />
                      {productTextRowClasses.map((className, rowIndex) => (
                        <div
                          key={className}
                          data-product-text-row
                          className={`${className} bg-line/70 ${
                            rowIndex === 0
                              ? 'w-4/5'
                              : rowIndex === 1
                                ? 'w-2/5'
                                : 'w-1/3'
                          }`}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}

              {catalog.status === 'error' ? (
                <div className="border-b border-line py-8">
                  <p className="text-sm text-ink/70">
                    We couldn’t load the bestsellers.
                  </p>
                  <button
                    type="button"
                    onClick={() => void loadBestsellers()}
                    className="mt-4 border-b border-ember pb-1 text-sm font-semibold text-ember transition-colors hover:border-ink hover:text-ink"
                  >
                    Retry
                  </button>
                </div>
              ) : null}

              {catalog.status === 'success' &&
              catalog.products.length === 0 ? (
                <div className="border-b border-line py-8">
                  <p className="text-sm text-ink/70">
                    The field selection is being restocked.
                  </p>
                  <Link
                    href="/shop"
                    className="mt-4 inline-block border-b border-ember pb-1 text-sm font-semibold text-ember transition-colors hover:border-ink hover:text-ink"
                  >
                    Shop the collection
                  </Link>
                </div>
              ) : null}

              {catalog.status === 'success' &&
              catalog.products.length > 0 ? (
                <div className={productGridClass}>
                  {catalog.products.map((product) => (
                    <Link
                      key={product.id}
                      href={`/product/${product.id}`}
                      className="group block min-w-0"
                    >
                      <div
                        data-product-media
                        className={productMediaClass}
                      >
                        <MediaFrame
                          desktopSrc={catalogImages[product.category]}
                          alt={`${product.title} in the Driftline field collection`}
                          sizes="(min-width: 1024px) 14vw, (min-width: 640px) 30vw, 100vw"
                          className="h-full"
                          imageClassName="transition-transform duration-500 ease-cinematic group-hover:scale-[1.025]"
                        />
                      </div>
                      <h4
                        data-product-text-row
                        className={`${productTextRowClasses[0]} font-serif text-lg leading-tight`}
                      >
                        {product.title}
                      </h4>
                      <p
                        data-product-text-row
                        className={`${productTextRowClasses[1]} text-xs text-ink/55`}
                      >
                        {product.attributes.Color}
                      </p>
                      <p
                        data-product-text-row
                        className={`${productTextRowClasses[2]} text-sm font-semibold text-ember`}
                      >
                        {formatUSD(product.price)}
                      </p>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="journal-title"
        className="grid border-t border-line bg-ivory lg:grid-cols-[0.84fr_1.16fr]"
      >
        <div className="flex items-center px-5 py-14 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
          <Reveal>
            <div className="mx-auto max-w-lg lg:mx-0 lg:ml-auto lg:pr-16">
              <p className="eyebrow text-ember">Field journal</p>
              <h2
                id="journal-title"
                className="mt-4 font-serif text-4xl tracking-[-0.025em] sm:text-5xl"
              >
                Notes from the water.
              </h2>
              <p className="mt-5 max-w-sm text-[15px] leading-7 text-ink/60">
                Colorado field notes on considered gear, changing water, and
                the lessons carried home.
              </p>
              <Link
                href="/about"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-ember transition-colors hover:text-ink"
              >
                Read the journal
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>
        <MediaFrame
          desktopSrc={brandImages.journal}
          alt="Angler walking a sunlit Colorado river beneath a mountain canyon"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="aspect-[4/3] min-h-full bg-ink sm:aspect-[16/9] lg:aspect-auto lg:min-h-[440px]"
          imageClassName="object-center"
        />
      </section>
    </div>
  );
}
