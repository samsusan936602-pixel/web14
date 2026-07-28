# GERANO PRIME Brand and Footer Business Disclosure

## Goal

Replace the customer-facing Driftline brand with the registered DBA name
GERANO PRIME and add complete, readable company information to the global
footer without weakening the existing cinematic outdoor visual hierarchy.

## Brand Rules

- Customer-facing brand name: `GERANO PRIME`.
- Legal entity: `GERANO VELTIS LLC`.
- Business relationship copy:
  `GERANO VELTIS LLC, doing business as GERANO PRIME`.
- Replace customer-visible uses of `Driftline` across navigation, footer,
  metadata, policy copy, support copy, accessibility labels, account copy, and
  the site icon accessible label.
- Do not rename historical internal documentation, Git branches, source-data
  comments, package identifiers, CSS data attributes, or storage keys unless
  they are visible to customers.
- Preserve all real product photography and the current Obsidian, Bone, Moss,
  and Ember visual system.

## Footer Layout

Use the approved dedicated business-information band between the payment
options section and the final copyright row.

The band contains three responsive information groups:

1. **Business information**
   - GERANO VELTIS LLC
   - Doing business as GERANO PRIME
2. **Legal business address**
   - 102 S 200 E, Suite 136
   - Salt Lake City, UT 84111
3. **Customer support**
   - support@geranoprime.com
   - +1 (332) 265-8883

The support email uses a `mailto:` link and the phone uses a normalized
`tel:+13322658883` link. Both remain visibly styled as text within the existing
footer design.

The final copyright line becomes:

`© 2026 GERANO PRIME. All rights reserved.`

## Responsive Behavior

- Desktop: three balanced columns inside a subtle, full-width information band.
- Tablet and mobile: the three groups stack vertically with clear spacing.
- Compact policy pages retain their shorter navigation layout but still display
  the complete business-information band.
- The band uses existing footer typography, Ember/Amber labels, Ink background,
  muted Ivory body copy, and existing border tokens.

## Configuration

Extend the public company configuration with a DBA/display name so business
details have one source of truth:

- `NEXT_PUBLIC_COMPANY_DBA_NAME=GERANO PRIME`
- `NEXT_PUBLIC_COMPANY_LEGAL_NAME=GERANO VELTIS LLC`
- `NEXT_PUBLIC_COMPANY_ADDRESS=102 S 200 E, Suite 136, Salt Lake City, UT 84111`
- `NEXT_PUBLIC_SUPPORT_PHONE=332-265-8883`
- Existing support, privacy, and accessibility email:
  `support@geranoprime.com`

The static production build must receive these values explicitly. No credential
or private value belongs in the repository.

## Verification

- Add regression tests for DBA name, legal entity, address, support email, phone
  link, and copyright.
- Update existing tests that intentionally assert customer-visible Driftline
  copy.
- Scan customer-facing source files to ensure no visible Driftline references
  remain.
- Run the full test suite, catalog validation, commerce validation, and static
  build.
- Verify the footer visually at desktop and mobile widths.
- Confirm navigation, policy pages, support links, and the shopping flow remain
  functional with no browser-console errors.

## Deployment

Publish the verified static export through the existing atomic EC2 release
workflow. Keep the site in preview/non-transactional mode until a real payment
backend and required production approvals are available.
