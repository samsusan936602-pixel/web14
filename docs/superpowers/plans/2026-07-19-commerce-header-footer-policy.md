# Commerce Header, Footer, and Policy Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give Driftline a category-led, sales-oriented global frame and a complete preview-safe policy system while removing storefront trademark clutter, unsupported promises, and incorrect tax/payment claims.

**Architecture:** A central commerce configuration supplies operational claims, contact details, payment marks, and preview/production mode. The catalog generator normalizes customer-facing names without altering the procurement manifest. Header, footer, checkout, and policy routes consume the same configuration so claims remain consistent and a validation script can block unsafe production builds.

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, Zustand, Vitest, Testing Library, Node.js validation scripts, static export.

---

## File Structure

- `src/lib/site-config.ts`: single source for preview/production mode, contacts, shipping, returns, and displayed payment marks.
- `src/lib/data/navigation.ts`: shared seven-category, help, company, and legal navigation.
- `src/lib/data/storefront-text.ts`: trademark-symbol and supplier-series normalization.
- `scripts/catalog/build-storefront.mjs`: applies the same normalization during generated-catalog builds.
- `scripts/validate-commerce.mjs`: production placeholder, claim, policy-link, encoding, and trademark checks.
- `src/components/CommerceNotice.tsx`: compact sales-policy strip.
- `src/components/CategoryNav.tsx`: responsive seven-category rail.
- `src/components/PaymentMarks.tsx`: non-interactive payment-options presentation.
- `src/components/Nav.tsx`: integrates the new top-of-site hierarchy.
- `src/components/Footer.tsx`: five-zone premium-commerce footer.
- `src/components/LegalPage.tsx`: policy navigation, dates, and contact treatment.
- `src/app/shipping/page.tsx`: shipping and fulfillment policy.
- `src/app/cookies/page.tsx`: cookie and privacy choices.
- `src/app/accessibility/page.tsx`: accessibility statement.
- `src/app/contact/page.tsx`: deployment-configured customer-support channels.
- `src/app/privacy/page.tsx`: revised privacy disclosures.
- `src/app/refund/page.tsx`: seven-day voluntary-return policy.
- `src/app/terms/page.tsx`: revised commerce terms.
- `src/app/checkout/page.tsx`: removes mock card collection and flat Colorado tax.

### Task 1: Centralize commerce configuration and public text normalization

**Files:**
- Create: `src/lib/site-config.ts`
- Create: `src/lib/data/storefront-text.ts`
- Create: `src/lib/data/storefront-text.test.ts`
- Modify: `scripts/catalog/build-storefront.mjs`
- Create: `scripts/catalog/build-storefront.test.mjs`
- Modify: `package.json`

- [ ] **Step 1: Write failing storefront-text tests**

Cover:

```ts
expect(normalizeStorefrontText('EDGE® Leader Management Box'))
  .toBe('Waterproof Leader Management Box');
expect(normalizeStorefrontText('Berkley® Line Counter'))
  .toBe('Berkley Line Counter');
expect(containsTrademarkMark('StowAway™ Box')).toBe(true);
```

Run:

```bash
npm test -- --run src/lib/data/storefront-text.test.ts
```

Expected: FAIL because normalization does not exist.

- [ ] **Step 2: Implement deterministic normalization**

Create a small series-name map for approved public merchandising names and a
generic fallback that strips `®`, `™`, and `©`, repairs whitespace, and leaves
manufacturer identity intact when needed.

- [ ] **Step 3: Define commerce configuration**

Include:

```ts
export const siteConfig = {
  mode: process.env.NEXT_PUBLIC_SITE_MODE === 'production'
    ? 'production'
    : 'preview',
  returnWindowDays: 7,
  freeShippingThresholdUsd: 75,
  shippingRegion: 'United States',
  company: {
    legalName: process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME ?? '',
    mailingAddress: process.env.NEXT_PUBLIC_COMPANY_ADDRESS ?? '',
    supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? '',
    privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL ?? '',
    accessibilityEmail: process.env.NEXT_PUBLIC_ACCESSIBILITY_EMAIL ?? '',
    phone: process.env.NEXT_PUBLIC_SUPPORT_PHONE ?? '',
  },
  displayedPayments: ['visa', 'mastercard', 'amex', 'paypal', 'apple-pay'],
} as const;
```

