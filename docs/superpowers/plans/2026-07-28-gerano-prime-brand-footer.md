# GERANO PRIME Brand and Footer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename the customer-facing storefront to GERANO PRIME, disclose GERANO VELTIS LLC and the supplied business contact details in the global footer, and publish the verified result to the existing EC2/Cloudflare production site.

**Architecture:** Keep all public company identity in `siteConfig.company`, with safe public defaults plus explicit production build variables. Components and route metadata read the DBA name from that shared configuration. The existing footer gains one responsive disclosure band between payment options and the copyright row, while deployment continues through the checksum-verified atomic Nginx release workflow.

**Tech Stack:** Next.js 14 App Router static export, React 18, TypeScript, Tailwind CSS, Vitest, Testing Library, Nginx, EC2, Cloudflare.

---

### Task 1: Establish the public company identity source of truth

**Files:**
- Create: `src/lib/site-config.test.ts`
- Modify: `src/lib/site-config.ts`
- Modify: `scripts/validate-commerce.mjs`

- [ ] **Step 1: Write the failing company-identity test**

Create `src/lib/site-config.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { siteConfig } from './site-config';

describe('public company configuration', () => {
  it('provides the approved DBA and legal business details', () => {
    expect(siteConfig.company).toMatchObject({
      dbaName: 'GERANO PRIME',
      legalName: 'GERANO VELTIS LLC',
      mailingAddress:
        '102 S 200 E, Suite 136, Salt Lake City, UT 84111',
      supportEmail: 'support@geranoprime.com',
      privacyEmail: 'support@geranoprime.com',
      accessibilityEmail: 'support@geranoprime.com',
      phone: '332-265-8883',
    });
  });
});
```

- [ ] **Step 2: Run the focused test and verify the missing DBA failure**

Run:

```powershell
npm test -- --run src/lib/site-config.test.ts
```

Expected: FAIL because `siteConfig.company.dbaName` does not exist and the current operational fields default to empty strings.

- [ ] **Step 3: Add public defaults and the DBA environment variable**

Update `src/lib/site-config.ts` so `company` is:

```ts
company: {
  dbaName:
    process.env.NEXT_PUBLIC_COMPANY_DBA_NAME?.trim() || 'GERANO PRIME',
  legalName:
    process.env.NEXT_PUBLIC_COMPANY_LEGAL_NAME?.trim() ||
    'GERANO VELTIS LLC',
  mailingAddress:
    process.env.NEXT_PUBLIC_COMPANY_ADDRESS?.trim() ||
    '102 S 200 E, Suite 136, Salt Lake City, UT 84111',
  supportEmail:
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() ||
    'support@geranoprime.com',
  privacyEmail:
    process.env.NEXT_PUBLIC_PRIVACY_EMAIL?.trim() ||
    'support@geranoprime.com',
  accessibilityEmail:
    process.env.NEXT_PUBLIC_ACCESSIBILITY_EMAIL?.trim() ||
    'support@geranoprime.com',
  phone:
    process.env.NEXT_PUBLIC_SUPPORT_PHONE?.trim() || '332-265-8883',
},
```

Add the DBA variable to `requiredProductionEnv` in
`scripts/validate-commerce.mjs`:

```js
export const requiredProductionEnv = [
  'NEXT_PUBLIC_COMPANY_DBA_NAME',
  'NEXT_PUBLIC_COMPANY_LEGAL_NAME',
  'NEXT_PUBLIC_COMPANY_ADDRESS',
  'NEXT_PUBLIC_SUPPORT_EMAIL',
  'NEXT_PUBLIC_PRIVACY_EMAIL',
  'NEXT_PUBLIC_ACCESSIBILITY_EMAIL',
  'NEXT_PUBLIC_SUPPORT_PHONE',
];
```

- [ ] **Step 4: Run configuration and commerce tests**

Run:

```powershell
npm test -- --run src/lib/site-config.test.ts
npm run commerce:test
```

Expected: the new Vitest file passes and all three commerce validator tests pass.

- [ ] **Step 5: Commit the company configuration**

```powershell
git add src/lib/site-config.ts src/lib/site-config.test.ts scripts/validate-commerce.mjs
git commit -m "feat: configure GERANO PRIME business identity"
```

