import type { Product } from '@/lib/api/types';
import type { CatalogProduct } from '@/lib/data/catalog-types';

export type { CatalogProduct } from '@/lib/data/catalog-types';

const familyIdOf = (product: Product) =>
  product.attributes['Family ID'] || product.id;

export function groupCatalogProducts(
  products: readonly Product[]
): CatalogProduct[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const familyId = familyIdOf(product);
    groups.set(familyId, [...(groups.get(familyId) ?? []), product]);
  }

  return Array.from(groups, ([familyId, variants]) => ({
    familyId,
    slug: familyId,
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