- [ ] **Step 4: Normalize generated catalog text**

Make `build-storefront.mjs` normalize title, description, alt text, option
labels, and public attributes while leaving
`catalog/verified-fishing-products.json` untouched.

- [ ] **Step 5: Test and rebuild the catalog**

Run:

```bash
node --test scripts/catalog/build-storefront.test.mjs
npm run catalog:build
rg "[®™©]" src/lib/data/real-products.generated.json
```

Expected: tests PASS and `rg` returns no match.

- [ ] **Step 6: Commit**

```bash
git add src/lib/site-config.ts src/lib/data/storefront-text.ts \
  src/lib/data/storefront-text.test.ts scripts/catalog/build-storefront.mjs \
  scripts/catalog/build-storefront.test.mjs package.json \
  src/lib/data/real-products.generated.json
git commit -m "refactor: normalize storefront commerce data"
```

### Task 2: Build the category-led global header

**Files:**
- Create: `src/lib/data/navigation.ts`
- Create: `src/components/CommerceNotice.tsx`
- Create: `src/components/CategoryNav.tsx`
- Create: `src/components/CategoryNav.test.tsx`
- Modify: `src/components/Nav.tsx`
- Modify: `src/components/Nav.test.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Write failing header tests**

Assert:

- commerce notice exposes free shipping, seven-day returns, and order help;
- category navigation contains exactly seven category links;
- current `?cat=` or pathname state receives `aria-current`;
- internal-page spacer accounts for all header rows;
- mobile category rail is horizontally scrollable and keyboard reachable.

- [ ] **Step 2: Add shared navigation data**

Export `categoryNavigation`, `primaryNavigation`, `helpNavigation`, and
`legalNavigation`. Every category link must use `/shop?cat=<slug>`.

- [ ] **Step 3: Implement CommerceNotice**

Use substantiated values from `siteConfig`. Do not say secure checkout or
accepted payments.

- [ ] **Step 4: Implement CategoryNav**

Use semantic navigation with `aria-label="Shop by category"`, visible focus,
an active underline, `overflow-x-auto`, and `whitespace-nowrap`.

- [ ] **Step 5: Integrate with Nav**

Preserve the existing accessible mobile dialog and cart behavior. Replace
duplicate `Collections` and `Journal` entries with focused Shop, About, and
Help routes. Update fixed offsets and the internal-page spacer.

- [ ] **Step 6: Reduce homepage hero height**

Keep existing imagery and art direction. Reduce the desktop and mobile minimum
height enough to surface the first shopping section sooner without recropping
the source image.

- [ ] **Step 7: Run and commit**

```bash
npm test -- --run src/components/Nav.test.tsx \
  src/components/CategoryNav.test.tsx src/app/page.test.tsx
git add src/lib/data/navigation.ts src/components/CommerceNotice.tsx \
  src/components/CategoryNav.tsx src/components/CategoryNav.test.tsx \
  src/components/Nav.tsx src/components/Nav.test.tsx src/app/page.tsx \
  src/app/layout.tsx
git commit -m "feat: add category-led commerce header"
```

### Task 3: Rebuild the footer and payment-options strip

**Files:**
- Create: `src/components/PaymentMarks.tsx`
- Create: `src/components/PaymentMarks.test.tsx`
- Create: `src/components/Footer.test.tsx`
- Modify: `src/components/Footer.tsx`
- Modify: `src/components/TrustStrip.tsx`
- Modify: `src/lib/data/brand.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

- [ ] **Step 1: Add the closest maintained brand-icon library**

Run:

```bash
npm install react-icons
```

Use `SiVisa`, `SiMastercard`, `SiAmericanexpress`, `SiPaypal`, and
`SiApplepay`; do not draw approximate payment logos.

- [ ] **Step 2: Write failing footer/payment tests**

Assert that payment marks:

- render under the visible heading `Payment options`;
- are non-interactive;
- have an accessible grouped label;
- match `siteConfig.displayedPayments`.

Assert the footer exposes every category and all policy routes.

- [ ] **Step 3: Remove unsupported trust claims**

