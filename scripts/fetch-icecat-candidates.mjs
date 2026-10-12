import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const outputDir = path.resolve('output');
const files = (await readdir(outputDir)).filter(
  (file) => file.startsWith('icecat-') && file.endsWith('.json')
);

const candidates = [];
for (const file of files) {
  const items = JSON.parse(await readFile(path.join(outputDir, file), 'utf8'));
  for (const item of items) {
    const match = item.href.match(/-(\d+)\.html$/);
    if (match) {
      candidates.push({
        search: file.slice('icecat-'.length, -'.json'.length),
        title: item.title,
        href: item.href,
        icecatId: match[1],
      });
    }
  }
}

const uniqueCandidates = [
  ...new Map(candidates.map((item) => [item.icecatId, item])).values(),
];
const accessible = [];
let cursor = 0;

async function worker() {
  while (cursor < uniqueCandidates.length) {
    const candidate = uniqueCandidates[cursor++];
    const endpoint = new URL('https://live.icecat.biz/api/');
    endpoint.searchParams.set('shopname', 'starnnn');
    endpoint.searchParams.set('lang', 'en');
    endpoint.searchParams.set('icecat_id', candidate.icecatId);

    try {
      const response = await fetch(endpoint, {
        headers: { accept: 'application/json' },
      });
      if (!response.ok) continue;

      const payload = await response.json();
      if (!payload?.data?.GeneralInfo?.IcecatId) continue;

      accessible.push({ ...candidate, payload });
    } catch {
      // A failed candidate is simply unavailable to this Open Icecat account.
    }
  }
}

await Promise.all(Array.from({ length: 8 }, () => worker()));
accessible.sort((a, b) => Number(a.icecatId) - Number(b.icecatId));

await writeFile(
  path.join(outputDir, 'icecat-accessible.json'),
  `${JSON.stringify(accessible, null, 2)}\n`,
  'utf8'
);

console.log(
  JSON.stringify({
    candidates: uniqueCandidates.length,
    accessible: accessible.length,
    products: accessible.map(({ search, icecatId, payload }) => ({
      search,
      icecatId,
      title: payload.data.GeneralInfo.Title,
      brand: payload.data.GeneralInfo.Brand,
      code: payload.data.GeneralInfo.BrandPartCode,
      images: payload.data.Gallery?.length ?? 0,
    })),
  })
);
