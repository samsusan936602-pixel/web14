import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const fixedSelections = {
  tools: [
    '32126648', '101673716', '22627768', '19881122', '19881126',
    '22202332', '97306367', '49751827', '80471086', '17684845',
    '113392336', '19881127', '49751826', '71553829', '78469710',
    '38101708', '26525404', '80471087', '93586757',
  ],
  'tackle-bags': [
    '77116527', '77116528', '77116529', '77116530', '77116606',
    '77116611', '77116613', '77116616', '77116790', '77116791',
    '77116792', '77117149', '77117158', '77117429', '77117430',
    '77117463', '77117465', '77117466', '77117467', '3271495',
  ],
  waterproof: [
    '102190625', '102190630', '102190793', '102190803', '102190807',
    '102190811', '102190820', '102190825', '102190831', '102190834',
    '102190835', '140387920', '37267740', '37267749', '37267771',
    '37267778', '77116081', '77116083', '77116089', '77116094',
  ],
  electronics: [
    '21001232', '23116242', '97545641', '110105158', '114166904',
    '102140360', '120315543', '70493194', '16077931', '70355914',
    '39520818', '132108476', '87225409', '30289742', '124762229',
    '134625628', '59310040', '134785684', '128749176', '97191862',
  ],
};

const pricePatterns = {
  'line-storage': [22, 24, 26, 28, 30, 32, 34],
  'hook-boxes': [18, 20, 22, 24, 27, 29, 32],
  'lure-storage': [29, 32, 35, 38, 42, 46, 49],
  tools: [29, 34, 39, 44, 49, 59, 69, 79, 89],
  'tackle-bags': [99, 119, 129, 149, 169, 179, 199],
  waterproof: [24, 29, 34, 39, 49, 59, 69],
  electronics: [24, 29, 34, 39, 49, 59, 69, 89, 119, 149],
};

const categoryUse = {
  'line-storage': 'off-water line and spool organization',
  'hook-boxes': 'sorting packets of hooks and small terminal tackle',
  'lure-storage': 'bench-side lure and accessory organization',
  tools: 'hands-free rigging, inspection, and low-light field work',
  'tackle-bags': 'carrying tackle trays, layers, and field essentials',
  waterproof: 'protecting small essentials around spray and wet weather',
  electronics: 'organizing, powering, or locating small field electronics',
};

const pool = JSON.parse(
  await readFile(path.resolve('output/open-icecat-pool.json'), 'utf8')
);
const byId = new Map(pool.map((product) => [product.icecatId, product]));
const usedIds = new Set(Object.values(fixedSelections).flat());

function takeLeitz(pattern, count) {
  const preferred = pool.filter(
    (product) =>
      product.brand === 'Leitz' &&
      product.gallery.length > 0 &&
      !usedIds.has(product.icecatId) &&
      pattern.test(product.title)
  );
  const fallback = pool.filter(
    (product) =>
      product.brand === 'Leitz' &&
      product.gallery.length > 0 &&
      !usedIds.has(product.icecatId) &&
      !preferred.includes(product)
  );
  const selected = [...preferred, ...fallback].slice(0, count);
  if (selected.length !== count) {
    throw new Error(`Could only select ${selected.length}/${count} Leitz products`);
  }
  selected.forEach((product) => usedIds.add(product.icecatId));
  return selected.map((product) => product.icecatId);
}

const selections = {
  'line-storage': takeLeitz(/small|cd storage|dvd storage|storage tray/i, 20),
  'hook-boxes': takeLeitz(/organizer|organiser|drawer/i, 20),
  'lure-storage': takeLeitz(/medium|large|cube/i, 20),
  ...fixedSelections,
};
const selectedIds = Object.values(selections).flat();
if (selectedIds.length !== 139 || new Set(selectedIds).size !== 139) {
  throw new Error('Catalog selections must contain 139 unique Icecat products');
}

const imageDir = path.resolve('public/images/driftline/products/icecat');
await mkdir(imageDir, { recursive: true });
for (const file of await readdir(imageDir)) {
  if (file.endsWith('.webp') || file.endsWith('.source')) {
    await unlink(path.join(imageDir, file));
  }
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 72);
}