Replace:

- `Built in Colorado` with `Angler-selected`;
- `Lifetime repair` with `Seven-day returns`;
- `Premium materials` with `Verified product details`;
- retain the configured free-shipping threshold.

- [ ] **Step 4: Implement the five-zone footer**

Build brand, Shop, Help, Company/Legal, payment, and final disclosure zones.
Preview mode shows `Company details supplied before launch` instead of a fake
legal entity or email.

- [ ] **Step 5: Run and commit**

```bash
npm test -- --run src/components/PaymentMarks.test.tsx \
  src/components/Footer.test.tsx src/components/design-foundation.test.tsx
git add package.json package-lock.json src/components/PaymentMarks.tsx \
  src/components/PaymentMarks.test.tsx src/components/Footer.tsx \
  src/components/Footer.test.tsx src/components/TrustStrip.tsx \
  src/lib/data/brand.ts
git commit -m "feat: rebuild commerce footer"
```

### Task 4: Expand the policy and customer-support route system

**Files:**
- Modify: `src/components/LegalPage.tsx`
- Create: `src/components/LegalPage.test.tsx`
- Create: `src/app/shipping/page.tsx`
- Create: `src/app/cookies/page.tsx`
- Create: `src/app/accessibility/page.tsx`
- Create: `src/app/contact/page.tsx`

- [ ] **Step 1: Write failing policy-shell tests**

Assert consistent updated date, attorney-review notice in preview mode, policy
navigation, table of contents, and pending deployment contact notice.

- [ ] **Step 2: Upgrade LegalPage**

Add optional `sections` navigation and use `siteConfig` for contact/preview
status. Keep readable line length and semantic headings.

- [ ] **Step 3: Add Shipping & Delivery**

Cover regions, processing estimates, tracking, address accuracy, split
shipments, delays, loss/damage, cancellation, and refund choice. Avoid a
shipping-speed promise that cannot be substantiated.

- [ ] **Step 4: Add Cookie & Privacy Choices**

Document essential local storage used by cart, auth preview, and UI state.
State optional analytics/advertising are inactive unless enabled.

- [ ] **Step 5: Add Accessibility and Contact**

Target WCAG 2.2 AA without claiming certification. Route order, return,
privacy, accessibility, and legal requests through deployment configuration.

- [ ] **Step 6: Run and commit**

```bash
npm test -- --run src/components/LegalPage.test.tsx
git add src/components/LegalPage.tsx src/components/LegalPage.test.tsx \
  src/app/shipping src/app/cookies src/app/accessibility src/app/contact
git commit -m "feat: add commerce policy routes"
```

### Task 5: Rewrite privacy, seven-day returns, and terms

**Files:**
- Modify: `src/app/privacy/page.tsx`
- Modify: `src/app/refund/page.tsx`
- Modify: `src/app/terms/page.tsx`
- Create: `src/app/policies.test.tsx`

- [ ] **Step 1: Write failing policy-content tests**

Check:

- exactly seven calendar days for voluntary return requests;
- damaged, defective, missing, and incorrect orders are treated separately;
- privacy contains verification, authorized-agent, appeal, retention, GPC,
  sensitive-data, and children's sections;
- terms contain order acceptance, third-party brand, manufacturer warranty,
  force-majeure, and no unreviewed arbitration clause.

- [ ] **Step 2: Rewrite privacy policy**

Match actual localStorage/mock behavior and condition future service
disclosures on configuration. Include Colorado rights without claiming CPA
applies below statutory thresholds.

- [ ] **Step 3: Rewrite returns policy**

Request within seven calendar days of delivery, ship within seven days of
authorization, unused/original condition, customer-paid change-of-mind return
shipping, and separate remedies for damaged/defective/incorrect orders.

- [ ] **Step 4: Rewrite terms**

Add commerce lifecycle and third-party-product provisions. Do not add
arbitration, class waiver, or jury waiver.

- [ ] **Step 5: Run and commit**

```bash
npm test -- --run src/app/policies.test.tsx
git add src/app/privacy/page.tsx src/app/refund/page.tsx \
  src/app/terms/page.tsx src/app/policies.test.tsx
git commit -m "feat: strengthen commerce policies"
```