### Task 2: Rename every customer-visible brand reference

**Files:**
- Modify: `src/components/Nav.test.tsx`
- Modify: `src/components/design-foundation.test.tsx`
- Modify: `src/app/icon.test.ts`
- Modify: `src/components/Nav.tsx`
- Modify: `src/components/PolicyContact.tsx`
- Modify: `src/components/TrustStrip.tsx`
- Modify: `src/app/layout.tsx`
- Modify: `src/app/icon.svg`
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/accessibility/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/app/contact/page.tsx`
- Modify: `src/app/cookies/page.tsx`
- Modify: `src/app/privacy/page.tsx`
- Modify: `src/app/refund/page.tsx`
- Modify: `src/app/shipping/page.tsx`
- Modify: `src/app/terms/page.tsx`

- [ ] **Step 1: Change customer-facing assertions before implementation**

Update the expected accessible names in the existing tests:

```ts
screen.getByRole('link', { name: 'GERANO PRIME home' })
```

```ts
screen.getByRole('group', { name: 'Why shop GERANO PRIME' })
```

```ts
expect(icon).toContain('aria-label="GERANO PRIME"');
```

- [ ] **Step 2: Run the focused tests and verify the old brand fails**

Run:

```powershell
npm test -- --run src/components/Nav.test.tsx src/components/design-foundation.test.tsx src/app/icon.test.ts
```

Expected: FAIL because the rendered UI and icon still expose Driftline.

- [ ] **Step 3: Use the configured DBA in shared components**

Import `siteConfig` in `Nav.tsx`, `PolicyContact.tsx`, and `TrustStrip.tsx`.
Use:

```tsx
aria-label={`${siteConfig.company.dbaName} home`}
```

```tsx
{siteConfig.company.dbaName}
```

```tsx
aria-label={`Why shop ${siteConfig.company.dbaName}`}
```

The support fallback becomes:

```tsx
<Link className="font-semibold text-ember underline" href="/contact">
  {siteConfig.company.dbaName} customer support
</Link>
```

Change the icon label to:

```svg
aria-label="GERANO PRIME"
```

- [ ] **Step 4: Replace brand text in metadata and route copy**

Import `siteConfig` into each route file that displays the brand, define:

```ts
const brandName = siteConfig.company.dbaName;
```

Use template strings in metadata, for example:

```ts
export const metadata: Metadata = {
  title: `${brandName} | Fishing Storage, Tools & Waterproof Gear`,
  description:
    'Shop fishing storage, hook and lure boxes, tools, tackle bags, waterproof gear, and compact electronics.',
};
```

Replace every customer-visible Driftline sentence in the listed route files
with `{brandName}` or `GERANO PRIME`, preserving the existing meaning. Examples:

```tsx
{brandName} is a focused storefront for the systems around fishing:
```

```tsx
{brandName} does not claim to manufacture the products it curates.
```

```tsx
{brandName} accessibility goals and support channel.
```

Internal source comments, historical documentation, product image paths,
`data-driftline-*` state keys, and catalog test descriptions remain unchanged.

- [ ] **Step 5: Verify the focused tests and scan visible source**

Run:

```powershell
npm test -- --run src/components/Nav.test.tsx src/components/design-foundation.test.tsx src/app/icon.test.ts
rg -n --glob 'src/app/**' --glob 'src/components/**' 'Driftline|DRIFTLINE'
```

Expected: tests pass. The scan returns no customer-visible Driftline copy; any
remaining match is an internal state key that is not rendered.

- [ ] **Step 6: Commit the customer-facing rename**

```powershell
git add src/app src/components
git commit -m "feat: rename storefront to GERANO PRIME"
```

### Task 3: Add the approved footer business-information band

**Files:**
- Modify: `src/components/Footer.test.tsx`
- Modify: `src/components/Footer.tsx`

- [ ] **Step 1: Write failing footer disclosure assertions**

Add a test:

```ts
it('discloses the DBA, legal entity, address, and support channels', () => {
  render(<Footer />);

  expect(
    screen.getByRole('link', { name: 'GERANO PRIME home' })
  ).toBeVisible();
  expect(screen.getByText('GERANO VELTIS LLC')).toBeVisible();
  expect(
    screen.getByText('Doing business as GERANO PRIME')
  ).toBeVisible();
  expect(
    screen.getByText(
      '102 S 200 E, Suite 136, Salt Lake City, UT 84111'
    )
  ).toBeVisible();
  expect(
    screen.getByRole('link', { name: 'support@geranoprime.com' })
  ).toHaveAttribute('href', 'mailto:support@geranoprime.com');
  expect(
    screen.getByRole('link', { name: '+1 (332) 265-8883' })
  ).toHaveAttribute('href', 'tel:+13322658883');
  expect(
    screen.getByText(/© 2026 GERANO PRIME/i)
  ).toBeVisible();
});
```

Update the compact-footer copyright assertion to GERANO PRIME.

- [ ] **Step 2: Run the footer test and verify disclosure is absent**

Run:

```powershell
npm test -- --run src/components/Footer.test.tsx
```

Expected: FAIL because the legal entity, address, phone, and new copyright are
not rendered.

- [ ] **Step 3: Implement the disclosure band**

Import `siteConfig` and change the footer wordmark to the configured DBA.
Between `<PaymentMarks />` and the final copyright row add:

```tsx
<section
  aria-labelledby="business-information-heading"
  className="border-b border-white/10 bg-white/[0.025]"
