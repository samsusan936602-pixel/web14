# Driftline catalog sourcing

Updated: 2026-07-18

The active storefront contains exactly 140 traceable real-world procurement
candidates. It no longer contains the former conceptual private-label SKUs.

## Catalog composition

| Driftline category | Products |
| --- | ---: |
| Line storage | 20 |
| Hook boxes | 20 |
| Lure storage | 20 |
| Tools | 20 |
| Tackle bags | 20 |
| Waterproof gear | 20 |
| Electronics and accessories | 20 |
| Total | 140 |

One hundred thirty-nine records use manufacturer-authorized product sheets distributed
through Open Icecat. The New Zealand Strike Indicator Tool Kit uses the
manufacturer's public dealer resources and retains its stated usage conditions.
No competitor storefront was copied.

Every catalog record retains brand, GTIN when supplied, manufacturer code,
original product category, source URL, source type, and catalog status in its
`attributes`. All 326 product images are stored locally as WebP under
`public/images/driftline/products/`; the storefront does not hotlink product
media at runtime.

Prices are Driftline planning retail values. Stock is an initial procurement
plan. Neither represents a supplier quote or live supplier inventory. Before a
purchase order or public launch, verify wholesale availability, MOQ, landed
cost, territory rights, warranty, product fit, and current image/reseller
authorization with each supplier.

## Rebuild workflow

```bash
node scripts/crawl-open-icecat.mjs
node scripts/build-real-catalog.mjs
py scripts/convert-catalog-images.py
```

The checked-in `src/lib/data/real-products.generated.json` and local image files
allow normal offline tests and static exports without running the sourcing
workflow.
