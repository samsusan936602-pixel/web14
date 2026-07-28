# Driftline Verified Fishing Catalog Redesign

Date: 2026-07-19

## Objective

Replace the current 140-SKU procurement draft with a catalog that genuinely
represents Driftline's high-end fishing lifestyle assortment. Each storefront
category must contain at least 20 distinct product families. Colorways, sizes,
and capacities are variants of a family and never count toward the 20-family
minimum.

The catalog must exclude fishing rods and reels.

## Catalog Scope

The seven required categories are:

1. Line storage
2. Hook boxes
3. Lure storage
4. Fishing tools
5. Tackle bags
6. Waterproof gear
7. Fishing electronics and small electronic accessories

Every accepted product must be purpose-built for fishing or have an explicit,
credible outdoor-fishing use stated by the manufacturer. General office
storage, automotive workshop lamps, generic tablet cases, and other products
that require invented fishing positioning are rejected.

## Product-Family Counting

A product family is a distinct commercial model with its own model name or
manufacturer model number and a meaningfully different form or function.

- Different colors of the same model are variants.
- Different capacities are variants when the construction and intended use are
  otherwise the same.
- A materially different size that changes the product's fishing use may be a
  separate family only when the manufacturer markets it as a distinct model.
- Bundles count separately only when the bundle has its own manufacturer SKU
  and purchasable product page.
- Repeated reseller listings of the same manufacturer model count once.

The acceptance gate is at least 20 verified families in every category, not
merely 20 SKUs.

## Source and Rights Requirements

Each product record must retain:

- Brand
- Manufacturer model name
- Manufacturer part number or GTIN when available
- Public source URL
- Product-data source
- Image source
- Image-use basis
- Date checked
- Procurement-status note

Product facts and images may be imported only from:

- Brand-authorized catalog syndication feeds
- Manufacturer media libraries that explicitly permit retailer or commercial
  catalog use
- Supplier or distributor feeds whose terms permit merchant use
- Explicitly open-licensed commercial-use sources

Public visibility alone does not grant reuse rights. Images must not be copied
from Amazon, premium independent stores, search-result thumbnails, social
media, or arbitrary dealer pages unless the applicable license or merchant-use
permission is recorded.

Amazon, Orvis, Simms, Patagonia, YETI, and similar stores are layout and
merchandising references only, not image sources.

## Image Acceptance Standard

### Main product image

- Actual product being sold
- Authentic photography of the actual product; AI-generated, synthesized,
  composited replacement, and generative-fill product imagery is prohibited
- Neutral white or warm-white background
- Entire product visible
- No accidental crop
- No watermark, promotional badge, or unrelated prop
- Source image at least 1200 pixels on the longest side
- Preferred source size 1600-2000 pixels or larger
- Product occupies approximately 80-90 percent of the normalized canvas
- Correct color for the selected variant

### Gallery

Target five or more useful images per product family when licensed assets are
available:

1. Primary packshot
2. Alternate angle
3. Open or interior view
4. Functional detail or scale view
5. Fishing or outdoor use view

Products with fewer than three qualified images may remain procurement
candidates but are not eligible for homepage feature placement.

AI-generated lifestyle scenes are also prohibited. When a family lacks
licensed authentic photography for a media role, that role remains absent and
the product is never supplemented with generated imagery.

### Processing

- Keep an untouched source copy outside the web-delivery folder.
- Normalize storefront assets to a square 1600-by-1600 canvas.
- Preserve the original product aspect ratio.
- Use padding instead of cropping for packshots.
- Generate WebP delivery assets at high visual quality.
- Do not upscale a source that fails the 1200-pixel minimum.
- Record source dimensions and processed dimensions in the catalog audit.

## Collection-Grid Design

The collection grid uses one card per product family.

- Desktop: four columns at wide widths, three columns at medium desktop widths
- Tablet: two columns
- Mobile: two compact columns when legible, otherwise one column at the
  smallest supported width
- Image stage: square, neutral background
- Packshot rendering: `object-contain` with consistent internal padding
- Lifestyle images: `object-cover` only when explicitly tagged as lifestyle
- Hover: switch to the second qualified angle without changing card dimensions
- Text: brand, concise product-family name, price, and variant count
- Product names clamp to two lines without hiding essential model information
- Colorways appear as compact swatches and update the card image
- Quick add is available only when a concrete purchasable variant is selected
- No fabricated ratings, review totals, scarcity messages, or sale labels

