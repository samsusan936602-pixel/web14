import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const seeds = [
  '102190793', // Leitz MyBox
  '102190831', // Leitz organizer tray
  '77116081', // Thule Chasm
  '140387920', // Nilox dry bag
  '97545641', // Sandberg solar charger
  '114166904', // Samsung SmartTag2
  '93586757', // Philips inspection light
  '80471087', // Philips headlamp
  '21001232', // Acer power bank
  '23116242', // Trust power bank
  '110105158', // mophie rugged power bank
  '37267749', // Area waterproof case
  '30582257', // Cellularline organizer
  '3271495', // NGS organizer
  // Philips field and inspection lights
  '32126648', '101673716', '22627768', '19881122', '19881126',
  '22202332', '97306367', '49751827', '80471086', '17684845',
  '113392336', '19881127', '49751826', '71553829', '78469710',
  '38101708', '26525404',
  // Compact power, charging and tracking accessories
  '102140360', '120315543', '70493194', '16077931', '70355914',
  '39520818', '132108476', '87225409', '30289742', '124762229',
  '134625628', '59310040', '134785684', '128749176', '97191862',
];

const allowedBrands = new Set([
  'Leitz',
  'Thule',
  'Nilox',
  'Sandberg',
  'Samsung',
  'Philips',
  'Acer',
  'Trust',
  'mophie',
  'Area',
  'Cellularline',
  'NGS',
]);

const queue = seeds.map((id) => ({ id, depth: 0 }));
const queued = new Set(seeds);
const products = [];
const maxDepth = 2;
let cursor = 0;

async function fetchProduct(id) {
  const endpoint = new URL('https://live.icecat.biz/api/');
  endpoint.searchParams.set('shopname', 'starnnn');
  endpoint.searchParams.set('lang', 'en');
  endpoint.searchParams.set('icecat_id', id);
  const response = await fetch(endpoint, {
    headers: { accept: 'application/json' },
  });
  if (!response.ok) return null;
  const payload = await response.json();
  return payload?.data?.GeneralInfo?.IcecatId ? payload.data : null;
}

function relatedItems(data) {
  const related = data.ProductRelated ?? [];
  return related
    .flatMap((group) => group.Product ?? group.Products ?? group)
    .flatMap((item) => (Array.isArray(item) ? item : [item]))
    .filter(Boolean);
}

async function worker() {
  while (cursor < queue.length) {
    const { id, depth } = queue[cursor++];
    try {
      const data = await fetchProduct(id);
      if (!data) continue;
      const info = data.GeneralInfo;
      products.push({
        icecatId: String(info.IcecatId),
        depth,
        title: info.Title,
        productName: info.ProductName,
        brand: info.Brand,
        code: info.BrandPartCode,
        gtin: info.GTIN ?? [],
        category: info.Category,
        description: info.Description,
        summaryDescription: info.SummaryDescription,
        bulletPoints: info.BulletPoints?.Values ?? [],
        gallery: data.Gallery ?? [],
        featuresGroups: data.FeaturesGroups ?? [],
        productRelated: data.ProductRelated ?? [],
      });

      if (depth >= maxDepth || !allowedBrands.has(info.Brand)) continue;
      for (const item of relatedItems(data)) {
        const relatedId = String(
          item.IcecatID ??
            item.IcecatId ??
            item.ProductID ??
            item.ProductId ??
            item.GeneralInfo?.IcecatId ??
            ''
        );
        const brand = item.Brand ?? item.GeneralInfo?.Brand;
        if (!relatedId || queued.has(relatedId)) continue;
        if (brand && brand !== info.Brand) continue;
        queued.add(relatedId);
        queue.push({ id: relatedId, depth: depth + 1 });
      }
    } catch {
      // Products outside Open Icecat are intentionally skipped.
    }
  }
}

await Promise.all(Array.from({ length: 8 }, () => worker()));
products.sort((a, b) => Number(a.icecatId) - Number(b.icecatId));
await writeFile(
  path.resolve('output/open-icecat-pool.json'),
  `${JSON.stringify(products, null, 2)}\n`,
  'utf8'
);

console.log(
  JSON.stringify(
    {
      queued: queue.length,
      accessible: products.length,
      byBrand: Object.fromEntries(
        [...new Set(products.map((product) => product.brand))].map((brand) => [
          brand,
          products.filter((product) => product.brand === brand).length,
        ])
      ),
      products: products.map((product) => ({
        id: product.icecatId,
        brand: product.brand,
        title: product.title,
        category: product.category?.Name?.Value ?? product.category?.Name,
        images: product.gallery.length,
      })),
    },
    null,
    2
  )
);
