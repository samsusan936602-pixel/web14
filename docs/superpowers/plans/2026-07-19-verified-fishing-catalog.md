# Verified Fishing Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the rejected 140-SKU draft with at least 20 verified fishing-product families in each of seven categories, using licensed high-resolution media and consistent premium-commerce presentation.

**Architecture:** A checked-in sourcing manifest is the source of truth for product families, variants, rights evidence, and media roles. Validation and image-processing scripts fail before storefront JSON is generated when relevance, uniqueness, licensing, or resolution requirements are not met. The frontend consumes family-aware generated data through the existing API-facing `Product` boundary while rendering square contain-fit product media and grouped variants.

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Zustand, Node.js catalog scripts, Python Pillow image processing, Vitest, Testing Library, Playwright, static export.

---

## File Structure

- `catalog/verified-fishing-products.json`: reviewed product-family and variant source records.
- `catalog/source-policy.json`: allowed source types, rejected source categories, and image quality thresholds.
- `catalog/rejected-candidates.json`: machine-readable rejection evidence; never imported by the storefront.
- `scripts/catalog/schema.mjs`: runtime manifest validation and normalization.
- `scripts/catalog/validate-manifest.mjs`: family counts, relevance, identity, source, rights, and media validation.
- `scripts/catalog/download-media.mjs`: deterministic downloading with content-type, checksum, and retry handling.
- `scripts/catalog/process-media.py`: square-canvas WebP processing without packshot cropping.
- `scripts/catalog/build-storefront.mjs`: family-aware storefront JSON generation.
- `scripts/catalog/audit-report.mjs`: sourcing and quality audit report generation.
- `src/lib/data/catalog-types.ts`: family-aware storefront grouping types.
- `src/lib/data/catalog.ts`: family grouping and product lookup.
- `src/lib/data/sourced-products.ts`: generated catalog adapter.
- `src/lib/data/verified-products.generated.json`: generated API-facing product variants.
- `src/components/ProductMedia.tsx`: role-aware packshot/lifestyle renderer.
- `src/components/ProductCard.tsx`: one family per card, swatches, alternate-angle hover.
- `src/components/ProductView.tsx`: variant-aware square gallery.
- `src/lib/store/cart.ts`: persisted-cart cleanup for removed product IDs.
- `docs/catalog-sourcing.md`: human-readable rights, resolution, family-count, and procurement report.

### Task 1: Quarantine the rejected draft and define catalog types

**Files:**
- Create: `src/lib/data/catalog-types.ts`
- Modify: `src/lib/api/types.ts`
- Modify: `src/lib/data/catalog.ts`
- Test: `src/lib/data/catalog.test.ts`

- [ ] **Step 1: Write failing family-grouping tests**

Add fixtures with two color variants sharing `attributes['Family ID']` and one
unrelated family. Assert that `groupCatalogProducts` returns two groups and that
the two color variants remain in one group regardless of their ID suffix.

```ts
const black = productFixture({
  id: 'fishpond-thunderhead-black',
  attributes: { 'Family ID': 'fishpond-thunderhead', Color: 'Black' },
});
const riverbed = productFixture({
  id: 'fishpond-thunderhead-riverbed',
  attributes: { 'Family ID': 'fishpond-thunderhead', Color: 'Riverbed' },
});

expect(groupCatalogProducts([black, riverbed])).toHaveLength(1);
expect(groupCatalogProducts([black, riverbed])[0].variants).toHaveLength(2);
```

- [ ] **Step 2: Run the catalog test and verify failure**

Run:

```bash
npm test -- --run src/lib/data/catalog.test.ts
```

Expected: FAIL because grouping still depends on the legacy `ink|moss|amber`
suffix.

- [ ] **Step 3: Add family-aware types**

Add `ProductMediaRole` and `ProductMedia` to `src/lib/api/types.ts`:

```ts
export type ProductMediaRole =
  | 'packshot'
  | 'alternate'
  | 'interior'
  | 'detail'
  | 'scale'
  | 'lifestyle';

export interface ProductMedia {
  src: string;
  alt: string;
  role: ProductMediaRole;
  sourceUrl: string;
  rightsBasis: string;
  sourceWidth: number;
  sourceHeight: number;
}
```

Create `src/lib/data/catalog-types.ts`:

```ts
import type { Product } from '@/lib/api/types';

export interface CatalogProduct {
  familyId: string;
  slug: string;
  primary: Product;
  variants: Product[];
}
```

