import assert from 'node:assert/strict';
import test from 'node:test';
import policy from '../../catalog/source-policy.json' with { type: 'json' };
import { validateManifest } from './validate-manifest.mjs';

function family(overrides = {}) {
  return {
    familyId: 'fishpond-thunderhead-submersible-sling',
    category: 'tackle-bags',
    brand: 'Fishpond',
    familyName: 'Thunderhead Submersible Sling',
    manufacturerModel: 'THSS',
    sourceUrl: 'https://example.com/manufacturer/thss',
    procurementUrl: 'https://example.com/supplier/thss',
    checkedAt: '2026-07-19',
    fishingUseEvidence: 'Manufacturer describes a submersible fly-fishing sling.',
    originalCategory: 'Fishing Tackle Bags',
    imageRights: {
      type: 'manufacturer-media',
      basis: 'Manufacturer retailer media terms.',
      evidenceUrl: 'https://example.com/media-terms',
    },
    variants: [{ id: 'black', color: 'Black', sku: 'THSS-BLK' }],
    planning: { priceUsd: 249, stock: 6, basis: 'Authorized retail comparison.' },
    media: [
      {
        sourceUrl: 'https://example.com/media/thss.jpg',
        rightsBasis: 'Manufacturer retailer media terms.',
        sourceWidth: 2000,
        sourceHeight: 2000,
        role: 'packshot',
        authenticity: 'real-product-photography',
      },
    ],
    ...overrides,
  };
}

const relaxedPolicy = {
  ...policy,
  requiredCategories: ['tackle-bags'],
  minimumFamiliesPerCategory: 1,
};

test('accepts one verified real product family', () => {
  const result = validateManifest([family()], relaxedPolicy);
  assert.deepEqual(result.errors, []);
  assert.equal(result.summary['tackle-bags'].families, 1);
  assert.equal(result.summary['tackle-bags'].variants, 1);
});

test('variants never count as separate families', () => {
  const result = validateManifest(
    [family({ variants: [{ id: 'black' }, { id: 'riverbed' }, { id: 'eco' }] })],
    { ...relaxedPolicy, minimumFamiliesPerCategory: 2 }
  );
  assert.equal(result.summary['tackle-bags'].families, 1);
  assert.match(
    result.errors.find((error) => error.rule === 'category.minimum-families').detail,
    /^1\/2/
  );
});

test('rejects duplicate family and manufacturer identities', () => {
  const duplicate = family({ sourceUrl: 'https://example.com/second' });
  const result = validateManifest([family(), duplicate], relaxedPolicy);
  assert.ok(result.errors.some((error) => error.rule === 'family.duplicate'));
  assert.ok(result.errors.some((error) => error.rule === 'family.model-duplicate'));
});

test('rejects missing source and rights evidence', () => {
  const result = validateManifest(
    [
      family({
        sourceUrl: '',
        procurementUrl: '',
        imageRights: { type: 'web-scrape', basis: '', evidenceUrl: '' },
      }),
    ],
    relaxedPolicy
  );
  assert.ok(result.errors.some((error) => error.rule === 'family.sourceUrl'));
  assert.ok(result.errors.some((error) => error.rule === 'family.procurementUrl'));
  assert.ok(result.errors.some((error) => error.rule === 'rights.type'));
  assert.ok(result.errors.some((error) => error.rule === 'rights.evidence'));
});

test('rejects AI media and low-resolution packshots', () => {
  const result = validateManifest(
    [
      family({
        media: [
          {
            sourceUrl: 'https://example.com/generated.webp',
            rightsBasis: 'Generated asset',
            sourceWidth: 900,
            sourceHeight: 900,
            role: 'packshot',
            authenticity: 'ai-generated',
          },
        ],
      }),
    ],
    relaxedPolicy
  );
  assert.ok(result.errors.some((error) => error.rule === 'media.authenticity'));
  assert.ok(result.errors.some((error) => error.rule === 'media.resolution'));
});

test('rejects known irrelevant source categories and products', () => {
  const result = validateManifest(
    [
      family({
        originalCategory: 'Storage Boxes',
        familyName: 'Office storage drawer cabinet',
      }),
    ],
    relaxedPolicy
  );
  assert.ok(
    result.errors.some((error) => error.rule === 'relevance.original-category')
  );
  assert.ok(result.errors.some((error) => error.rule === 'relevance.rejected-term'));
});
