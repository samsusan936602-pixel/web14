# Driftline Cinematic Expedition Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Driftline’s existing static ecommerce frontend in the approved Cinematic Expedition direction while preserving its API boundary, Zustand behavior, 52 SKU catalog, checkout flow, and static export.

**Architecture:** Keep the existing routes, `ApiClient`, stores, and product types intact. Add a small presentation-data layer for brand proof and visual catalog grouping, then refactor the shared shell and core commerce components before updating each route. Store all runtime imagery locally under `public/images/driftline/`, use sourced icons through `lucide-react`, and make motion progressive enhancement so content remains visible without intersection events.

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS 3, Zustand, Framer Motion, Lucide React, Vitest, Testing Library, Playwright CLI, static export.

---

## File Map

### Create

- `public/images/driftline/hero-desktop.webp` — cinematic Colorado tailwater hero.
- `public/images/driftline/hero-mobile.webp` — mobile-specific hero crop.
- `public/images/driftline/featured-collection.webp` — wet gear macro for the featured collection.
- `public/images/driftline/field-journal.webp` — Colorado river editorial image.
- `public/images/driftline/about-river.webp` — About page image.
- `public/images/driftline/catalog/*.webp` — seven category-specific product still lifes.
- `public/images/driftline/ASSET-SOURCES.md` — source or generation provenance and alt guidance.
- `src/lib/data/brand.ts` — navigation, trust, featured product, and editorial content.
- `src/lib/data/catalog.ts` — grouping and selection helpers over existing `Product[]`.
- `src/lib/data/catalog.test.ts` — variant grouping behavior.
- `src/components/IconButton.tsx` — accessible Lucide icon button.
- `src/components/TrustStrip.tsx` — light/dark brand proof strip.
- `src/components/MediaFrame.tsx` — responsive local imagery and overlay.
- `src/components/SectionIntro.tsx` — shared editorial section heading.
- `src/components/QuantityControl.tsx` — accessible quantity controls.
- `src/components/FilterDrawer.tsx` — mobile Shop filter dialog.
- `src/components/Nav.test.tsx` — navigation accessibility and menu behavior.
- `src/components/CartDrawer.test.tsx` — drawer Escape/focus behavior.
- `src/test/setup.ts` — Testing Library matchers and cleanup.
- `vitest.config.ts` — jsdom test configuration.

### Modify

- `package.json` and `package-lock.json` — icons and test dependencies/scripts.
- `tailwind.config.ts` — cinematic shadows, spacing, type sizes, and transitions.
- `src/app/globals.css` — base surfaces, focus, controls, motion fallback, and utilities.
- `src/app/layout.tsx` — font loading, metadata framing, skip link, global shell.
- `src/components/Nav.tsx` — cinematic desktop header and accessible mobile menu.
- `src/components/Footer.tsx` — editorial footer and trust framing.
- `src/components/Reveal.tsx` — visible-by-default progressive animation.
- `src/components/ProductCard.tsx` — editorial catalog tile with variant swatches.
- `src/components/ProductView.tsx` — gallery, sticky purchase panel, proof, and story.
- `src/components/CartDrawer.tsx` — accessible dialog behavior and redesigned rows.
- `src/components/LegalPage.tsx` — readable editorial legal layout.
- `src/app/page.tsx` — approved Cinematic Expedition homepage.
- `src/app/shop/page.tsx` — curated catalog header, grouping, filters, drawer, states.
- `src/app/about/page.tsx` — cinematic origin story.
- `src/app/cart/page.tsx` — editorial item rows and sticky summary.
- `src/app/checkout/page.tsx` — refined stepper, form, and summary.
- `src/app/account/page.tsx` — refined login/profile presentation.
- `src/app/not-found.tsx` — brand-consistent 404.

### Preserve

- `src/lib/api/**`
- `src/lib/store/**`
- `src/lib/data/products.ts`
- `src/lib/api/types.ts`
- legal page copy in `src/app/privacy`, `src/app/refund`, and `src/app/terms`

---

### Task 1: Establish Test and Icon Foundations

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `vitest.config.ts`
- Create: `src/test/setup.ts`

- [ ] **Step 1: Install the exact dependencies**

Run:

```powershell
npm install lucide-react
npm install -D vitest jsdom @vitejs/plugin-react @testing-library/react @testing-library/user-event @testing-library/jest-dom
```

Expected: `package.json` contains `lucide-react` under dependencies and the six
test packages under devDependencies.

- [ ] **Step 2: Add deterministic test scripts**

Set the scripts in `package.json` to:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "test": "vitest run",
  "test:watch": "vitest"
}
```

- [ ] **Step 3: Configure Vitest**

Create `vitest.config.ts`:

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

Create `src/test/setup.ts`:

```ts
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());
```

- [ ] **Step 4: Run the empty suite**

Run: `npm test -- --passWithNoTests`

Expected: PASS with no test files found.

- [ ] **Step 5: Commit**

```powershell
git add package.json package-lock.json vitest.config.ts src/test/setup.ts
git commit -m "test: add frontend verification foundation"
```

---

### Task 2: Add Brand Content, Catalog Grouping, and Local Assets

**Files:**
- Create: `src/lib/data/brand.ts`
- Create: `src/lib/data/catalog.ts`
- Create: `src/lib/data/catalog.test.ts`
- Create: `public/images/driftline/*`

- [ ] **Step 1: Write the failing catalog grouping tests**

Create `src/lib/data/catalog.test.ts`:

```ts
import { describe, expect, it } from 'vitest';
import { allProducts } from './products';
import { groupCatalogProducts, pickProductsBySlug } from './catalog';

describe('groupCatalogProducts', () => {
  it('reduces 52 color SKUs to 26 base products', () => {
    const groups = groupCatalogProducts(allProducts);
    expect(allProducts).toHaveLength(52);
    expect(groups).toHaveLength(26);
    expect(groups.every((group) => group.variants.length === 2)).toBe(true);
  });

  it('preserves the selected SKU and variant data', () => {
    const group = groupCatalogProducts(allProducts).find(
      (item) => item.slug === 'line-wraps-pro'
    );
    expect(group?.primary.id).toBe('line-wraps-pro-ink');
    expect(group?.variants.map((item) => item.attributes.Color)).toEqual([
      'Ink',
      'Moss',
    ]);
  });
});

describe('pickProductsBySlug', () => {
  it('returns requested products in requested order', () => {
    expect(
      pickProductsBySlug(allProducts, [
        'tackle-tote',
        'fly-box-classic',
        'line-wraps-pro',
      ]).map((product) => product.id)
    ).toEqual([
      'tackle-tote-ink',
      'fly-box-classic-ink',
      'line-wraps-pro-ink',
    ]);
  });
});
```

- [ ] **Step 2: Run the test and confirm failure**

Run: `npm test -- src/lib/data/catalog.test.ts`

Expected: FAIL because `./catalog` does not exist.

- [ ] **Step 3: Implement the grouping helper**

Create `src/lib/data/catalog.ts`:

```ts
import { Product } from '@/lib/api/types';

export interface CatalogProduct {
  slug: string;
  primary: Product;
  variants: Product[];
}

const baseSlug = (id: string) => id.replace(/-(ink|moss|amber)$/, '');

export function groupCatalogProducts(products: Product[]): CatalogProduct[] {
  const groups = new Map<string, Product[]>();

  for (const product of products) {
    const slug = baseSlug(product.id);
    groups.set(slug, [...(groups.get(slug) ?? []), product]);
  }

  return Array.from(groups, ([slug, variants]) => ({
    slug,
    primary: variants[0],
    variants,
  }));
}

export function pickProductsBySlug(
  products: Product[],
  slugs: string[]
): Product[] {
  const grouped = groupCatalogProducts(products);
  return slugs.flatMap(
    (slug) => grouped.find((group) => group.slug === slug)?.primary ?? []
  );
}
```

- [ ] **Step 4: Add the shared brand content**

Create `src/lib/data/brand.ts` with these exports:

```ts
export const primaryNavigation = [
  { label: 'Shop', href: '/shop' },
  { label: 'Collections', href: '/shop' },
  { label: 'Journal', href: '/about' },
  { label: 'Our Story', href: '/about' },
] as const;

export const trustPoints = [
  { icon: 'mountain', label: 'Built in Colorado', detail: 'Designed and tested on our home waters.' },
  { icon: 'shield', label: 'Lifetime repair', detail: 'We stand behind every piece.' },
  { icon: 'droplet', label: 'Premium materials', detail: 'Rugged, refined, and built to last.' },
  { icon: 'package', label: 'Free shipping', detail: 'On orders over $75 within the U.S.' },
] as const;

export const featuredProductSlugs = [
  'tackle-tote',
  'fly-box-classic',
  'line-wraps-pro',
] as const;

export const brandImages = {
  heroDesktop: '/images/driftline/hero-desktop.webp',
  heroMobile: '/images/driftline/hero-mobile.webp',
  featured: '/images/driftline/featured-collection.webp',
  journal: '/images/driftline/field-journal.webp',
  about: '/images/driftline/about-river.webp',
} as const;

export const catalogImages = {
  'line-storage': '/images/driftline/catalog/line-storage.webp',
  'hook-boxes': '/images/driftline/catalog/hook-boxes.webp',
  'lure-storage': '/images/driftline/catalog/lure-storage.webp',
  tools: '/images/driftline/catalog/tools.webp',
  'tackle-bags': '/images/driftline/catalog/tackle-bags.webp',
  waterproof: '/images/driftline/catalog/waterproof.webp',
  electronics: '/images/driftline/catalog/electronics.webp',
} as const;
```

- [ ] **Step 5: Generate and store five fitted image assets**

Use the selected Option 3 mock as the visual reference. Generate:

1. `hero-desktop.webp`, 2400×1500: dawn Colorado tailwater, serious angler
   handling an open waterproof tackle bag on wet rock, premium black/moss
   organizers visible, subject on right, dark negative space on left, no
   prominent rod or reel.
2. `hero-mobile.webp`, 1080×1600: same art direction, subject upper-right,
   readable dark lower-left area for copy, no prominent rod or reel.
3. `featured-collection.webp`, 1600×1900: macro wet black/moss technical
   fabric, fly box, line wrap, and pliers on river stone.
4. `field-journal.webp`, 1800×1000: misty Colorado river canyon at dawn with
   distant angler, landscape-first.
5. `about-river.webp`, 1800×1350: hands organizing compact fishing gear beside
   a tailwater, documentary tone.
6. Seven 1400×1400 category still lifes under `catalog/`: line spools and wraps;
   premium fly/hook boxes; lure organizers; pliers/forceps/scissors; tackle
   bags; waterproof pouches/cases; compact fish-finding and lighting
   electronics. Each uses a clean warm-stone or wet-rock setting, Obsidian /
   Moss / Ember accents, no rods or reels, and enough negative space for a
   consistent square crop.

Save locally and convert to WebP without stretching. Create
`public/images/driftline/ASSET-SOURCES.md` listing for each asset: generation
date, generation prompt, intended crop, and alt-text recommendation.

- [ ] **Step 6: Run the helper test**

Run: `npm test -- src/lib/data/catalog.test.ts`

Expected: 3 tests PASS.

- [ ] **Step 7: Commit**

```powershell
git add src/lib/data/brand.ts src/lib/data/catalog.ts src/lib/data/catalog.test.ts public/images/driftline
git commit -m "feat: add cinematic brand content and catalog grouping"
```

---

### Task 3: Build the Cinematic Design Foundation

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Create: `src/components/IconButton.tsx`
- Create: `src/components/TrustStrip.tsx`
- Create: `src/components/MediaFrame.tsx`
- Create: `src/components/SectionIntro.tsx`
- Modify: `src/components/Reveal.tsx`

- [ ] **Step 1: Add global component tokens**

Extend Tailwind with:

```ts
boxShadow: {
  ember: '0 24px 80px rgba(200, 116, 58, 0.16)',
},
letterSpacing: {
  label: '0.16em',
},
transitionTimingFunction: {
  cinematic: 'cubic-bezier(0.22, 1, 0.36, 1)',
},
```

Keep every existing color token and font family unchanged.

- [ ] **Step 2: Replace base CSS with visible-first behavior**

Add these global contracts to `src/app/globals.css`:

```css
body {
  min-width: 320px;
  overflow-x: hidden;
  background: var(--ivory);
  color: var(--ink);
}

::selection {
  background: var(--ember);
  color: white;
}

:focus-visible {
  outline: 2px solid var(--ember);
  outline-offset: 4px;
}

.eyebrow {
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.text-balance {
  text-wrap: balance;
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
```

- [ ] **Step 3: Implement the shared primitives**

`IconButton` accepts `label`, `children`, and normal button props; it renders a
44×44 button with `aria-label={label}`.

`TrustStrip` maps `trustPoints` to Lucide `Mountain`, `ShieldCheck`, `Droplets`,
and `PackageCheck`, with `variant: 'light' | 'dark'`.

`MediaFrame` accepts `desktopSrc`, optional `mobileSrc`, `alt`, `className`, and
`imageClassName`, rendering a `<picture>` with the mobile source below 640px.

`SectionIntro` accepts `eyebrow`, `title`, `body`, and optional `action`.

- [ ] **Step 4: Make Reveal progressive enhancement**

Replace the hidden initial state with:

```tsx
<motion.div
  initial={false}
  whileInView={{ opacity: 1, y: 0 }}
  viewport={{ once: true, margin: '-40px' }}
  transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
  style={{ opacity: 1, transform: 'translateY(0)' }}
>
  {children}
</motion.div>
```

Content must remain visible in full-page screenshots before scrolling.

- [ ] **Step 5: Add the skip link and shell metadata**

In `layout.tsx`, add a skip link targeting `#main-content`, set that id on
`<main>`, and expand the description to the approved positioning. Keep the
existing Fraunces and Inter imports.

- [ ] **Step 6: Verify**

Run: `npm test && npm run build`

Expected: tests PASS and static export completes.

- [ ] **Step 7: Commit**

```powershell
git add tailwind.config.ts src/app/globals.css src/app/layout.tsx src/components/IconButton.tsx src/components/TrustStrip.tsx src/components/MediaFrame.tsx src/components/SectionIntro.tsx src/components/Reveal.tsx
git commit -m "feat: establish cinematic design foundation"
```

---

### Task 4: Rebuild Navigation, Footer, and Cart Drawer Accessibly

**Files:**
- Create: `src/components/Nav.test.tsx`
- Create: `src/components/CartDrawer.test.tsx`
- Modify: `src/components/Nav.tsx`
- Modify: `src/components/Footer.tsx`
- Modify: `src/components/CartDrawer.tsx`

- [ ] **Step 1: Write failing navigation tests**

Test that:

```ts
expect(screen.getByRole('link', { name: 'Driftline home' })).toBeVisible();
expect(screen.getByRole('button', { name: 'Open menu' })).toBeVisible();
await user.click(screen.getByRole('button', { name: 'Open menu' }));
expect(screen.getByRole('dialog', { name: 'Navigation menu' })).toBeVisible();
await user.keyboard('{Escape}');
expect(screen.queryByRole('dialog', { name: 'Navigation menu' })).not.toBeInTheDocument();
expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus();
```

Mock `window.matchMedia` in `src/test/setup.ts` and reset Zustand UI state before
each test.

- [ ] **Step 2: Write failing cart drawer tests**

Seed `useCart` with one item, open the drawer through `useUI`, and assert:

```ts
expect(screen.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
expect(screen.getByRole('link', { name: /checkout/i })).toBeVisible();
await user.keyboard('{Escape}');
expect(screen.queryByRole('dialog', { name: 'Your cart' })).not.toBeInTheDocument();
```

- [ ] **Step 3: Run and confirm failure**

Run: `npm test -- src/components/Nav.test.tsx src/components/CartDrawer.test.tsx`

Expected: FAIL because the current menu and drawer do not expose dialog
semantics or Escape behavior.

- [ ] **Step 4: Implement the global shell**

Update `Nav.tsx` to:

- render the approved navigation from `primaryNavigation`;
- use Lucide `Search`, `UserRound`, `ShoppingBag`, `Menu`, and `X`;
- keep cart count derived from the existing store;
- open a full-screen mobile `role="dialog"` with `aria-modal="true"`;
- move focus to the close button on open;
- close on Escape and restore focus to the menu trigger;
- lock body scroll while open;
- switch from transparent-over-hero to ink after scrolling.

Update `Footer.tsx` to use an editorial brand block, existing route links, and
the dark `TrustStrip`.

Update `CartDrawer.tsx` to use `role="dialog"`, `aria-modal`, an accessible
close button, Escape handling, focus restoration, 44px quantity controls, and
the existing cart store methods without changing their signatures.

- [ ] **Step 5: Run tests and build**

Run:

```powershell
npm test -- src/components/Nav.test.tsx src/components/CartDrawer.test.tsx
npm run build
```

Expected: tests PASS; build exports all routes.

- [ ] **Step 6: Commit**

```powershell
git add src/components/Nav.tsx src/components/Footer.tsx src/components/CartDrawer.tsx src/components/Nav.test.tsx src/components/CartDrawer.test.tsx src/test/setup.ts
git commit -m "feat: rebuild accessible global commerce shell"
```

---

### Task 5: Implement the Approved Homepage

**Files:**
- Modify: `src/app/page.tsx`
- Use: `src/lib/data/brand.ts`
- Use: `src/lib/data/catalog.ts`

- [ ] **Step 1: Replace the homepage content hierarchy**

Build these sections in order:

```text
1. Full-bleed cinematic hero
2. Featured collection macro image + manifesto
3. Three real bestsellers
4. Field Journal teaser linking to /about
5. Dark TrustStrip
```

Use the exact hero content:

```ts
{
  eyebrow: 'Colorado · Field tested',
  title: 'Built for the hours no one sees.',
  body: 'Disciplined organization. Trusted materials. More time on the water that matters.',
  primary: { label: 'Explore the collection', href: '/shop' },
  secondary: { label: 'Our story', href: '/about' }
}
```

The featured collection heading is “Organized for the moments that stay with
you.” Fetch products through `api.getProducts`, then use
`pickProductsBySlug(list, featuredProductSlugs)`. Preserve skeleton, error, and
empty states.

- [ ] **Step 2: Remove template-like sections**

Delete the seven equal category cards, testimonial card grid, placeholder-image
calls, and nonfunctional newsletter success implication. Do not create a
Journal route.

- [ ] **Step 3: Verify desktop and mobile structure**

Run:

```powershell
npm run build
npx --yes --package @playwright/cli playwright-cli -s=driftline goto http://localhost:3000/
npx --yes --package @playwright/cli playwright-cli -s=driftline resize 1440 1024
npx --yes --package @playwright/cli playwright-cli -s=driftline screenshot --filename output/playwright/redesign-home-1440.png --full-page
npx --yes --package @playwright/cli playwright-cli -s=driftline resize 390 844
npx --yes --package @playwright/cli playwright-cli -s=driftline screenshot --filename output/playwright/redesign-home-390.png --full-page
```

Expected: hero CTA is in the first viewport, no blank sections, no horizontal
overflow, and content order matches the approved mock.

- [ ] **Step 4: Commit**

```powershell
git add src/app/page.tsx
git commit -m "feat: implement cinematic Driftline homepage"
```

---

### Task 6: Redesign Product Cards and Shop Discovery

**Files:**
- Modify: `src/components/ProductCard.tsx`
- Create: `src/components/FilterDrawer.tsx`
- Modify: `src/app/shop/page.tsx`

- [ ] **Step 1: Refactor ProductCard around a catalog group**

Change the props to:

```ts
interface ProductCardProps {
  product: Product;
  variants?: Product[];
  priority?: boolean;
}
```

Maintain local selected product state initialized from `product`. Render:

- a large product link and image;
- title, active color, price, and rating;
- swatches for `variants`, each with visible selected state and `aria-pressed`;
- a secondary quick-add icon/button that adds the selected SKU through the
  existing store and opens the existing drawer.

Use `catalogImages[selected.category]` for the visible card and cart image so no
offline SVG placeholder appears in the redesigned catalog.

Do not show a full-width black Add to Cart pill on every card.

- [ ] **Step 2: Implement the mobile filter dialog**

`FilterDrawer` receives `open`, `onClose`, `children`, and `activeCount`. It uses
`role="dialog"`, closes on Escape, restores trigger focus, and renders Apply and
Clear controls supplied by the parent.

- [ ] **Step 3: Refactor Shop data flow**

Keep `api.getProducts` and URL query parameters. Add:

```ts
const [error, setError] = useState('');
const grouped = groupCatalogProducts(products);
const activeFilterCount = [cat, tag, search].filter(Boolean).length;
```

Parse and pass the existing `max` URL query to the API. On API rejection, clear
loading, set a concise error, and render Retry. Display `grouped.length` as the
product model count and “52 variants” only on the unfiltered all-products view.

Desktop uses a compact controls row plus an optional collapsible filter column.
Mobile uses `FilterDrawer`. Render active filter chips with individual clear
buttons and one reset action.

- [ ] **Step 4: Update all ProductCard call sites**

In `ProductView.tsx`, group related products before rendering so color siblings
do not appear as duplicate recommendations. Pass each group’s `primary` and
`variants`.

- [ ] **Step 5: Verify**

Run:

```powershell
npm test
npm run build
```

Browser-check `/shop`, `/shop?cat=tools`, a search with results, and a search
with no results at 1440px and 390px. Expected: accurate counts, usable controls,
no duplicate color cards, and no lost SKU behavior.

- [ ] **Step 6: Commit**

```powershell
git add src/components/ProductCard.tsx src/components/FilterDrawer.tsx src/app/shop/page.tsx src/components/ProductView.tsx
git commit -m "feat: redesign catalog discovery and product cards"
```

---

### Task 7: Rebuild Product Detail and Purchase Controls

**Files:**
- Create: `src/components/QuantityControl.tsx`
- Modify: `src/components/ProductView.tsx`

- [ ] **Step 1: Implement QuantityControl**

Use this public contract:

```ts
interface QuantityControlProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  label?: string;
}
```

Render decrement and increment buttons with `aria-label`, disable decrement at
`min`, and expose the current number in an `aria-live="polite"` element.

- [ ] **Step 2: Recompose ProductView**

Desktop:

- breadcrumbs;
- left gallery with one large image and keyboard-operable thumbnails;
- right `md:sticky md:top-28` purchase panel;
- product identity, rating, SKU, price, description;
- text-labeled color swatches with `aria-pressed`;
- QuantityControl and Ember Add to Cart;
- stock, free-shipping threshold, mock repair, and returns reassurance;
- specification rows;
- material/use section derived only from existing description/specs;
- grouped related products.

Mobile:

- first image;
- purchase identity and CTA;
- remaining gallery;
- specifications and related products.

Keep the existing `handleAdd` payload and cart drawer behavior.
Build the gallery from the category image plus the relevant featured-collection
and field image where appropriate; do not render `productImage(...)` data URIs.

- [ ] **Step 3: Verify interaction**

Run `npm run build`, then browser-check:

```text
/product/line-wraps-pro-ink
/product/tackle-tote-moss
/product/fish-finder-mini-ink
```

Expected: color choice is announced, quantity cannot drop below one, selected
image is used in the cart, and related items do not duplicate base products.

- [ ] **Step 4: Commit**

```powershell
git add src/components/QuantityControl.tsx src/components/ProductView.tsx
git commit -m "feat: rebuild cinematic product purchase experience"
```

---

### Task 8: Restyle Supporting Commerce and Content Routes

**Files:**
- Modify: `src/app/about/page.tsx`
- Modify: `src/app/cart/page.tsx`
- Modify: `src/app/checkout/page.tsx`
- Modify: `src/app/account/page.tsx`
- Modify: `src/components/LegalPage.tsx`
- Modify: `src/app/not-found.tsx`

- [ ] **Step 1: Rebuild About**

Use `brandImages.about`, a dark cinematic intro, a bone editorial story section,
the existing three value statements, and one Shop CTA. Remove
`productImage(...)`.

- [ ] **Step 2: Refine cart and checkout without changing calculations**

Use separated item rows rather than rounded cards, sourced icons instead of
emoji/text symbols, 44px quantity buttons, and sticky desktop summaries. Keep
`cartSubtotal`, `shipping`, `coTax`, `api.checkout`, and the three-step state
machine unchanged.

Replace the order-confirmation fishing emoji with Lucide `CircleCheckBig`.
Add labels and `autoComplete` attributes to checkout inputs. Do not imply that
the mock card is processed.

- [ ] **Step 3: Refine account, legal, and 404**

Use the same dark intro/bone content rhythm. Preserve authentication methods,
error messages, lawyer-review notice, and legal copy. Keep legal content at a
readable `max-w-[68ch]`.

- [ ] **Step 4: Verify all route states**

Check:

```text
/cart empty
/cart with one item
/checkout empty
/checkout steps 1–3
/account login
/account register
/about
/privacy
/refund
/terms
/missing-route
```

Expected: no behavior regression and consistent global hierarchy.

- [ ] **Step 5: Commit**

```powershell
git add src/app/about/page.tsx src/app/cart/page.tsx src/app/checkout/page.tsx src/app/account/page.tsx src/components/LegalPage.tsx src/app/not-found.tsx
git commit -m "feat: unify supporting routes with cinematic design"
```

---

### Task 9: Responsive, Accessibility, and Reduced-Motion QA

**Files:**
- Modify only files with observed defects from Tasks 3–8.

- [ ] **Step 1: Run automated checks**

Run:

```powershell
npm test
npm run build
```

Expected: all tests PASS and static export contains 52 product directories plus
all non-product routes.

- [ ] **Step 2: Capture the required viewport matrix**

Use Playwright CLI to capture homepage, Shop, product detail, cart drawer, and
mobile navigation at:

```text
1440×1024
768×1024
390×844
```

Save under `output/playwright/final/`.

- [ ] **Step 3: Check interaction and accessibility**

For each core surface verify:

- Tab order follows the visual order.
- Every icon button has a readable accessible name.
- Mobile menu, cart, and filter dialogs close on Escape and restore focus.
- Variant selection is not color-only.
- Controls are at least 44px.
- No horizontal overflow.
- Text and Ember states meet WCAG AA.
- Content remains visible with reduced motion.

- [ ] **Step 4: Compare against the selected visual target**

Create side-by-side comparison images using the selected Option 3 mock and the
1440px homepage implementation. Review hierarchy, crop, type scale, spacing,
CTA emphasis, header density, surface colors, radii, and borders. Fix material
differences and repeat the comparison once.

- [ ] **Step 5: Verify the export**

Run:

```powershell
npm run build
(Get-ChildItem out/product -Directory).Count
```

Expected: build succeeds and count is `52`.

- [ ] **Step 6: Commit**

```powershell
git add src public package.json package-lock.json tailwind.config.ts vitest.config.ts
git commit -m "fix: complete responsive and accessibility polish"
```

If no source files changed during QA, do not create an empty commit.

---

### Task 10: Final Documentation and Handoff

**Files:**
- Modify: `docs/design-spec.md`
- Modify: `docs/HANDOFF.md`

- [ ] **Step 1: Update the design documentation**

Record the implemented Cinematic Expedition direction, local asset policy,
responsive behavior, accessible dialogs, catalog grouping presentation, and
commands:

```text
npm test
npm run build
```

Do not alter the API contract or claim that real payment, newsletter delivery,
or lawyer review was completed.

- [ ] **Step 2: Run the final clean verification**

Run:

```powershell
npm test
npm run build
git diff --check
git status --short
```

Expected: tests and build pass; `git diff --check` reports no errors; status
contains only intentional files or pre-existing untracked artifacts.

- [ ] **Step 3: Commit**

```powershell
git add docs/design-spec.md docs/HANDOFF.md
git commit -m "docs: hand off cinematic Driftline redesign"
```

---

## Plan Self-Review

- Spec coverage: global shell, homepage, Shop, product detail, cart, checkout,
  account, About, legal, imagery, motion, accessibility, errors, responsive
  behavior, static export, and visual comparison are each mapped to a task.
- Scope: API implementation, real payment, new legal copy, Journal route, SEO,
  and newsletter backend remain excluded.
- Type consistency: `CatalogProduct`, `groupCatalogProducts`,
  `pickProductsBySlug`, `ProductCardProps`, and `QuantityControlProps` have one
  definition and are used consistently.
- Data integrity: no task changes `Product`, `ApiClient`, `MockApi`, or Zustand
  method signatures.
- Placeholder scan: every task names exact files, commands, behavior, and
  expected results.