>
  <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:px-8 md:grid-cols-3">
    <div>
      <h2
        id="business-information-heading"
        className="eyebrow text-amber"
      >
        Business information
      </h2>
      <p className="mt-3 text-sm text-white/70">
        {siteConfig.company.legalName}
      </p>
      <p className="mt-1 text-sm text-white/55">
        Doing business as {siteConfig.company.dbaName}
      </p>
    </div>
    <div>
      <h2 className="eyebrow text-amber">Legal business address</h2>
      <address className="mt-3 max-w-xs text-sm not-italic leading-6 text-white/70">
        {siteConfig.company.mailingAddress}
      </address>
    </div>
    <div>
      <h2 className="eyebrow text-amber">Customer support</h2>
      <div className="mt-3 space-y-2 text-sm text-white/70">
        <p>
          <a
            href={`mailto:${siteConfig.company.supportEmail}`}
            className="transition-colors hover:text-white"
          >
            {siteConfig.company.supportEmail}
          </a>
        </p>
        <p>
          <a
            href="tel:+13322658883"
            className="transition-colors hover:text-white"
          >
            +1 (332) 265-8883
          </a>
        </p>
      </div>
    </div>
  </div>
</section>
```

Use:

```tsx
<p>© 2026 {siteConfig.company.dbaName}. All rights reserved.</p>
```

- [ ] **Step 4: Run footer and navigation tests**

Run:

```powershell
npm test -- --run src/components/Footer.test.tsx src/components/Nav.test.tsx
```

Expected: both test files pass on full and compact footer routes.

- [ ] **Step 5: Commit the footer disclosure**

```powershell
git add src/components/Footer.tsx src/components/Footer.test.tsx
git commit -m "feat: disclose GERANO PRIME business details"
```

### Task 4: Update deployment guards and verify the complete static site

**Files:**
- Modify: `src/app/deployment.test.ts`
- Modify: `deploy/scripts/install-release.sh`

- [ ] **Step 1: Write a failing deployment-title assertion**

Add to `src/app/deployment.test.ts`:

```ts
expect(installer).toContain(
  '<title>GERANO PRIME | Fishing Storage, Tools &amp; Waterproof Gear</title>',
);
expect(installer).not.toContain('<title>Driftline');
```

- [ ] **Step 2: Run the deployment test and verify the stale title fails**

Run:

```powershell
npm test -- --run src/app/deployment.test.ts
```

Expected: FAIL because the release installer still checks the Driftline title.

- [ ] **Step 3: Update the release verification title**

Change the `grep -Fq` title in `deploy/scripts/install-release.sh` to:

```bash
grep -Fq '<title>GERANO PRIME | Fishing Storage, Tools &amp; Waterproof Gear</title>' \
  <<<"${homepage}"
