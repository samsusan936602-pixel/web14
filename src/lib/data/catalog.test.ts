import { describe, expect, it } from 'vitest';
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
});
