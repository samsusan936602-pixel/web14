import { describe, expect, it } from 'vitest';
import { featuredProductSlugs } from './brand';
import { allProducts } from './products';
import { groupCatalogProducts, pickProductsBySlug } from './catalog';

describe('real catalog grouping', () => {
  it('groups color variants by their verified family identity', () => {
    const source = allProducts[0];
    const black = {
      ...source,
      id: 'fishpond-thunderhead-black',
      sku: 'FP-THUNDERHEAD-BLACK',
      attributes: {
        ...source.attributes,
        'Family ID': 'fishpond-thunderhead',
        Color: 'Black',
      },
    };
    const riverbed = {
      ...source,
      id: 'fishpond-thunderhead-riverbed',
      sku: 'FP-THUNDERHEAD-RIVERBED',
      attributes: {
        ...source.attributes,
        'Family ID': 'fishpond-thunderhead',
        Color: 'Riverbed',
      },
    };

    const groups = groupCatalogProducts([black, riverbed]);

    expect(groups).toHaveLength(1);
    expect(groups[0]).toMatchObject({
      familyId: 'fishpond-thunderhead',
      slug: 'fishpond-thunderhead',
    });
    expect(groups[0].variants).toEqual([black, riverbed]);
  });

  it('keeps all 140 real procurement products as distinct systems', () => {
    const groups = groupCatalogProducts(allProducts);
    expect(allProducts).toHaveLength(140);
    expect(groups).toHaveLength(140);
    expect(groups.every((group) => group.variants.length === 1)).toBe(true);
  });

  it('preserves source order and identity', () => {
    expect(groupCatalogProducts(allProducts).map((group) => group.slug)).toEqual(
      allProducts.map((product) => product.id)
    );
  });
});

describe('pickProductsBySlug', () => {
  it('returns requested real products in requested order', () => {
    expect(
      pickProductsBySlug(allProducts, featuredProductSlugs).map(
        (product) => product.id
      )
    ).toEqual(featuredProductSlugs);
  });
});
