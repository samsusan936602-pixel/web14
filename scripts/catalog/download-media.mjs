import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');
const maxImageBytes = 25 * 1024 * 1024;

function safeSegment(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function extensionFor(contentType) {
  const normalized = contentType.split(';')[0].trim().toLowerCase();
  return (
    {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/tiff': '.tif',
    }[normalized] ?? null
  );
}

export function flattenMedia(manifest) {
  return manifest.flatMap((family) =>
    (family.media ?? []).map((media, index) => ({
      familyId: family.familyId,
      familyName: family.familyName,
      mediaIndex: index,
      ...media,
    }))
  );
}

export async function downloadMedia({
  manifest,
  outputRoot,
  fetchImpl = fetch,
  retries = 3,
}) {
  const items = [];
  const mediaItems = flattenMedia(manifest);

  for (const media of mediaItems) {
    if (media.authenticity !== 'real-product-photography') {
      throw new Error(
        `${media.familyId} media ${media.mediaIndex + 1}: ` +
          'Only verified real-product photography may be downloaded.'
      );
    }
  }

  await mkdir(outputRoot, { recursive: true });

  for (const media of mediaItems) {
    let lastError;
    for (let attempt = 1; attempt <= retries; attempt += 1) {
      try {
        const response = await fetchImpl(media.sourceUrl, {
          headers: { 'User-Agent': 'DriftlineCatalogVerifier/1.0' },
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const contentType = response.headers.get('content-type') ?? '';
        const extension = extensionFor(contentType);
        if (!extension) {
          throw new Error(`Unsupported content type: ${contentType || '(missing)'}`);
        }
        const bytes = Buffer.from(await response.arrayBuffer());
        if (bytes.length === 0 || bytes.length > maxImageBytes) {
          throw new Error(`Invalid image byte length: ${bytes.length}`);
        }
        const sha256 = createHash('sha256').update(bytes).digest('hex');
        if (media.sha256 && media.sha256.toLowerCase() !== sha256) {
          throw new Error('Checksum mismatch');
        }
        const familyDir = path.join(outputRoot, safeSegment(media.familyId));
        await mkdir(familyDir, { recursive: true });
        const rawPath = path.join(
          familyDir,
          `${String(media.mediaIndex + 1).padStart(2, '0')}-${media.role}${extension}`
        );
        await writeFile(rawPath, bytes);
        items.push({
          ...media,
          contentType,
          bytes: bytes.length,
          sha256,
          rawPath,
        });
        lastError = undefined;
        break;
      } catch (error) {
        lastError = error;
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 250));
        }
      }
    }
    if (lastError) {
      throw new Error(
        `${media.familyId} media ${media.mediaIndex + 1}: ${lastError.message}`
      );
    }
  }
  return { downloadedAt: new Date().toISOString(), items };
}

export async function runDownload({
  manifestPath = path.join(projectRoot, 'catalog', 'verified-fishing-products.json'),
  outputRoot = path.join(projectRoot, 'output', 'catalog-source-media'),
  reportPath = path.join(projectRoot, 'output', 'catalog-download-report.json'),
} = {}) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const report = await downloadMedia({ manifest, outputRoot });
  await mkdir(path.dirname(reportPath), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`);
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const report = await runDownload();
  console.log(`Downloaded ${report.items.length} verified real-product images.`);
}
