import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');

function localMediaPath(familyId, index, role) {
  return `/images/driftline/products/verified/${familyId}/${String(index + 1).padStart(2, '0')}-${role}.webp`;
}

function optionLabel(variant) {
  return variant.name || variant.color || variant.size || 'Standard';
}

export function buildStorefrontProducts(manifest) {
  return manifest.map((family) => {
    const media = family.media.map((item, index) => ({
      src: localMediaPath(family.familyId, index, item.role),
      alt: `${family.brand} ${family.familyName} — ${item.role} view`,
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
      title: family.familyName,
      category: family.category,
      price: family.planning.priceUsd,
      currency: 'USD',
      images: media.map((item) => item.src),
      media,
      description:
        family.description ||
        `${family.brand} ${family.familyName}, selected from the manufacturer's official fishing catalog.`,
      specs: [
        { label: 'Brand', value: family.brand },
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
      stock: family.planning.stock,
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