Add optional `media?: ProductMedia[]` to `Product` so the existing `images`
array remains compatible with cart, API, and static routes during migration.

- [ ] **Step 4: Group by recorded family ID**

Implement:

```ts
const familyIdOf = (product: Product) =>
  product.attributes['Family ID'] || product.id;

export function groupCatalogProducts(products: readonly Product[]) {
  const groups = new Map<string, Product[]>();
  for (const product of products) {
    const familyId = familyIdOf(product);
    groups.set(familyId, [...(groups.get(familyId) ?? []), product]);
  }
  return Array.from(groups, ([familyId, variants]) => ({
    familyId,
    slug: familyId,
    primary: variants[0],
    variants,
  }));
}
```

- [ ] **Step 5: Run tests and commit**

Run:

```bash
npm test -- --run src/lib/data/catalog.test.ts
```

Expected: PASS.

Commit:

```bash
git add src/lib/api/types.ts src/lib/data/catalog-types.ts src/lib/data/catalog.ts src/lib/data/catalog.test.ts
git commit -m "refactor: group catalog by verified product family"
```

### Task 2: Establish source policy and manifest validation

**Files:**
- Create: `catalog/source-policy.json`
- Create: `catalog/verified-fishing-products.json`
- Create: `catalog/rejected-candidates.json`
- Create: `scripts/catalog/schema.mjs`
- Create: `scripts/catalog/validate-manifest.mjs`
- Create: `scripts/catalog/validate-manifest.test.mjs`
- Modify: `package.json`

- [ ] **Step 1: Write validation tests**

Cover these explicit failures:

- fewer than 20 distinct families in a category;
- repeated `familyId`;
- repeated manufacturer model in two families;
- missing brand, model, source URL, checked date, or procurement URL;
- `imageRights.type` outside `brand-syndication`, `manufacturer-media`,
  `supplier-feed`, or `open-license`;
- any media record whose `authenticity` is not
  `real-product-photography`;
- packshot under 1200 pixels on the longest source side;
- office storage, automotive inspection lamps, tablet cases, and laptop cases;
- a variant counted as a separate family.

Run:

```bash
node --test scripts/catalog/validate-manifest.test.mjs
```

Expected: FAIL because the validator does not exist.

- [ ] **Step 2: Define the policy**

Use:

```json
{
  "requiredCategories": [
    "line-storage",
    "hook-boxes",
    "lure-storage",
    "tools",
    "tackle-bags",
    "waterproof",
    "electronics"
  ],
  "minimumFamiliesPerCategory": 20,
  "minimumMainImageLongestSide": 1200,
  "preferredMainImageLongestSide": 1600,
  "aiGeneratedMediaAllowed": false,
  "allowedRightsTypes": [
    "brand-syndication",
    "manufacturer-media",
    "supplier-feed",
    "open-license"
  ],
  "rejectedOriginalCategories": [
    "Storage Boxes",
    "Inspection Lamps",
    "Tablet Cases",
    "Laptop Cases"
  ]
}
```

- [ ] **Step 3: Implement deterministic manifest validation**

Export `validateManifest(manifest, policy)` returning `{ errors, summary }`.
Errors include the family ID and exact failed rule. The CLI exits with status 1
when `errors.length > 0` and prints per-category distinct-family totals.

- [ ] **Step 4: Seed an empty active manifest and quarantine evidence**

Set `verified-fishing-products.json` to `[]`. Populate
`rejected-candidates.json` from the current generated catalog with:
`id`, `title`, `category`, `originalCategory`, and a rejection reason. This
prevents the current Leitz, Philips, generic tablet-case, and duplicated-color
records from remaining active during reconstruction.

- [ ] **Step 5: Add commands**

Add:

```json
{
  "catalog:validate": "node scripts/catalog/validate-manifest.mjs",
  "catalog:test": "node --test scripts/catalog/*.test.mjs"
}
```

- [ ] **Step 6: Verify and commit**

Run:

```bash
npm run catalog:test
npm run catalog:validate
```

Expected: tests PASS; validation FAILS with all seven categories reporting
`0/20`. The failure is intentional until Task 4 populates verified data.

Commit:

```bash
git add package.json catalog scripts/catalog
git commit -m "feat: enforce verified catalog source policy"
```

### Task 3: Build the licensed-media pipeline

**Files:**
- Create: `scripts/catalog/download-media.mjs`
- Create: `scripts/catalog/download-media.test.mjs`
- Replace: `scripts/convert-catalog-images.py`
- Create: `scripts/catalog/process-media.py`
- Create: `scripts/catalog/test_process_media.py`
- Create: `public/images/driftline/products/verified/.gitkeep`
- Modify: `.gitignore`

