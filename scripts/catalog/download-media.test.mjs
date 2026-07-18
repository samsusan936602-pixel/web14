import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { downloadMedia } from './download-media.mjs';

const onePixelPng = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

async function withServer(handler, callback) {
  const server = createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  try {
    return await callback(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function manifest(sourceUrl, overrides = {}) {
  return [
    {
      familyId: 'real-fishing-box',
      familyName: 'Real Fishing Box',
      media: [
        {
          sourceUrl,
          role: 'packshot',
          sourceWidth: 1600,
          sourceHeight: 1600,
          authenticity: 'real-product-photography',
          rightsBasis: 'Authorized feed',
          ...overrides,
        },
      ],
    },
  ];
}

test('downloads image content and records checksum', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, { 'content-type': 'image/png' });
      response.end(onePixelPng);
    },
    async (baseUrl) => {
      const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'driftline-media-'));
      try {
        const report = await downloadMedia({
          manifest: manifest(`${baseUrl}/product.png`),
          outputRoot,
          retries: 1,
        });
        assert.equal(report.items.length, 1);
        assert.match(report.items[0].sha256, /^[a-f0-9]{64}$/);
        assert.deepEqual(await readFile(report.items[0].rawPath), onePixelPng);
      } finally {
        await rm(outputRoot, { recursive: true, force: true });
      }
    }
  );
});

test('rejects non-image responses', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end('<html>not an image</html>');
    },
    async (baseUrl) => {
      const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'driftline-media-'));
      try {
        await assert.rejects(
          downloadMedia({
            manifest: manifest(`${baseUrl}/not-image`),
            outputRoot,
            retries: 1,
          }),
          /Unsupported content type/
        );
      } finally {
        await rm(outputRoot, { recursive: true, force: true });
      }
    }
  );
});

test('rejects checksum mismatches', async () => {
  await withServer(
    (_request, response) => {
      response.writeHead(200, { 'content-type': 'image/png' });
      response.end(onePixelPng);
    },
    async (baseUrl) => {
      const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'driftline-media-'));
      try {
        await assert.rejects(
          downloadMedia({
            manifest: manifest(`${baseUrl}/product.png`, { sha256: '0'.repeat(64) }),
            outputRoot,
            retries: 1,
          }),
          /Checksum mismatch/
        );
      } finally {
        await rm(outputRoot, { recursive: true, force: true });
      }
    }
  );
});

test('rejects generated or unknown media before making a request', async () => {
  const outputRoot = await mkdtemp(path.join(os.tmpdir(), 'driftline-media-'));
  let requested = false;
  try {
    await assert.rejects(
      downloadMedia({
        manifest: manifest('https://example.com/generated.webp', {
          authenticity: 'ai-generated',
        }),
        outputRoot,
        retries: 1,
        fetchImpl: async () => {
          requested = true;
          throw new Error('must not request');
        },
      }),
      /Only verified real-product photography/
    );
    assert.equal(requested, false);
  } finally {
    await rm(outputRoot, { recursive: true, force: true });
  }
});