```

- [ ] **Step 4: Run all automated checks**

Run:

```powershell
npm test -- --run
npm run catalog:validate
npm run catalog:test
$env:NEXT_PUBLIC_COMPANY_DBA_NAME='GERANO PRIME'
$env:NEXT_PUBLIC_COMPANY_LEGAL_NAME='GERANO VELTIS LLC'
$env:NEXT_PUBLIC_COMPANY_ADDRESS='102 S 200 E, Suite 136, Salt Lake City, UT 84111'
$env:NEXT_PUBLIC_SUPPORT_EMAIL='support@geranoprime.com'
$env:NEXT_PUBLIC_PRIVACY_EMAIL='support@geranoprime.com'
$env:NEXT_PUBLIC_ACCESSIBILITY_EMAIL='support@geranoprime.com'
$env:NEXT_PUBLIC_SUPPORT_PHONE='332-265-8883'
$env:NEXT_PUBLIC_SITE_MODE='preview'
npm run commerce:validate
npm run commerce:test
npm run build
```

Expected: all tests and catalog checks pass, commerce validation has zero
missing-company warnings, and Next.js exports 157 static routes including all
140 product pages and `/icon.svg`.

- [ ] **Step 5: Verify generated brand and disclosure content**

Run:

```powershell
Select-String -Path out/index.html -Pattern 'GERANO PRIME','GERANO VELTIS LLC','102 S 200 E','support@geranoprime.com'
Select-String -Path out/index.html -Pattern 'Driftline'
```

Expected: the first scan finds every approved public value and the second scan
returns no customer-visible old brand.

- [ ] **Step 6: Commit deployment verification**

```powershell
git add deploy/scripts/install-release.sh src/app/deployment.test.ts
git commit -m "test: verify GERANO PRIME production release"
```

### Task 5: Publish and visually verify production

**Files:**
- Build artifact: `geranoprime-static.tar.gz` (ignored)
- Remote release: `/var/www/geranoprime.com/releases/<release-id>/`

- [ ] **Step 1: Create and checksum the static release**

Run:

```powershell
tar -czf geranoprime-static.tar.gz -C out .
$release = Get-Date -Format 'yyyyMMddHHmmss'
$sha256 = (Get-FileHash -Algorithm SHA256 geranoprime-static.tar.gz).Hash
```

Expected: a roughly 64 MB archive and a 64-character uppercase SHA-256 digest.

- [ ] **Step 2: Upload and atomically install the release**

Run:

```powershell
scp -o BatchMode=yes -i 'C:\Users\app\Desktop\新建文件夹\geranoprime-web-key.pem' `
  geranoprime-static.tar.gz `
  deploy/nginx/geranoprime.com.conf `
  deploy/scripts/install-release.sh `
  ubuntu@18.145.237.182:/tmp/

ssh -o BatchMode=yes -i 'C:\Users\app\Desktop\新建文件夹\geranoprime-web-key.pem' `
  ubuntu@18.145.237.182 `
  "sed -i 's/\r$//' /tmp/install-release.sh && bash /tmp/install-release.sh $release $sha256"
```

Expected: checksum matches, Nginx configuration succeeds, service is active,
and `/var/www/geranoprime.com/current` points to the new release.

- [ ] **Step 3: Verify production routes and security headers**

Request:

```text
https://geranoprime.com/
https://geranoprime.com/shop/
https://geranoprime.com/about/
https://geranoprime.com/privacy/
https://geranoprime.com/contact/
https://geranoprime.com/icon.svg
```

Expected: all return 200 through Cloudflare, HTTP redirects to HTTPS, the origin
certificate remains valid, and the Nginx error log remains empty.

- [ ] **Step 4: Verify desktop and mobile presentation**

At 1440×900 and 390×844:

- confirm GERANO PRIME appears in the header and footer;
- confirm the three business-information groups are balanced on desktop and
  stack cleanly on mobile;
- confirm the address is readable without clipping;
- confirm email and telephone links have the correct destinations;
- exercise home → shop → product → cart;
- confirm the browser console reports zero errors and zero warnings.

- [ ] **Step 5: Run final repository checks**

Run:

```powershell
git status --short
git diff --check
git log --oneline -6
```

Expected: clean working tree with the design, plan, implementation, tests, and
deployment commits present on `codex/deploy-geranoprime`.
