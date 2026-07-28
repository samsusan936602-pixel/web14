const symbols = /[®™©]/g;

const titleRules: [RegExp, string][] = [
  [/^EDGE\s+/i, ''],
  [/^ProLatch\s+/i, ''],
  [/^Classic ProLatch\s+/i, 'Classic '],
  [/^Classic Hydro-Flo\s+/i, 'Classic '],
];

export function containsTrademarkMark(value: string) {
  return /[®™©]/.test(value);
}

export function normalizeStorefrontText(value: string) {
  let normalized = value.replace(symbols, '');
  for (const [pattern, replacement] of titleRules) {
    normalized = normalized.replace(pattern, replacement);
  }
  return normalized
    .replace(/\bEDGE\b/gi, '')
    .replace(/\s+([,.;:!?])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
}