- [ ] **Step 1: Test download validation**

Use a local HTTP fixture and assert rejection of HTML responses, files over the
configured limit, checksum mismatches, and a response whose decoded dimensions
do not match the manifest.

Run:

```bash
node --test scripts/catalog/download-media.test.mjs
```

Expected: FAIL before implementation.

- [ ] **Step 2: Implement downloader**

For each manifest media record, require `sourceUrl`, `rightsBasis`,
`sourceWidth`, `sourceHeight`, and `sha256` when the supplier provides one.
Download to `output/catalog-source-media/<familyId>/`, retry three times, and
write a deterministic `output/catalog-download-report.json`.

- [ ] **Step 3: Test square-canvas processing**

Generate landscape and portrait fixture images in memory. Assert:

- output is exactly 1600 by 1600;
- no source pixels are cropped;
- the object is centered with neutral `#f5f1e8` padding;
- a 900-pixel source is rejected;
- a lifestyle image is resized without the packshot padding rule.

Run:

```bash
python -m unittest scripts.catalog.test_process_media
```

Expected: FAIL before implementation.

- [ ] **Step 4: Implement image processing**

For packshots:

```py
canvas = Image.new("RGB", (1600, 1600), "#f5f1e8")
image.thumbnail((1376, 1376), Image.Resampling.LANCZOS)
x = (1600 - image.width) // 2
y = (1600 - image.height) // 2
canvas.paste(image, (x, y))
canvas.save(target, "WEBP", quality=90, method=6)
```

Reject sources whose longest side is below 1200; do not upscale them into
acceptance.

- [ ] **Step 5: Verify and commit**

Run both media test suites. Expected: PASS.

Commit:

```bash
git add -A .gitignore scripts public/images/driftline/products/verified/.gitkeep
git commit -m "feat: add licensed high-resolution media pipeline"
```

### Task 4: Research and import 140 verified fishing-product families

**Files:**
- Modify: `catalog/verified-fishing-products.json`
- Modify: `catalog/rejected-candidates.json`
- Create: `docs/catalog-source-review.md`

- [ ] **Step 1: Build candidate lists from purpose-built brands**

Use manufacturer or authorized-syndication sources and record candidates from
these product domains:

- Line storage: leader/tippet wallets, line spool boxes, rig winders, spool
  tenders, and line dispensers.
- Hook boxes: fly boxes, terminal-tackle boxes, magnetic hook boxes, and
  waterproof hook organizers.
- Lure storage: hard-bait trays, soft-plastic binders, spinnerbait boxes,
  terminal trays, and modular lure boxes.
- Tools: fishing pliers, nippers, knot tools, hook removers, line cutters,
  sharpeners, retractors, and fish-care tools.
- Tackle bags: fishing slings, hip packs, chest packs, boat bags, tackle
  backpacks, and tackle totes.
- Waterproof: submersible fishing packs, dry bags, waterproof pouches,
  waterproof tackle boxes, and boat-storage systems.
- Electronics: fishing scales, bite alarms, line counters, fishing-specific
  lights, GPS trackers, waterproof power products, and small sonar accessories;
  rods and reels remain excluded.

- [ ] **Step 2: Verify every candidate**

For each family, record:

```json
{
  "familyId": "brand-model-slug",
  "category": "hook-boxes",
  "brand": "Brand",
  "familyName": "Commercial model name",
  "manufacturerModel": "Model or MPN",
  "gtin": "GTIN when published",
  "sourceUrl": "https://manufacturer.example/product",
  "procurementUrl": "https://authorized-supplier.example/product",
  "checkedAt": "2026-07-19",
  "fishingUseEvidence": "Manufacturer-stated purpose",
  "imageRights": {
    "type": "manufacturer-media",
    "basis": "Recorded merchant/media-library permission",
    "evidenceUrl": "https://manufacturer.example/media-terms"
  },
  "mediaAuthenticity": "real-product-photography",
  "variants": [],
  "planning": {
    "priceUsd": 99,
    "stock": 8,
    "basis": "Comparable authorized-retail pricing checked on 2026-07-19"
  }
}
```

Reject a candidate rather than inventing fishing relevance or image permission.
Reject it as well when authentic real-product photography cannot be verified;
no packshot, detail image, or lifestyle scene may be AI-generated.

- [ ] **Step 3: Enforce category and family diversity**