function plainText(value = '') {
  return value
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function featureSpecs(product) {
  const preferred = [
    'Volume', 'Material', 'Product colour', 'Width', 'Depth', 'Height',
    'Weight', 'Battery capacity', 'Luminous flux', 'International Protection (IP) code',
  ];
  const features = product.featuresGroups.flatMap((group) => group.Features ?? []);
  const selected = [];
  for (const name of preferred) {
    const feature = features.find(
      (item) => item.Feature?.Name?.Value === name && item.PresentationValue
    );
    if (feature && !selected.some((item) => item.label === name)) {
      selected.push({ label: name, value: String(feature.PresentationValue) });
    }
    if (selected.length === 3) break;
  }
  for (const feature of features) {
    const label = feature.Feature?.Name?.Value;
    const value = feature.PresentationValue;
    if (!label || !value || selected.some((item) => item.label === label)) continue;
    selected.push({ label, value: String(value) });
    if (selected.length === 3) break;
  }
  return selected;
}

async function downloadImage(url, target) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Image download failed: ${response.status} ${url}`);
      }
      await writeFile(target, Buffer.from(await response.arrayBuffer()));
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 350));
    }
  }
  throw lastError;
}

const products = [];
const pendingImages = [];
for (const [category, ids] of Object.entries(selections)) {
  ids.forEach((id, index) => {
    const source = byId.get(id);
    if (!source) throw new Error(`Missing Open Icecat product ${id}`);
    const slug = `${slugify(`${source.brand}-${source.productName ?? source.title}`)}-${id}`;
    const gallery = source.gallery
      .filter((image) => image.Pic && image.IsPrivate !== '1')
      .slice(0, 3);
    if (!gallery.length) throw new Error(`No public product image for ${id}`);
    const images = gallery.map((image, imageIndex) => {
      const basename = `${slug}-${imageIndex + 1}`;
      pendingImages.push({
        url: image.Pic500x500 || image.Pic,
        raw: path.join(imageDir, `${basename}.source`),
      });
      return `/images/driftline/products/icecat/${basename}.webp`;
    });
    const originalDescription = plainText(source.description?.LongDesc);
    const context =
      `Manufacturer-described ${source.category?.Name?.Value?.toLowerCase() ?? 'accessory'} ` +
      `selected by Driftline for ${categoryUse[category]}.`;
    const qualification =
      source.brand === 'Leitz'
        ? category === 'waterproof'
          ? ' It is manufacturer-described as water-resistant, not sealed or submersible.'
          : ' It is a general-purpose organizer, not a sealed purpose-built tackle box.'
        : source.brand === 'Thule' && category === 'waterproof'
          ? ' It is weather-resistant carry gear, not a submersible dry bag.'
          : '';
    products.push({
      id: slug,
      sku: `SRC-${source.brand.slice(0, 3).toUpperCase()}-${source.code || id}`,
      title: `${source.brand} ${source.productName ?? source.title}`.replace(/\s+/g, ' ').trim(),
      category,
      price:
        pricePatterns[category][index % pricePatterns[category].length] +
        Math.floor(index / pricePatterns[category].length) * 4,
      currency: 'USD',
      images,
      description: `${context}${qualification}${originalDescription ? ` ${originalDescription}` : ''}`.slice(0, 640),
      specs: featureSpecs(source),
      attributes: {
        Brand: source.brand,
        GTIN: source.gtin?.[0] ?? 'Not supplied',
        'Manufacturer code': source.code || 'Not supplied',
        'Icecat ID': id,
        'Original category': source.category?.Name?.Value ?? 'Not supplied',
        'Data source': 'Open Icecat — brand-authorized product sheet',
        'Source URL': `https://live.icecat.biz/api/?lang=en&icecat_id=${id}`,
        'Price basis': 'Driftline planning retail — verify supplier quote',
        'Stock basis': 'Initial procurement plan — not live supplier inventory',
        'Catalog status': 'Real procurement candidate',
      },
      variants: [],
      tags: [category, source.brand.toLowerCase(), 'sourced'],
      stock: Math.max(4, 16 - ((index * 3 + Number(id.slice(-2))) % 12)),
      rating: 0,
      reviews: 0,
    });
  });
}

products.push({
  id: 'new-zealand-strike-indicator-tool-kit',
  sku: 'SRC-NZSI-TOOL',
  title: 'New Zealand Strike Indicator Tool Kit',
  category: 'tools',
  price: 24,
  currency: 'USD',
  images: [
    '/images/driftline/products/dealer/nz-strike-indicator-tool-kit-front.webp',
    '/images/driftline/products/dealer/nz-strike-indicator-tool-kit-back.webp',
  ],
  description:
    'A compact fly-fishing tool for building, adjusting, and removing knotless wool strike indicators without damaging the leader. The kit includes the tool, spare tubing, and wool samples.',
  specs: [
    { label: 'Included tubing', value: '12 in / 30 cm' },
    { label: 'Included wool', value: 'White and fluorescent green samples' },
    { label: 'Attachment', value: 'Integrated vest / zinger loop' },
  ],
  attributes: {
    Brand: 'New Zealand Strike Indicator',
    GTIN: '852753004008',
    'Manufacturer code': 'TOOL',
    'Original category': 'Fly Fishing Indicator Tools',
    'Data source': 'Authorized public dealer resources',
    'Source URL': 'https://www.strikeindicator.com/Articles.asp?ID=260',
    'Usage permission': 'Dealer resource page permits supplied images and shopping-cart descriptions subject to brand guidelines.',
    'Price basis': 'Driftline planning retail — verify supplier quote',
    'Stock basis': 'Initial procurement plan — not live supplier inventory',
    'Catalog status': 'Real procurement candidate',
  },
  variants: [],
  tags: ['tools', 'fly-fishing', 'sourced'],
  stock: 12,
  rating: 0,
  reviews: 0,
});

if (products.length !== 140) throw new Error(`Expected 140 products, got ${products.length}`);
let imageCursor = 0;
async function imageWorker() {
  while (imageCursor < pendingImages.length) {
    const { url, raw } = pendingImages[imageCursor++];
    await downloadImage(url, raw);
  }
}
await Promise.all(Array.from({ length: 8 }, () => imageWorker()));
await writeFile(
  path.resolve('src/lib/data/real-products.generated.json'),
  `${JSON.stringify(products, null, 2)}\n`,
  'utf8'
);
await writeFile(
  path.resolve('output/real-catalog-image-manifest.json'),
  `${JSON.stringify(pendingImages, null, 2)}\n`,
  'utf8'
);

console.log(
  JSON.stringify({
    products: products.length,
    images: pendingImages.length + 2,
    categories: Object.fromEntries(
      Object.keys(selections).map((category) => [
        category,
        products.filter((product) => product.category === category).length,
      ])
    ),
  })
);
