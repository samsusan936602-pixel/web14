import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  isHttpUrl,
  normalizeIdentity,
  requiredFamilyFields,
  requiredMediaFields,
} from './schema.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, '..', '..');

const message = (familyId, rule, detail) => ({
  familyId: familyId || '(missing familyId)',
  rule,
  detail,
});

export function validateManifest(manifest, policy) {
  const errors = [];
  const families = Array.isArray(manifest) ? manifest : [];
  const familyIds = new Set();
  const manufacturerModels = new Map();
  const summary = Object.fromEntries(
    policy.requiredCategories.map((category) => [
      category,
      { families: 0, variants: 0 },
    ])
  );

  if (!Array.isArray(manifest)) {
    errors.push(message('', 'manifest.type', 'Manifest must be an array.'));
  }

  for (const family of families) {
    const familyId = family?.familyId;

    for (const field of requiredFamilyFields) {
      const value = family?.[field];
      if (
        value === undefined ||
        value === null ||
        value === '' ||
        (Array.isArray(value) && field !== 'variants' && value.length === 0)
      ) {
        errors.push(message(familyId, `family.${field}`, `${field} is required.`));
      }
    }

    if (familyIds.has(familyId)) {
      errors.push(message(familyId, 'family.duplicate', 'Family ID must be unique.'));
    }
    if (familyId) familyIds.add(familyId);

    if (!policy.requiredCategories.includes(family?.category)) {
      errors.push(
        message(
          familyId,
          'family.category',
          `Unknown category: ${family?.category ?? '(missing)'}.`
        )
      );
    } else {
      summary[family.category].families += 1;
      summary[family.category].variants += Math.max(
        1,
        Array.isArray(family.variants) ? family.variants.length : 0
      );
    }

    const modelIdentity = normalizeIdentity(
      `${family?.brand ?? ''}|${family?.manufacturerModel ?? ''}`
    );
    if (modelIdentity !== '|') {
      const existing = manufacturerModels.get(modelIdentity);
      if (existing) {
        errors.push(
          message(
            familyId,
            'family.model-duplicate',
            `Manufacturer model is already assigned to ${existing}.`
          )
        );
      } else {
        manufacturerModels.set(modelIdentity, familyId);
      }
    }

    for (const field of ['sourceUrl', 'procurementUrl']) {
      if (family?.[field] && !isHttpUrl(family[field])) {
        errors.push(message(familyId, `family.${field}`, `${field} must be an HTTP URL.`));
      }
    }

    if (
      family?.imageRights?.type &&
      !policy.allowedRightsTypes.includes(family.imageRights.type)
    ) {
      errors.push(
        message(
          familyId,
          'rights.type',
          `Unsupported rights type: ${family.imageRights.type}.`
        )
      );
    }
    if (!family?.imageRights?.basis || !isHttpUrl(family?.imageRights?.evidenceUrl)) {
      errors.push(
        message(
          familyId,
          'rights.evidence',
          'Image-rights basis and evidence URL are required.'
        )
      );
    }

    if (
      family?.originalCategory &&
      policy.rejectedOriginalCategories.includes(family.originalCategory)
    ) {
      errors.push(
        message(
          familyId,
          'relevance.original-category',
          `Rejected source category: ${family.originalCategory}.`
        )
      );
    }

    const searchable = normalizeIdentity(
      `${family?.familyName ?? ''} ${family?.fishingUseEvidence ?? ''}`
    );
    for (const term of policy.rejectedProductTerms) {
      if (searchable.includes(normalizeIdentity(term))) {
        errors.push(
          message(familyId, 'relevance.rejected-term', `Rejected product term: ${term}.`)
        );
      }
    }

    const media = Array.isArray(family?.media) ? family.media : [];
    const packshot = media.find((item) => item?.role === 'packshot');
    if (!packshot) {
      errors.push(message(familyId, 'media.packshot', 'A main packshot is required.'));
    }

    for (const [index, item] of media.entries()) {
      for (const field of requiredMediaFields) {
        if (item?.[field] === undefined || item?.[field] === null || item?.[field] === '') {
          errors.push(
            message(familyId, `media.${field}`, `Media ${index + 1} requires ${field}.`)
          );
        }
      }
      if (item?.authenticity !== 'real-product-photography') {
        errors.push(
          message(
            familyId,
            'media.authenticity',
            'Only verified real-product photography is allowed.'
          )
        );
      }
      if (!isHttpUrl(item?.sourceUrl)) {
        errors.push(message(familyId, 'media.sourceUrl', 'Media source URL is invalid.'));
      }
    }

    if (
      packshot &&
      Math.max(Number(packshot.sourceWidth), Number(packshot.sourceHeight)) <
        policy.minimumMainImageLongestSide
    ) {
      errors.push(
        message(
          familyId,
          'media.resolution',
          `Main image must be at least ${policy.minimumMainImageLongestSide}px on its longest side.`
        )
      );
    }
  }

  for (const category of policy.requiredCategories) {
    if (summary[category].families < policy.minimumFamiliesPerCategory) {
      errors.push(
        message(
          category,
          'category.minimum-families',
          `${summary[category].families}/${policy.minimumFamiliesPerCategory} verified families.`
        )
      );
    }
  }

  return { errors, summary };
}

export async function runValidation({
  manifestPath = path.join(projectRoot, 'catalog', 'verified-fishing-products.json'),
  policyPath = path.join(projectRoot, 'catalog', 'source-policy.json'),
} = {}) {
  const [manifest, policy] = await Promise.all([
    readFile(manifestPath, 'utf8').then(JSON.parse),
    readFile(policyPath, 'utf8').then(JSON.parse),
  ]);
  return validateManifest(manifest, policy);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await runValidation();
  for (const [category, counts] of Object.entries(result.summary)) {
    console.log(`${category}: ${counts.families} families, ${counts.variants} variants`);
  }
  if (result.errors.length) {
    console.error(JSON.stringify(result.errors, null, 2));
    process.exitCode = 1;
  } else {
    console.log('Verified catalog manifest passed.');
  }
}
