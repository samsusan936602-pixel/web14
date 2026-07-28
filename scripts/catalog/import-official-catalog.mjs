import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
const checkedAt = '2026-07-19';
const pureFishingRightsEvidenceUrl =
  'https://purefishing.com.au/dealer-resources/';
const pureFishingRightsBasis =
  'Pure Fishing dealer resources identify official product and lifestyle images as retailer marketing assets. Public production use remains conditional on Driftline obtaining dealer/media-portal authorization.';

const feeds = {
  plano: {
    brand: 'Plano',
    root: 'https://www.planooutdoors.com',
    url: 'https://www.planooutdoors.com/products.json?limit=250',
    rightsEvidenceUrl: pureFishingRightsEvidenceUrl,
    rightsBasis: pureFishingRightsBasis,
  },
  berkley: {
    brand: 'Berkley',
    root: 'https://www.berkley-fishing.com',
    url: 'https://www.berkley-fishing.com/products.json?limit=250',
    rightsEvidenceUrl: pureFishingRightsEvidenceUrl,
    rightsBasis: pureFishingRightsBasis,
  },
  frabill: {
    brand: 'Frabill',
    root: 'https://frabill.com',
    url: 'https://frabill.com/products.json?limit=250',
    rightsEvidenceUrl: pureFishingRightsEvidenceUrl,
    rightsBasis: pureFishingRightsBasis,
  },
  fishpond: {
    brand: 'Fishpond',
    root: 'https://fishpondusa.com',
    url: 'https://fishpondusa.com/products.json?limit=250',
    rightsEvidenceUrl:
      'https://www.wdawsons.com/wp-content/uploads/2022/10/2023-Fishpond-Digital-Asset-List.pdf',
    rightsBasis:
      'Fishpond dealer digital-asset list publishes product photo asset links for retailer catalog use. Public production use remains conditional on Driftline obtaining dealer authorization.',
  },
};

