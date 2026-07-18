import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const input = path.resolve('src/lib/data/real-products.generated.json');
const output = path.resolve('catalog/rejected-candidates.json');
const products = JSON.parse(await readFile(input, 'utf8'));

const rejected = products.map((product) => ({
  id: product.id,
  title: product.title,
  assignedCategory: product.category,
  originalCategory: product.attributes?.['Original category'] ?? 'Unknown',
  sourceUrl: product.attributes?.['Source URL'] ?? '',
  reason:
    product.attributes?.['Original category'] === 'Fly Fishing Indicator Tools'
      ? 'Previous draft does not meet the new high-resolution media evidence schema.'
      : 'Previous draft was not verified as a distinct, purpose-built fishing product family.',
}));

await mkdir(path.dirname(output), { recursive: true });
await writeFile(output, `${JSON.stringify(rejected, null, 2)}\n`);
console.log(`Quarantined ${rejected.length} legacy candidates.`);
