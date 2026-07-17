# Driftline Cinematic Expedition Redesign

**Date:** 2026-07-17  
**Status:** Approved design direction  
**Selected concept:** Option 3 — Cinematic Expedition

## 1. Purpose

Redesign Driftline so it no longer resembles a generic ecommerce template. The
new experience must communicate a premium Colorado fishing lifestyle brand,
create a memorable point of view, and provide a clearer path from brand promise
to product discovery and purchase.

Driftline sells premium fishing organization and lifestyle gear: line storage,
hook boxes, lure storage, tools, tackle bags, waterproof equipment, and small
electronics. Fishing rods and reels are outside the catalog and must not become
prominent visual subjects.

The redesign does not change the commerce architecture. The site remains a
Next.js 14 App Router static export with the current `ApiClient` boundary,
`MockApi`, Zustand stores, 52 SKU catalog, and localStorage persistence.

## 2. Intended User Outcome

A serious angler should immediately understand that Driftline helps keep a kit
organized, protected, and ready so more time can be spent on the water. The
experience should then make it easy to:

1. understand the brand promise;
2. discover the relevant product system;
3. compare and select a product;
4. gain confidence from specifications, materials, repair, shipping, and field
   proof;
5. add an item to the cart and continue to checkout.

## 3. Brand Direction

The visual concept is a cinematic expedition campaign photographed on Colorado
tailwaters at dawn. It should feel atmospheric, disciplined, tactile, and
premium rather than rustic, nostalgic, or aggressively technical.

### 3.1 Visual Language

- Use immersive river and gear photography with mist, wet stone, technical
  fabric, compact organizers, hook boxes, tools, and waterproof storage.
- Avoid prominent rods and reels.
- Favor dark, naturally lit scenes paired with warm bone editorial surfaces.
- Use generous negative space, asymmetric editorial composition, and restrained
  warm grain.
- Use large, confident serif headlines with calm sans-serif interface text.
- Avoid generic rounded-card grids, excessive pill controls, glassmorphism,
  decorative gradients, nested cards, and heavy shadows.

### 3.2 Color

Preserve the confirmed Obsidian & Ember system:

- Ink / obsidian: `#1A1D1A`
- Ember: `#C8743A`
- Amber: `#E0A458`
- Moss: `#4A5D4E`
- Bone: `#F4F0E8`
- Ivory: `#FAF7F0`
- Muted: `#8A8478`
- Line: `#E5DFD2`

Ink anchors navigation, cinematic sections, and footer surfaces. Bone and ivory
carry long-form and commerce content. Ember is reserved for primary actions,
prices, focus states, and small editorial accents. Moss is a supporting material
color, not a competing CTA color.

### 3.3 Typography

Retain the two-font limit. Use Fraunces for expressive campaign and editorial
headlines and Inter for navigation, body copy, controls, prices, specifications,
and utility text. Increase contrast through scale, weight, line length, and
spacing rather than adding more typefaces.

## 4. Experience Architecture

The site-wide narrative is:

1. cinematic brand promise;
2. product system or featured collection;
3. focused bestsellers;
4. material and field proof;
5. purchase confidence;
6. cart and checkout.

Homepage content must be curated. It must not present all categories and all
featured products with equal visual weight. Shop and product detail pages carry
the catalog depth.

## 5. Global Shell

### 5.1 Navigation

The desktop header uses the Driftline wordmark, primary links for Shop,
Collections, Journal, and Our Story, followed by search, account, and cart icon
buttons. Icons must come from a real icon library or established source, not
text symbols or handcrafted SVG approximations.

The header begins transparent or ink-over-image when contrast is safe, then
becomes a solid ink surface after scrolling. A narrow utility line may show
free-shipping, Colorado, field-testing, or repair proof.

The mobile navigation opens as a full-screen ink panel. It must trap focus,
close with Escape, restore focus to its trigger, and expose the same primary
destinations as desktop.

### 5.2 Footer

The footer remains ink-based but gains clearer hierarchy, a concise brand
statement, shop and company navigation, legal links, and the established
Colorado / repair / shipping proof. It must remain compact enough that it does
not overpower legal or checkout pages.

### 5.3 Shared Trust Strip

A reusable trust strip communicates three or four of the following:

