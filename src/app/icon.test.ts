import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('site icon', () => {
  it('provides an SVG icon through the App Router metadata convention', async () => {
    const icon = await readFile(resolve(process.cwd(), 'src/app/icon.svg'), 'utf8');

    expect(icon).toContain('<svg');
    expect(icon).toContain('aria-label="GERANO PRIME"');
  });
});
