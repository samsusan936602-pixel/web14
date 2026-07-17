import { describe, expect, it } from 'vitest';
import { featuredProductSlugs } from './brand';
import { allProducts } from './products';
import { groupCatalogProducts, pickProductsBySlug } from './catalog';

describe('groupCatalogProducts', () => {
  it('reduces 52 color SKUs to 26 base products', () => {
    const groups = groupCatalogProducts(allProducts);
    expect(allProducts).toHaveLength(52);
    expect(groups).toHaveLength(26);
    expect(groups.every((group) => group.variants.length === 2)).toBe(true);
  });

  it('preserves the selected SKU and variant data', () => {
    const group = groupCatalogProducts(allProducts).find(
      (item) => item.slug === 'line-wraps-pro'
    );
    expect(group?.primary.id).toBe('line-wraps-pro-ink');
    expect(group?.variants.map((item) => item.attributes.Color)).toEqual([
      'Ink',
      'Moss',
    ]);
  });

  it('preserves group insertion order for interleaved products', () => {
    const byId = new Map(allProducts.map((product) => [product.id, product]));
    const reordered = [
      byId.get('fly-box-classic-ink'),
      byId.get('line-wraps-pro-moss'),
      byId.get('fly-box-classic-moss'),
      byId.get('line-wraps-pro-ink'),
    ].filter((product) => product !== undefined);

    expect(groupCatalogProducts(reordered).map((group) => group.slug)).toEqual([
      'fly-box-classic',
      'line-wraps-pro',
    ]);
  });
});

describe('pickProductsBySlug', () => {
  it('returns requested products in requested order', () => {
    expect(
      pickProductsBySlug(allProducts, [
        'tackle-tote',
        'fly-box-classic',
        'line-wraps-pro',
      ]).map((product) => product.id)
    ).toEqual([
      'tackle-tote-ink',
      'fly-box-classic-ink',
      'line-wraps-pro-ink',
    ]);
  });

  it('accepts the readonly featured product selection', () => {
    expect(
      pickProductsBySlug(allProducts, featuredProductSlugs).map(
        (product) => product.id
      )
    ).toEqual([
      'tackle-tote-ink',
      'fly-box-classic-ink',
      'line-wraps-pro-ink',
    ]);
  });
});