- Designed or built in Colorado
- Field tested
- Lifetime repair
- Premium materials
- Free shipping over $75

Trust items use consistent sourced icons, concise labels, and optional one-line
supporting text. The component may use light or dark variants.

## 6. Homepage

### 6.1 Hero

The hero fills most of the first desktop viewport with one cinematic scene. The
subject is a serious angler handling organized gear beside a Colorado river.
The scene must foreground bags, boxes, or storage systems rather than rods or
reels.

The copy block contains:

- a short campaign headline in the spirit of “Built for the hours no one
  sees”;
- a concise supporting statement connecting disciplined organization to more
  time on the water;
- one primary Ember CTA to shop or explore the collection;
- one secondary text link to the brand story;
- a compact Colorado / field-tested / lifetime-repair proof line.

The header and text must preserve readable contrast over the image at every
breakpoint.

### 6.2 Featured Collection

The next section transitions to bone or ivory. It combines:

- one large macro gear or material image;
- a short collection manifesto;
- one clear collection link;
- three bestsellers using real catalog data, initially Tackle Tote, Fly Box
  Classic, and Line Wraps Pro when available.

The products appear as editorial tiles or rows, not boxed cards with large
always-visible Add to Cart buttons. Product title, variant, price, and product
link are primary. Quick add may appear on hover or as a secondary control when
it remains keyboard accessible.

### 6.3 Field Journal and Proof

A single Field Journal teaser introduces the editorial voice and provides a
future-ready link without requiring a new route in this implementation. If no
Journal route exists, the CTA links to About or is rendered as non-navigating
preview copy until a Journal route is explicitly commissioned.

A material or field-proof section reinforces durability and repair. The
homepage closes with the shared trust strip and footer.

## 7. Shop

The Shop page opens with a concise editorial heading, a short utility statement,
and an accurate product count. It avoids a tall decorative hero that delays the
catalog.

### 7.1 Catalog Controls

- Desktop uses a restrained horizontal control row or compact collapsible
  sidebar for category, attributes, price, search, and sort.
- Mobile uses a filter button that opens an accessible bottom sheet or drawer.
- Active filters are visible and individually removable.
- Empty results explain what happened and provide a clear reset action.
- Loading uses stable skeletons sized like the final product tiles.

### 7.2 Product Presentation

The current 52 SKU records remain unchanged. The UI may visually group color
variants that share the same base product name, but any grouping must preserve
the selected SKU ID, availability, price, image, and add-to-cart behavior.

Product tiles prioritize image, title, color, price, and rating. The layout uses
larger imagery and fewer columns than the current dense catalog:

- desktop: three or four columns depending on available width;
- tablet: two or three columns;
- mobile: two columns only when text and 44px controls remain usable, otherwise
  one column.

## 8. Product Detail

The product page uses an immersive gallery on the left and a sticky purchase
panel on desktop. Mobile places product identity and purchase controls directly
after the first image, followed by the remaining gallery.

The purchase panel includes:

- product title;
- rating and review count;
- SKU;
- price;
- concise description;
- color selection;
- quantity;
- primary Add to Cart action;
- shipping, stock, repair, and return reassurance.

Below the purchase area, the page includes:

- specifications;
- material and construction story;
- intended use or field scenario;
- care guidance when supported by product data;
- related products.

No claim may exceed available catalog or approved policy data. Missing data must
be omitted or expressed as general brand information rather than invented
product facts.

## 9. Cart, Checkout, Account, About, and Legal Pages

- The cart drawer uses the cinematic shell, clear item rows, visible quantities,
  subtotal, and one checkout action. It must close via overlay, close button,
  and Escape while restoring trigger focus.
- Cart and checkout pages retain all current calculations and mock checkout
  behavior. Styling becomes calmer and more editorial, with the order summary
  visually stable on desktop.
- Account forms retain the existing mock authentication flow and error
  behavior.
- About becomes the long-form home for the Colorado origin story, using the
  same editorial image and typography system.
- Legal pages retain their lawyer-review notice and content. Their layout uses
  a readable measure, clear heading hierarchy, and subdued brand framing.

## 10. Components and Boundaries

The redesign should introduce or refactor focused components with clear
responsibilities:

- `BrandMark`: wordmark treatment and accessible home link.
- `IconButton`: sourced icon, label, focus, and pressed state.
- `TrustStrip`: reusable proof points with light and dark variants.
- `MediaFrame`: responsive image sizing, crop, overlay, and fallback behavior.
- `SectionIntro`: eyebrow, heading, support copy, and optional action.
- `ProductCard`: catalog presentation and existing cart integration.
- `FilterControls`: desktop control row and mobile drawer trigger.
- `PurchasePanel`: variant, quantity, reassurance, and add-to-cart behavior.
- `CartDrawer`: upgraded presentation and accessible modal behavior.

Components continue to depend on existing `Product`, `CartItem`, and store
interfaces. The redesign must not bypass `src/lib/api/client.ts`, introduce a
second product data source, or move cart/auth state out of Zustand.

## 11. Imagery and Assets

The selected concept depends on real photography. Implementation may use
royalty-free source photography or generated brand assets, but every asset must
have a documented source or generation provenance and be stored locally so the
static export does not depend on hotlinked images.

Assets must be selected or generated for their actual slots and crops:

- desktop hero and mobile hero;
- featured collection macro image;
- About or Field Journal scene;
- product images when replacing the existing placeholders.

Images need meaningful alt text unless decorative. Responsive crops must keep
the product or action legible and avoid stretching.

## 12. Motion

Motion is restrained and cinematic:

- slow fade and small vertical reveal for section entry;
- subtle image push-in on the hero or editorial media;
- header surface transition after scroll;
- clear drawer and menu transitions;
- modest product image hover response.

Content must be visible without JavaScript-driven intersection animation.
Motion is progressive enhancement. Under `prefers-reduced-motion`, transforms,
smooth scrolling, and nonessential animation are removed.

## 13. Accessibility

- Meet WCAG AA contrast for text and interactive states.
- Use semantic landmarks, headings, labels, and buttons.
- Keep touch targets at least 44px.
- Provide visible keyboard focus.
- Support keyboard operation for navigation, filters, variant selection,
  quantities, cart, and checkout controls.
- Trap and restore focus for modal navigation and cart drawers.
- Close modal surfaces with Escape.
- Prevent horizontal overflow at supported breakpoints.
- Do not rely on color alone for selected variants or active filters.

## 14. Loading, Empty, and Error States

Catalog and featured product loading uses layout-stable skeletons. API failures
produce a concise message and retry action. Search or filter combinations with
no matches show a reset action. Product lookup failure continues to use the
existing not-found behavior.

Newsletter submission remains non-persistent unless a backend is explicitly
added. The UI must not claim successful subscription without a real integration.

## 15. Responsive Behavior

Required review widths:

- desktop: 1440px;
- tablet: 768px;
- mobile: 390px.

Desktop compositions may use cinematic horizontal overlap and asymmetric grids.
Tablet and mobile must reorder content intentionally rather than merely stacking
desktop columns. The mobile hero keeps a readable text area, the primary CTA
within the first viewport, and the key product subject visible.

## 16. Verification and Acceptance

The redesign is accepted when:

1. homepage, Shop, product detail, cart drawer, mobile navigation, and checkout
   visibly follow the selected Cinematic Expedition direction;
2. the homepage has one dominant primary action and no generic category-card
   wall;
3. Shop presents accurate results and usable filters without overwhelming the
   page;
4. product detail provides a clear sticky desktop purchase path and coherent
   mobile order;
5. navigation, filters, variant controls, quantities, cart, account, and mock
   checkout remain functional;
6. all 52 product routes continue to export;
7. `npm run build` succeeds with `output: 'export'`;
8. screenshots at 1440px, 768px, and 390px show no clipping, unintended blank
   sections, unreadable overlays, broken crops, or horizontal overflow;
9. reduced-motion mode keeps all content visible and usable;
10. implementation screenshots are compared with the selected visual concept,
    visible differences are reviewed, and material hierarchy or spacing
    mismatches are corrected before handoff.

## 17. Out of Scope

This redesign does not implement:

- `HttpApi` or a real backend;
- Stripe or PayPal;
- new legal language;
- a new Journal route;
- competitor scraping;
- changes to the 52 SKU data contract;
- final CO attorney review;
- production newsletter delivery.

Those items remain independent follow-up projects.