Each category must include at least 20 distinct family IDs and avoid rows
dominated by one model or brand. No single brand may supply more than 40 percent
of a category unless the source review documents why the category lacks
licensed alternatives.

- [ ] **Step 4: Validate before downloading**

Run:

```bash
npm run catalog:validate
```

Expected: PASS with seven category lines at `20/20` or higher and zero rights,
identity, relevance, or resolution errors.

- [ ] **Step 5: Download and process accepted media**

Run:

```bash
node scripts/catalog/download-media.mjs
python scripts/catalog/process-media.py
```

Expected: every main image produces a 1600-by-1600 WebP and the report contains
zero failed packshots.

- [ ] **Step 6: Write the source review and commit**

The review lists category counts, family counts, brand distribution, image
rights types, minimum/median source dimensions, rejected candidates, and
procurement caveats.

Commit:

```bash
git add catalog/verified-fishing-products.json catalog/rejected-candidates.json docs/catalog-source-review.md public/images/driftline/products/verified
git commit -m "data: import verified fishing product families"
```

### Task 5: Generate the storefront catalog

**Files:**
- Create: `scripts/catalog/build-storefront.mjs`
- Create: `scripts/catalog/build-storefront.test.mjs`
- Create: `scripts/catalog/audit-report.mjs`
- Replace: `src/lib/data/real-products.generated.json`
- Create: `src/lib/data/verified-products.generated.json`
- Modify: `src/lib/data/sourced-products.ts`
- Modify: `src/lib/data/products.ts`
- Modify: `docs/catalog-sourcing.md`

- [ ] **Step 1: Write generator tests**

Assert that:

- one family with three colors generates three API-facing variants;
- all variants contain the same `Family ID`;
- `images[0]` is the variant packshot;
- structured `media` retains packshot and lifestyle roles;
- pricing and stock come only from planning fields;
- no rating or reviews are invented;
- every generated product route ID is unique.

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
node --test scripts/catalog/build-storefront.test.mjs
```

Expected: FAIL before generator implementation.

- [ ] **Step 3: Implement the generator**

Generate one `Product` per concrete variant while preserving:

```js
attributes: {
  Brand: family.brand,
  'Family ID': family.familyId,
  'Manufacturer model': family.manufacturerModel,
  'Source URL': family.sourceUrl,
  'Procurement URL': family.procurementUrl,
  'Image rights basis': family.imageRights.basis,
  'Price basis': family.planning.basis,
  'Stock basis': 'Initial procurement plan — not live supplier inventory'
}
```

Set `rating: 0` and `reviews: 0`.

- [ ] **Step 4: Switch the active catalog**

Import only `verified-products.generated.json`. Remove active references to
`real-products.generated.json`, the legacy Icecat selection script, and the
rejected product image folder.

- [ ] **Step 5: Generate audit documentation**

Run:

```bash
node scripts/catalog/audit-report.mjs
```

Expected: `docs/catalog-sourcing.md` reports verified family totals rather than
raw SKU totals.

- [ ] **Step 6: Test and commit**

Run:

```bash
npm run catalog:test
npm test -- --run src/lib/data/catalog.test.ts src/lib/data/sourced-products.test.ts
```

Expected: PASS.

Commit:

```bash
git add scripts/catalog src/lib/data docs/catalog-sourcing.md
git commit -m "feat: generate family-aware fishing storefront catalog"
```

### Task 6: Rebuild the collection card and responsive grid

**Files:**
- Create: `src/components/ProductMedia.tsx`
- Create: `src/components/ProductMedia.test.tsx`
- Modify: `src/components/ProductCard.tsx`
- Modify: `src/components/ProductCard.test.tsx`
- Modify: `src/app/shop/page.tsx`
- Modify: `src/app/shop/page.test.tsx`

- [ ] **Step 1: Write visual-behavior tests**

Assert that:

- packshot media uses `object-contain`;
- the card image stage is square;
- only one card renders for multiple color variants;
- swatch selection updates title, price, SKU image, and quick-add payload;
- hover media is an alternate angle, never an unrelated lifestyle crop;
- names use a two-line clamp;
- empty ratings do not show a star or fabricated “New” review state.

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
npm test -- --run src/components/ProductMedia.test.tsx src/components/ProductCard.test.tsx src/app/shop/page.test.tsx
```

Expected: FAIL against the current 4:5 `object-cover` card.

- [ ] **Step 3: Implement role-aware media**

`ProductMedia` renders packshots with:

```tsx
className="h-full w-full object-contain p-[8%]"
```