function slugify(value) {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function cleanText(value = '') {
  return String(value)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstPrice(product) {
  const prices = product.variants
    .map((variant) => Number(variant.price))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : 29.95;
}

function plannedStock(price, index) {
  const base = price >= 150 ? 4 : price >= 80 ? 6 : price >= 40 ? 9 : 14;
  return Math.max(3, base + ((index * 7) % 5) - 2);
}

function variantName(variant) {
  if (variant.title && variant.title !== 'Default Title') return variant.title;
  return 'Standard';
}

function makeFamily({ category, product, feed, index }) {
  const familyId = slugify(`${feed.brand}-${product.handle}`);
  const productUrl = `${feed.root}/products/${product.handle}`;
  const qualifiedImages = product.images
    .filter(
      (image) =>
        image.src &&
        Math.max(Number(image.width), Number(image.height)) >= 1200
    )
    .slice(0, 5);
  if (!qualifiedImages.length) {
    throw new Error(`${feed.brand} ${product.title} has no qualified image.`);
  }

  const price = firstPrice(product);
  const variants = product.variants.map((variant, variantIndex) => ({
    id: slugify(`${familyId}-${variant.id}`),
    name: variantName(variant),
    color: variant.option1 || undefined,
    size: variant.option2 || undefined,
    sku: variant.sku || `${feed.brand.slice(0, 3).toUpperCase()}-${variant.id}`,
    manufacturerVariantId: String(variant.id),
    priceUsd: Number(variant.price) || price,
    plannedStock: plannedStock(Number(variant.price) || price, index + variantIndex),
    availableAtSource: Boolean(variant.available),
  }));

  return {
    familyId,
    category,
    brand: feed.brand,
    familyName: product.title,
    manufacturerModel: variants[0].sku,
    sourceUrl: productUrl,
    procurementUrl: productUrl,
    checkedAt,
    fishingUseEvidence: `${feed.brand} lists this product in its official fishing catalog under ${product.product_type || 'fishing equipment'}.`,
    originalCategory: product.product_type || 'Fishing Equipment',
    description: cleanText(product.body_html).slice(0, 900),
    imageRights: {
      type: 'manufacturer-media',
      basis: feed.rightsBasis,
      evidenceUrl: feed.rightsEvidenceUrl,
      status: 'dealer-authorization-required-before-public-launch',
    },
    variants,
    planning: {
      priceUsd: price,
      stock: variants.reduce((total, variant) => total + variant.plannedStock, 0),
      basis:
        'Price seeded from official manufacturer direct retail; inventory is a Driftline procurement-planning quantity, not live supplier stock.',
    },
    media: qualifiedImages.map((image, mediaIndex) => ({
      sourceUrl: image.src,
      rightsBasis: feed.rightsBasis,
      sourceWidth: Number(image.width),
      sourceHeight: Number(image.height),
      role: ['packshot', 'alternate', 'detail', 'interior', 'scale'][mediaIndex],
      authenticity: 'real-product-photography',
      sourceProductUrl: productUrl,
      manufacturerImageId: String(image.id),
    })),
  };
}

function take(items, count, label) {
  const selected = items.slice(0, count);
  if (selected.length !== count) {
    throw new Error(`${label}: found ${selected.length}/${count} products.`);
  }
  return selected;
}

async function loadFeeds() {
  const loaded = {};
  for (const [key, feed] of Object.entries(feeds)) {
    const response = await fetch(feed.url, {
      headers: { 'User-Agent': 'DriftlineCatalogVerifier/1.0' },
    });
    if (!response.ok) throw new Error(`${feed.url}: HTTP ${response.status}`);
    const payload = await response.json();
    loaded[key] = payload.products.filter(
      (product) =>
        product.images?.length &&
        product.images.some(
          (image) =>
            Math.max(Number(image.width), Number(image.height)) >= 1200
        )
    );
  }
  return loaded;
}

export async function buildOfficialManifest() {
  const { plano, berkley, frabill, fishpond } = await loadFeeds();

  const selections = {
    'line-storage': [
      ...plano.filter((product) =>
        /Line Management Box|Leader Management Box|Line Spool Box|Leader Spool Box/i.test(
          product.title
        )
      ),
      ...berkley.filter((product) => product.product_type === 'Line Tools'),
      ...take(
        berkley.filter(
          (product) =>
            ['Fluorocarbon', 'Superline', 'Monofilament', 'Leaders'].includes(
              product.product_type
            ) &&
            /Bulk Spool|Filler Spool|Pony Spool|Leader Material/i.test(product.title)
        ),
        9,
        'line spool products'
      ),
    ],
    'hook-boxes': take(
      plano.filter(
        (product) =>
          product.product_type === 'Utility Boxes' &&
          !/line|leader|waterproof|crank|swim|spinner|frog|jig|spoon|lure|minnow|soft plastic|lipless|spybait|jerkbait/i.test(
            product.title
          )
      ),
      20,
      'hook and terminal utility boxes'
    ),
    'lure-storage': take(
      [
        ...plano.filter(
          (product) =>
            product.product_type === 'Utility Boxes' &&
            /crank|swim|spinner|frog|jig|spoon|lure|minnow|soft plastic|lipless|spybait|jerkbait/i.test(
              product.title
            )
        ),
        ...plano.filter((product) => product.title === 'Classic One-Tray Tackle Organizer'),
      ],
      20,
      'lure storage'
    ),
    tools: take(
      berkley.filter((product) =>
        [
          'Pliers/Hook Removers',
          'Knives',
          'Rulers/Scales',
          'Multi-Tools',
          'Lip Grips',
          'Cull Kits',
          'Gloves',
        ].includes(product.product_type)
      ),
      20,
      'fishing tools'
    ),
    'tackle-bags': take(
      [
        ...plano.filter(
          (product) =>
            product.product_type === 'Tackle Bags & Backpacks' &&
            !/waterproof|stowall/i.test(product.title)
        ),
        ...fishpond.filter((product) =>
          ['Gear Bag', 'Backpacks', 'Lumbar Packs', 'Chest Pack'].includes(
            product.product_type
          )
        ),
      ],
      20,
      'tackle bags'
    ),
    waterproof: take(
      plano.filter((product) => /waterproof|stowall/i.test(product.title)),
      20,
      'waterproof gear'
    ),
    electronics: take(
      frabill.filter((product) =>
        ['Aerators', 'Aerator Bait Buckets', 'Tip-Up Accessories'].includes(
          product.product_type
        )
      ),
      20,
      'fishing electronics'
    ),
  };

  for (const [category, products] of Object.entries(selections)) {
    if (products.length !== 20) {
      throw new Error(`${category}: ${products.length}/20 products.`);
    }
  }

  const seenHandles = new Set();
  const manifest = [];
  for (const [category, products] of Object.entries(selections)) {
    for (const [index, product] of products.entries()) {
      const feed = frabill.includes(product)
        ? feeds.frabill
        : fishpond.includes(product)
          ? feeds.fishpond
        : berkley.includes(product)
          ? feeds.berkley
          : feeds.plano;
      const identity = `${feed.brand}:${product.handle}`;
      if (seenHandles.has(identity)) {
        throw new Error(`Duplicate product selection: ${identity}`);
      }
      seenHandles.add(identity);
      manifest.push(makeFamily({ category, product, feed, index }));
    }
  }
  return manifest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = await buildOfficialManifest();
  const target = path.join(projectRoot, 'catalog', 'verified-fishing-products.json');
  await writeFile(target, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const summary = Object.fromEntries(
    [...new Set(manifest.map((family) => family.category))].map((category) => [
      category,
      manifest.filter((family) => family.category === category).length,
    ])
  );
  console.log(JSON.stringify({ total: manifest.length, summary }, null, 2));
}
