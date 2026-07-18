import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeStorefrontText } from './build-storefront.mjs';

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