### Task 6: Correct checkout, tax, product, and marketing claims

**Files:**
- Modify: `src/app/checkout/page.tsx`
- Modify: `src/app/cart/page.tsx`
- Modify: `src/lib/format.ts`
- Modify: `src/lib/format.test.ts`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/page.tsx`
- Modify: `src/lib/data/brand.ts`

- [ ] **Step 1: Write failing tax/claim tests**

Delete the fixed `coTax` behavior. Assert preview checkout shows `Calculated at
live checkout`, never collects card fields, and never says an order was
charged.

- [ ] **Step 2: Remove mock card collection**

Payment step explains that checkout is a product preview and no payment is
collected. Display payment options as presentation only.

- [ ] **Step 3: Remove flat tax**

Use:

```ts
export function estimatedTax(): null {
  return null;
}
```

Totals in preview exclude tax and explain it will be calculated by the live,
destination-aware checkout.

- [ ] **Step 4: Remove unsupported claims and repair encoding**

Remove `Designed and tested in Colorado`, `Lifetime repair`, private-label
manufacturing language, broken punctuation, and corrupted copyright glyphs.

- [ ] **Step 5: Run and commit**

```bash
npm test -- --run src/lib/format.test.ts src/app/page.test.tsx
git add src/app/checkout/page.tsx src/app/cart/page.tsx src/lib/format.ts \
  src/lib/format.test.ts src/app/layout.tsx src/app/about/page.tsx \
  src/app/page.tsx src/lib/data/brand.ts
git commit -m "fix: align checkout and marketing claims"
```

### Task 7: Add a production commerce validation gate

**Files:**
- Create: `scripts/validate-commerce.mjs`
- Create: `scripts/validate-commerce.test.mjs`
- Modify: `package.json`
- Modify: `docs/HANDOFF.md`

- [ ] **Step 1: Write validator tests**

Reject:

- `.example`, blank, or bracketed production contact details;
- public `®`, `™`, and `©`;
- mojibake markers and replacement characters;
- missing policy routes;
- fixed `2.9%` checkout tax;
- unsupported `lifetime repair`, `designed and tested`, or `accepted payments`;
- production mode without legal name, address, and required contacts.

- [ ] **Step 2: Implement validator**

Add:

```json
{
  "commerce:validate": "node scripts/validate-commerce.mjs",
  "commerce:test": "node --test scripts/validate-commerce.test.mjs"
}
```

Preview validation may report pending deployment fields as warnings.
Production validation exits 1.

- [ ] **Step 3: Document deployment inputs**

List every required environment variable and the final attorney/tax/payment
review checklist in `docs/HANDOFF.md`.

- [ ] **Step 4: Run and commit**

```bash
npm run commerce:test
npm run commerce:validate
git add scripts/validate-commerce.mjs scripts/validate-commerce.test.mjs \
  package.json docs/HANDOFF.md
git commit -m "feat: gate production commerce claims"
```

### Task 8: Full verification and visual acceptance

**Files:**
- Modify only files required by findings.

- [ ] **Step 1: Run data and policy validation**

```bash
npm run catalog:validate
npm run commerce:test
npm run commerce:validate
```

- [ ] **Step 2: Run full tests**

```bash
npm test
```

Expected: zero failed test files and zero failed tests.

- [ ] **Step 3: Run static export**

```bash
npm run build
```

Expected: exit 0 and static routes for all seven policies/support pages plus
all product routes.

- [ ] **Step 4: Check generated files**

```bash
rg "[®™©�]" src/app src/components src/lib/data/real-products.generated.json
rg -i "lifetime repair|designed and tested|tax \\(co 2\\.9%\\)|accepted payments" \
  src/app src/components src/lib
```

Expected: no prohibited public output.

- [ ] **Step 5: Visual and keyboard QA**

Using the user-approved browser, inspect `/`, `/shop`, one product, footer, and
all policy routes at 390px, 768px, and 1440px. Verify header layering, category
rail, footer density, official payment icons, focus order, mobile menu, and
absence of horizontal overflow.

- [ ] **Step 6: Final commit**

```bash
git add -A
git commit -m "fix: complete commerce policy QA"
```

