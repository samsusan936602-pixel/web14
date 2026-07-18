# Driftline Commerce Header, Footer, and Policy Design

Date: 2026-07-19

## Objective

Strengthen Driftline's shopping intent at the top of every page, reorganize the
footer into a credible premium-commerce close, remove storefront trademark
clutter, and replace the current policy templates with a coherent US-first,
Colorado-oriented policy system.

This specification improves the storefront and its disclosures. It is not a
substitute for advice from a Colorado-licensed attorney, tax professional, or
privacy specialist.

## Confirmed Decisions

- Use the Obsidian & Ember visual system, Fraunces headings, and Inter UI text.
- Put all seven product categories at the top of the site.
- Make the site visibly more sales-oriented without using fabricated urgency,
  reviews, discounts, or scarcity.
- Remove `®`, `™`, and `©` from all customer-facing product text.
- Replace supplier-series-heavy titles with concise functional merchandising
  names when the title remains unambiguous.
- Keep manufacturer and model provenance in product details and internal source
  records. Third-party products must not be represented as manufactured by
  Driftline.
- Do not alter, erase, synthesize, or generate over brand marks physically
  present in authentic product photographs.
- Add a payment-mark strip inspired by the supplied reference. It is
  presentational only and has no click or checkout behavior.
- Use the neutral heading `Payment options` instead of asserting that every
  displayed method is currently accepted.
- Company legal name, mailing address, support email, privacy email, and phone
  will be supplied at deployment. Preview builds may use clearly identified
  pending configuration, but production validation must reject `.example`,
  blank, and placeholder values.
- The voluntary change-of-mind return-request window is seven calendar days
  after recorded delivery.

## Storefront Naming and Provenance

The checked-in sourcing manifest remains an exact procurement and rights record.
Trademark characters and merchandising names are normalized only at the
storefront-generation boundary.

Examples:

| Source name | Storefront name |
| --- | --- |
| `EDGE® Leader Management Box` | `Waterproof Leader Management Box` |
| `ProLatch® Line Spool Box` | `Line Spool Storage Box` |
| `StowAway® Divider Pack 3700®` | `3700 Tackle Divider Set` |

The product detail page retains:

- manufacturer;
- manufacturer model or SKU;
- source category;
- procurement/source record where appropriate;
- a statement that third-party trademarks belong to their respective owners.

Public titles, descriptions, option labels, metadata, structured data, and alt
text must contain no trademark registration symbols. Authentic photography is
never edited to conceal a physical mark. Products whose visible branding is
unacceptable must be replaced with a real unbranded/OEM product and authentic
licensed photography.

## Header Information Architecture

The global header has three layers.

### Commerce notice

A compact dark strip communicates only substantiated policies:

- free US shipping over the configured threshold;
- seven-day return-request window;
- customer support or order-help link.

The strip must not claim secure payment processing while checkout is a mock.

### Primary navigation

The primary row contains:

- Driftline wordmark;
- Shop CTA;
- search;
- account;
- cart with accessible item count;
- mobile menu.

The home-page transparent-overlay state may remain, but all text and controls
must retain sufficient contrast. On scroll and on internal pages, the header
uses the solid Obsidian surface.

### Category navigation

All categories appear directly below the primary row:

1. Line storage
2. Hook boxes
3. Lure storage
4. Tools
5. Tackle bags
6. Waterproof gear
7. Electronics

Desktop uses an evenly distributed text rail with a clear active state. Mobile
uses a horizontally scrollable, keyboard-accessible rail with visible edge
continuation and no hidden essential control.

The homepage hero is shortened enough that the category rail and first shopping
action are visible earlier. The header must remain editorial and premium rather
than resemble a discount marketplace.

## Footer Information Architecture

The full footer has five zones:

1. Brand statement and customer-support summary.
2. Shop links containing all seven categories.
3. Help links for shipping, returns, order support, and contact.
4. Company and legal links.
5. Payment-options strip and final legal line.

The payment strip uses a muted Moss/Obsidian surface and monochrome official
marks for Visa, Mastercard, American Express, PayPal, and Apple Pay. The marks
are decorative, non-interactive, and accompanied by accessible text. The strip
does not make a technical checkout guarantee.

The footer must not contain fake addresses, `.example` emails, broken glyphs,
or claims that third-party goods were designed or tested by Driftline.

## Policy Routes

The footer exposes these policy and support routes:

- `/privacy`
- `/terms`
- `/refund`
- `/shipping`
- `/cookies`
- `/accessibility`
- `/contact`

All policy pages share:

- consistent heading hierarchy;
- effective and last-updated dates;
- compact table of contents;
- deployment-configured contact block;
- print-friendly content width;
- attorney-review notice in preview mode.

## Privacy Policy

The privacy policy describes actual behavior rather than generic possibilities.
It covers:

