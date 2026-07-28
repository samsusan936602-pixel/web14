import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('production Nginx configuration', () => {
  it('preserves managed TLS and redirects HTTP to HTTPS across releases', async () => {
    const config = await readFile(
      resolve(process.cwd(), 'deploy/nginx/geranoprime.com.conf'),
      'utf8',
    );
    const installer = await readFile(
      resolve(process.cwd(), 'deploy/scripts/install-release.sh'),
      'utf8',
    );

    expect(config).toContain('listen 443 ssl');
    expect(config).toContain('/etc/letsencrypt/live/geranoprime.com/fullchain.pem');
    expect(config).toContain('return 301 https://$host$request_uri');
    expect(installer).toContain('--resolve geranoprime.com:443:127.0.0.1');
    expect(installer).toContain('expected_sha256="${2^^}"');
    expect(installer).toContain(
      '<title>GERANO PRIME | Fishing Storage, Tools &amp; Waterproof Gear</title>',
    );
    expect(installer).not.toContain('<title>Driftline');
  });
});