It renders only `role === 'lifestyle'` with `object-cover`. The component keeps
a square wrapper and stable dimensions during hover swaps.

- [ ] **Step 4: Implement the premium card**

Use one family card, compact swatches, two-line name clamp, brand, price, and a
plain variant count. Keep quick add disabled until a concrete in-stock variant
is selected.

- [ ] **Step 5: Update the grid**

Use:

```ts
const catalogGridClasses =
  'grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 xl:gap-x-5';
```

At the smallest supported width, switch to one column if a 390-pixel QA pass
shows product names or controls becoming illegible.

- [ ] **Step 6: Test and commit**

Run the three targeted suites. Expected: PASS.

Commit:

```bash
git add src/components/ProductMedia.tsx src/components/ProductMedia.test.tsx src/components/ProductCard.tsx src/components/ProductCard.test.tsx src/app/shop/page.tsx src/app/shop/page.test.tsx
git commit -m "feat: present verified product families in premium grid"
```

### Task 7: Rebuild product-detail media and persisted-cart migration

**Files:**
- Modify: `src/components/ProductView.tsx`
- Modify: `src/components/ProductView.test.tsx`
- Modify: `src/lib/store/cart.ts`
- Modify: `src/lib/store/cart.test.ts`

- [ ] **Step 1: Write gallery and migration tests**

Assert that:

- the main product image is square and contain-fit for packshots;
- thumbnails expose media-role-specific alt text;
- selecting a color resets to that variant's first packshot;
- lifestyle media may cover its frame;
- stale persisted cart IDs are removed;
- a valid current product remains in the cart.

- [ ] **Step 2: Run tests and verify failure**

Run:

```bash
npm test -- --run src/components/ProductView.test.tsx src/lib/store/cart.test.ts
```

Expected: FAIL against the legacy suffix grouping and 4:5 cover gallery.

- [ ] **Step 3: Implement the gallery**

Use `selected.media ?? selected.images.map(...)` as the gallery source. Render a
square main stage, contain-fit packshots, role-aware thumbnails, mobile
horizontal snap, and desktop thumbnail rail.

- [ ] **Step 4: Migrate persisted cart data**

Increment the Zustand persist version and remove items whose `productId` is not
present in the active verified catalog. Preserve quantity for valid items.

- [ ] **Step 5: Test and commit**

Run the targeted suites. Expected: PASS.

Commit:

```bash
git add src/components/ProductView.tsx src/components/ProductView.test.tsx src/lib/store/cart.ts src/lib/store/cart.test.ts
git commit -m "feat: add variant-aware product gallery migration"
```

### Task 8: Full verification, browser QA, and handoff

**Files:**
- Modify: `scripts/qa-catalog.playwright.js`
- Modify: `docs/HANDOFF.md`
- Modify: `public/images/driftline/ASSET-SOURCES.md`

- [ ] **Step 1: Expand automated browser QA**

Check desktop 1600-by-900, medium 1024-by-768, and mobile 390-by-844. Visit all
seven categories and assert at least 20 family cards each. Open a multi-variant
family, switch color, inspect the gallery, and add the selected SKU to cart.

- [ ] **Step 2: Run catalog gates**

Run:

```bash
npm run catalog:test
npm run catalog:validate
node scripts/catalog/audit-report.mjs
```

Expected: PASS; seven categories each report at least 20 families.

- [ ] **Step 3: Run the full test suite**

Run:

```bash
npm test -- --run --pool=threads --maxWorkers=1 --fileParallelism=false
```

Expected: all suites PASS.

- [ ] **Step 4: Build the static export**

Run:

```bash
npm run build
```

Expected: PASS with one static product route for every generated variant and no
missing media.

- [ ] **Step 5: Run browser QA**

Serve `out/`, run the Playwright catalog QA, and capture:

- all-products desktop viewport;
- one complete category;
- selected color-variant state;
- product-detail packshot;
- product-detail lifestyle image;
- mobile collection grid.

Reject the build for cropping, broken images, repeated colorway cards,
horizontal overflow, text clipping, or inconsistent image-stage heights.

- [ ] **Step 6: Update handoff and commit**

Document verified family counts, variant counts, source-rights distribution,
minimum/median image dimensions, pricing/stock caveats, and exact regeneration
commands.

Commit:

```bash
git add scripts/qa-catalog.playwright.js docs/HANDOFF.md public/images/driftline/ASSET-SOURCES.md
git commit -m "docs: hand off verified fishing catalog"
```
