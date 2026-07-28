import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { sourcedProducts } from './sourced-products';

const expectedCounts = {
  'line-storage': 20,
  'hook-boxes': 20,
  'lure-storage': 20,
  tools: 20,
  'tackle-bags': 20,
  waterproof: 20,
  electronics: 20,
};

describe('real product catalog', () => {
  it('contains at least 20 traceable products in every Driftline category', () => {
    expect(sourcedProducts).toHaveLength(140);
    for (const [category, count] of Object.entries(expectedCounts)) {
      expect(
        sourcedProducts.filter((product) => product.category === category)
      ).toHaveLength(count);
    }
    expect(new Set(sourcedProducts.map((product) => product.id)).size).toBe(140);
    expect(new Set(sourcedProducts.map((product) => product.sku)).size).toBe(140);
  });

  it('keeps provenance and planning assumptions explicit', () => {
    for (const product of sourcedProducts) {
      expect(product.attributes.Brand).toBeTruthy();
      expect(product.attributes['Source URL']).toMatch(/^https:\/\//);
      expect(product.attributes['Procurement URL']).toMatch(/^https:\/\//);
      expect(product.attributes['Image rights']).toBeTruthy();
      expect(product.attributes['Rights status']).toBe(
        'dealer-authorization-required-before-public-launch'
      );
      expect(product.attributes['Stock basis']).toContain('not live supplier inventory');
      expect(product.price).toBeGreaterThan(0);
      expect(Number.isInteger(product.stock)).toBe(true);
      expect(product.stock).toBeGreaterThanOrEqual(4);
      expect(product.stock).toBeLessThanOrEqual(16);
      expect(product.images.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('uses only local WebP product photography that exists in the export tree', () => {
    for (const product of sourcedProducts) {
      for (const image of product.images) {
        expect(image).toMatch(
          /^\/images\/driftline\/products\/verified\/.+\.webp$/
        );
        expect(existsSync(path.join(process.cwd(), 'public', image))).toBe(true);
      }
    }
  });

  it('contains only the approved supporting-gear assortment', () => {
    for (const product of sourcedProducts) {
      const searchable = [product.title, ...product.tags].join(' ');
      expect(searchable).not.toMatch(/\b(rod|reel)\b/i);
    }
  });
});