Success means a user can scan the grid without seeing cropped products,
repeated colorway cards, mismatched backgrounds, or rows dominated by one
model.

## Product-Detail Gallery

- Desktop uses a large square primary image with a thumbnail rail.
- Mobile uses a swipeable square gallery with position indicators.
- Packshots use `object-contain`.
- Lifestyle media may use `object-cover` in clearly differentiated frames.
- Selecting a color variant updates every color-specific gallery image.
- Zoom is enabled only when the delivered image has sufficient source detail.
- Image loading preserves the final aspect ratio to prevent layout shift.
- Alt text describes the product and view, without keyword stuffing.

## Data Model

The storefront data layer will distinguish `ProductFamily`, `ProductVariant`,
and `ProductMedia`.

`ProductFamily` owns:

- Stable family ID
- Category
- Brand and family name
- Shared description and specifications
- Variant IDs
- Procurement/source record

`ProductVariant` owns:

- Variant ID and SKU
- Color, size, or capacity
- Price and planned stock
- Variant-specific media
- Manufacturer identifiers

`ProductMedia` owns:

- Local delivery path
- Source URL
- Rights basis
- Source width and height
- Media role: packshot, alternate, detail, interior, scale, or lifestyle
- Variant association when applicable

The existing API-facing `Product` shape may be adapted at the data boundary so
cart and checkout behavior remain compatible while the catalog gains correct
family grouping.

## Pricing and Inventory

Prices and inventory remain procurement-planning values until live supplier
feeds exist.

- Prices must be plausible for the brand, product type, materials, and market
  position.
- Variant price differences must be explainable by capacity or construction,
  not arbitrary color changes.
- Initial planned stock should generally be lower for premium/high-cost gear
  and higher for small repeat-purchase accessories.
- The storefront must not imply that planning stock is live supplier
  availability.

## Import Pipeline

The import process has four explicit stages:

1. Discover candidate product families.
2. Verify fishing relevance, distinct-family status, source identifiers, and
   image-use permission.
3. Download and validate source media, then normalize accepted assets.
4. Generate storefront data and a human-readable audit report.

The generator must fail when:

- Any category contains fewer than 20 accepted families
- A family lacks a traceable source
- A main image lacks recorded rights basis
- Any product or lifestyle media is AI-generated or has an unknown authenticity
  basis
- A main source image is below the resolution threshold
- Two records represent the same manufacturer family without being grouped
- A rejected non-fishing source category enters the active catalog
- A referenced local media file is missing

Failures remain visible in a rejected-candidates report rather than being
silently reclassified.

## Migration

The current generated catalog and image folder are quarantined as a rejected
draft and removed from active storefront exports. The migration must not
silently reuse existing Leitz office storage, Philips automotive lamps, generic
tablet cases, or duplicated colorway cards.

Existing cart entries whose product IDs disappear are removed safely during
persisted-state migration, with no checkout crash.

## Verification

Automated checks:

- At least 20 distinct families per category
- Unique family IDs, variant IDs, SKUs, model identifiers, and source records
- No rejected source categories
- No duplicate family counted through colors
- All main source images meet the resolution gate
- Every media path resolves
- Cards use contain-fit for packshots
- Product gallery responds to variant selection
- Static export succeeds

Browser checks:

- Desktop collection grid at 1600-by-900
- Medium desktop/tablet grid
- Mobile grid at 390-by-844
- One full category containing 20 families
- A family with multiple color variants
- A product detail gallery with packshot, detail, and lifestyle media
- No horizontal overflow, unexpected crop, broken image, layout shift, or
  illegible product name

## Completion Criteria

The redesign is complete only when:

- All seven categories have at least 20 verified product families
- The active catalog contains no knowingly irrelevant products
- Every active main image meets the source, rights, and resolution rules
- Colorways are grouped as variants
- Collection and product-detail layouts pass automated and browser QA
- The sourcing audit clearly distinguishes verified facts, planning price,
  planning stock, and unresolved procurement decisions
- The production static export builds successfully