- scope and controller identity;
- categories and sources of personal data;
- purposes and legal/business uses;
- service-provider and third-party disclosures;
- payment-processor handling;
- cookies and local storage;
- retention criteria by data category;
- security limitations;
- children's privacy;
- state privacy rights where applicable;
- request verification and authorized agents;
- Colorado appeal process;
- sale, targeted-advertising, and profiling opt-outs;
- recognition of applicable universal opt-out signals such as GPC;
- changes and contact details.

If analytics, advertising, email marketing, or real payment services are not
enabled, the policy must not say they are active. Deployment configuration
drives the final disclosures.

## Seven-Day Returns and Refunds

The policy distinguishes voluntary change-of-mind returns from defective,
damaged, missing, or incorrect orders.

### Change of mind

- Customer must request return authorization within seven calendar days after
  recorded delivery.
- Product must be unused, unaltered, complete, and in original packaging.
- Customer ships the approved return within seven calendar days after
  authorization.
- Customer pays return postage unless Driftline states otherwise.
- Original outbound shipping is not refundable except where required by law.
- Clearance, personalized, hygiene-sensitive, opened consumable, and gift-card
  exclusions must be disclosed before purchase.

### Damaged, defective, missing, or incorrect items

- These claims are not rejected solely because the voluntary seven-day window
  expired.
- Customers receive a clear reporting channel and evidence instructions.
- Available remedies are replacement, repair when applicable, refund, or
  another remedy required by law.
- Manufacturer warranties are described as manufacturer warranties, not
  Driftline lifetime coverage.

Refunds are sent to the original payment method after inspection. The policy
states Driftline's internal processing target separately from the additional
time a payment institution may need.

## Shipping and Order Fulfillment

The shipping policy covers:

- supported countries and regions;
- order-processing estimates;
- carrier and service estimates;
- address accuracy;
- tracking;
- split shipments;
- shipping delays;
- lost, damaged, and stolen packages;
- international duties if international shipping is later enabled;
- order changes and cancellation;
- required delay notices and refund options.

No shipment-speed promise appears unless operations can substantiate it.

## Terms of Service

Terms cover:

- acceptance and eligibility;
- account responsibility;
- product information and third-party brands;
- prices, taxes, availability, and order acceptance;
- payment authorization;
- shipping, title, and risk of loss;
- returns and manufacturer warranties;
- acceptable use;
- intellectual property;
- user submissions;
- third-party services;
- disclaimers and liability limits subject to applicable law;
- indemnity;
- governing law;
- severability, waiver, assignment, force majeure, and changes;
- contact.

Binding arbitration, class-action waiver, and jury waiver are not added without
specific attorney review.

## Cookie and Privacy Choices

The cookie page separates:

- essential local storage for cart, authentication preview, and UI state;
- analytics;
- advertising or targeted marketing;
- preference storage.

Optional categories default to inactive until a consent mechanism and the
corresponding services exist. A visible privacy-choices link remains available
in the footer.

## Accessibility and Contact

The accessibility statement names the target of WCAG 2.2 AA, provides a way to
report barriers, and avoids claiming complete certification. The contact page
supports order help, returns, privacy, accessibility, and legal inquiries
through deployment-configured channels.

## Tax, Payment, Inventory, and Claims

- Remove the flat Colorado `2.9%` checkout calculation.
- Preview checkout displays `Tax calculated at live checkout` and does not
  collect fabricated tax.
- Real checkout must use destination-aware tax calculation.
- Planning inventory is never represented as live supplier inventory.
- Payment marks are display-only and do not replace actual payment integration.
- Remove `Lifetime repair`, `Designed and tested in Colorado`, and similar
  unsupported product claims.
- Use `Curated by Driftline` only when the underlying sourcing process supports
  that statement.

## Configuration

A single site-commerce configuration owns:

- preview or production mode;
- company legal name;
- mailing address;
- support, privacy, accessibility, and legal contacts;
- phone and operating hours;
- shipping region and free-shipping threshold;
- seven-day return window;
- displayed payment marks;
- enabled payment methods;
- analytics, marketing, and targeted-advertising flags.

Preview mode visibly identifies pending operational details. Production
validation fails when required company/contact values are missing or
placeholder values remain.

## Verification

Automated checks must prove:

- no `®`, `™`, or `©` occurs in generated customer-facing catalog text;
- no broken encoding glyphs occur in customer-facing source files;
- all seven categories appear in the category rail and footer;
- all policy routes render;
- the return policy consistently states seven calendar days;
- payment marks are non-interactive and described as payment options;
- mock checkout does not claim a charge or accepted payment method;
- no fixed Colorado tax rate remains;
- preview placeholders cannot pass production validation;
- no unsupported lifetime, manufacturer, or field-testing claim remains;
- tests and static export succeed.

Manual QA covers 390px, 768px, and 1440px widths, keyboard traversal, visible
focus, horizontal category navigation, footer density, policy readability, and
payment-mark contrast.

