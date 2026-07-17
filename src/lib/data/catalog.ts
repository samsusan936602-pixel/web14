import type { Product } from '@/lib/api/types';

export interface CatalogProduct {
  slug: string;
  primary: Product;
  variants: Product[];
}

const baseSlug = (id: string) => id.replace(/-(ink|moss|amber)$/, '');

export function groupCatalogProducts(
  products: readonly Product[]
): CatalogProduct[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const slug = baseSlug(product.id);
    groups.set(slug, [...(groups.get(slug) ?? []), product]);
  }

  return Array.from(groups, ([slug, variants]) => ({
    slug,
    primary: variants[0],
    variants,
  }));
}

export function pickProductsBySlug(
  products: readonly Product[],
  slugs: readonly string[]
): Product[] {
  const grouped = groupCatalogProducts(products);
  return slugs.flatMap(
    (slug) => grouped.find((group) => group.slug === slug)?.primary ?? []
  );
}
