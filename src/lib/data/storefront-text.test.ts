import { describe, expect, it } from 'vitest';
import {
  containsTrademarkMark,
  normalizeStorefrontText,
} from './storefront-text';

describe('storefront text normalization', () => {
  it('removes trademark symbols and supplier-series prefixes', () => {
    expect(normalizeStorefrontText('EDGE® Leader Management Box')).toBe(
      'Leader Management Box'
    );
    expect(normalizeStorefrontText('ProLatch® Line Spool Box')).toBe(
      'Line Spool Box'
    );
    expect(normalizeStorefrontText('Berkley® Line Counter')).toBe(
      'Berkley Line Counter'
    );
  });

  it('detects trademark marks', () => {
    expect(containsTrademarkMark('StowAway™ Box')).toBe(true);
    expect(containsTrademarkMark('Tackle storage box')).toBe(false);
  });
});
