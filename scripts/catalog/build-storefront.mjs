import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
const trademarkSymbols = /[®™©]/g;

export function normalizeStorefrontText(value = '') {
  return String(value)
    .replace(trademarkSymbols, '')
    .replace(/^Classic ProLatch\s+/i, 'Classic ')
    .replace(/^Classic Hydro-Flo\s+/i, 'Classic ')
    .replace(/^EDGE\s+/i, '')
    .replace(/^ProLatch\s+/i, '')
    .replace(/\bEDGE\b/gi, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function localMediaPath(familyId, index, role) {
  return `/images/driftline/products/verified/${familyId}/${String(index + 1).padStart(2, '0')}-${role}.webp`;
}

function optionLabel(variant) {
  return normalizeStorefrontText(
    variant.name || variant.color || variant.size || 'Standard'
  );
}

export function storefrontPlanningStock(price, familyId) {
  const seed = [...String(familyId)].reduce(
    (total, character) => total + character.charCodeAt(0),
    0
  );
  const [minimum, maximum] =
    price >= 200
      ? [4, 6]
      : price >= 100
        ? [5, 7]
        : price >= 50
          ? [7, 10]
          : price >= 25
            ? [9, 12]
            : [12, 16];

  return minimum + (seed % (maximum - minimum + 1));
}

export function buildStorefrontProducts(manifest) {
  return manifest.map((family) => {
    const media = family.media.map((item, index) => ({
      src: localMediaPath(family.familyId, index, item.role),
      alt: `${normalizeStorefrontText(family.brand)} ${normalizeStorefrontText(family.familyName)} — ${item.role} view`,
      role: item.role,
      sourceUrl: item.sourceUrl,
      rightsBasis: item.rightsBasis,
      sourceWidth: item.sourceWidth,
      sourceHeight: item.sourceHeight,
    }));
    const variantOptions = family.variants.map((variant) => ({
      label: optionLabel(variant),
      value: variant.sku,
      available: variant.plannedStock > 0,
    }));

    return {
      id: family.familyId,
      sku: family.manufacturerModel,
      title: normalizeStorefrontText(family.familyName),
      category: family.category,
      price: family.planning.priceUsd,
      currency: 'USD',
      images: media.map((item) => item.src),
      media,
      description:
        normalizeStorefrontText(family.description) ||
        `${family.brand} ${family.familyName}, selected from the manufacturer's official fishing catalog.`,
      specs: [
        { label: 'Brand', value: normalizeStorefrontText(family.brand) },
        { label: 'Manufacturer model', value: family.manufacturerModel },
        {
          label: 'Source category',
          value: family.originalCategory || 'Fishing Equipment',
        },
      ],
      attributes: {
        Brand: family.brand,
        'Family ID': family.familyId,
        'Manufacturer model': family.manufacturerModel,
        'Source URL': family.sourceUrl,
        'Procurement URL': family.procurementUrl,
        'Image rights': family.imageRights.basis,
        'Rights status': family.imageRights.status || 'recorded',
        'Catalog checked': family.checkedAt,
        'Stock basis': 'Driftline procurement planning; not live supplier inventory',
      },
      variants:
        variantOptions.length > 1
          ? [{ name: 'Model option', options: variantOptions }]
          : [],
      tags: [
        family.category,
        family.brand.toLowerCase(),
        'verified-real-product',
      ],
      stock: storefrontPlanningStock(
        family.planning.priceUsd,
        family.familyId
      ),
      rating: 0,
      reviews: 0,
    };
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifestPath = path.join(
    projectRoot,
    'catalog',
    'verified-fishing-products.json'
  );
  const targetPath = path.join(
    projectRoot,
    'src',
    'lib',
    'data',
    'real-products.generated.json'
  );
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const products = buildStorefrontProducts(manifest);
  await writeFile(targetPath, `${JSON.stringify(products, null, 2)}\n`, 'utf8');
  console.log(`Generated ${products.length} verified storefront families.`);
}
