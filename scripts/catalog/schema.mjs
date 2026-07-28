export const requiredFamilyFields = [
  'familyId',
  'category',
  'brand',
  'familyName',
  'manufacturerModel',
  'sourceUrl',
  'procurementUrl',
  'checkedAt',
  'fishingUseEvidence',
  'imageRights',
  'variants',
  'planning',
  'media',
];

export const requiredMediaFields = [
  'sourceUrl',
  'rightsBasis',
  'sourceWidth',
  'sourceHeight',
  'role',
  'authenticity',
];

export function normalizeIdentity(value = '') {
  return String(value).trim().toLowerCase().replace(/\s+/g, ' ');
}

export function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}
