import test from 'node:test';
import assert from 'node:assert/strict';
import {
  requiredProductionEnv,
  requiredRoutes,
  validateCommerceInput,
} from './validate-commerce.mjs';

const productionEnv = Object.fromEntries(
  requiredProductionEnv.map((name) => [name, `real-${name.toLowerCase()}`])
);
productionEnv.NEXT_PUBLIC_SUPPORT_EMAIL = 'support@driftline.com';
productionEnv.NEXT_PUBLIC_PRIVACY_EMAIL = 'privacy@driftline.com';
productionEnv.NEXT_PUBLIC_ACCESSIBILITY_EMAIL = 'accessibility@driftline.com';
productionEnv.NEXT_PUBLIC_LEGAL_REVIEWED = 'true';
productionEnv.NEXT_PUBLIC_LIVE_PAYMENTS_ENABLED = 'true';
productionEnv.NEXT_PUBLIC_DESTINATION_TAX_ENABLED = 'true';

test('accepts clean public text and complete production configuration', () => {
  const result = validateCommerceInput({
    mode: 'production',
    env: productionEnv,
    publicTextEntries: [['src/app/page.tsx', 'Payment options. Tax calculated at checkout.']],
    routes: requiredRoutes,
  });

  assert.deepEqual(result, { errors: [], warnings: [] });
});

test('rejects unsupported claims, placeholders, mojibake, and missing routes', () => {
  const result = validateCommerceInput({
    mode: 'production',
    env: {
      ...productionEnv,
      NEXT_PUBLIC_SUPPORT_EMAIL: 'support@driftline.example',
    },
    publicTextEntries: [
      [
        'src/app/page.tsx',
        'Accepted payments. Lifetime repair. Tax (CO 2.9%). EDGE® 漏 support@shop.example Prototype preview.',
      ],
    ],
    routes: requiredRoutes.filter((route) => route !== 'refund'),
  });

  const rules = new Set(result.errors.map((error) => error.rule));
  assert.ok(rules.has('claim.fixed-tax'));
  assert.ok(rules.has('claim.unsupported'));
  assert.ok(rules.has('claim.payment'));
  assert.ok(rules.has('text.trademark-symbol'));
  assert.ok(rules.has('text.mojibake'));
  assert.ok(rules.has('contact.placeholder'));
  assert.ok(rules.has('text.internal-state'));
  assert.ok(rules.has('route.missing'));
  assert.ok(rules.has('production.config'));
});

test('preview mode warns about operational fields without failing', () => {
  const result = validateCommerceInput({
    mode: 'preview',
    env: {},
    publicTextEntries: [['src/app/page.tsx', 'Clean storefront text.']],
    routes: requiredRoutes,
  });

  assert.equal(result.errors.length, 0);
  assert.equal(result.warnings.length, requiredProductionEnv.length);
});
