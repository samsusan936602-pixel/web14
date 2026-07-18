import assert from 'node:assert/strict';
import test from 'node:test';
import {
  normalizeStorefrontText,
  storefrontPlanningStock,
} from './build-storefront.mjs';

test('normalizes supplier-series storefront text', () => {
  assert.equal(
    normalizeStorefrontText('EDGE® Leader Management Box'),
    'Leader Management Box'
  );
  assert.equal(
    normalizeStorefrontText('ProLatch® Line Spool Box'),
    'Line Spool Box'
  );
  assert.equal(normalizeStorefrontText('Berkley® Tool'), 'Berkley Tool');
});

test('keeps family-level procurement planning stock realistic for product value', () => {
  assert.ok(storefrontPlanningStock(249.99, 'premium-bag') >= 4);
  assert.ok(storefrontPlanningStock(249.99, 'premium-bag') <= 6);
  assert.ok(storefrontPlanningStock(59.99, 'waterproof-box') >= 7);
  assert.ok(storefrontPlanningStock(59.99, 'waterproof-box') <= 10);
  assert.ok(storefrontPlanningStock(12.99, 'small-tool') >= 12);
  assert.ok(storefrontPlanningStock(12.99, 'small-tool') <= 16);
});
