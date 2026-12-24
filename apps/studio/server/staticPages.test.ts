import { beforeAll, describe, expect, it } from 'bun:test';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { brotliCompressSync, brotliDecompressSync } from 'node:zlib';

const PAGE_HTML = `<!doctype html><title>home</title>${'padding'.repeat(300)}`;

type StaticPagesHandler = (typeof import('./staticPages'))['default'];

let handleStaticPage: StaticPagesHandler;

/** Requests the home page with the given encoding and route-rule headers. */
const requestHome = (
  acceptEncoding: string | null,
  routeRuleHeaders: Record<string, string> = {}
) =>
  handleStaticPage({
    path: '/',
    req: {
      method: 'GET',
      url: 'http://localhost/',
      headers: {
        get: (name) => (name === 'accept-encoding' ? acceptEncoding : null),
      },
    },
    res: { headers: new Headers(routeRuleHeaders) },
  });

beforeAll(async () => {
  // The middleware derives `.output/public` from the Nitro server entry.
  const rootDirectory = await mkdtemp(join(tmpdir(), 'static-pages-'));
  const publicDirectory = join(rootDirectory, 'public');

  await mkdir(publicDirectory);
  await writeFile(join(publicDirectory, 'index.html'), PAGE_HTML);
  await writeFile(
    join(publicDirectory, 'index.html.br'),
    brotliCompressSync(PAGE_HTML)
  );

  (globalThis as { __nitro_main__?: string }).__nitro_main__ = pathToFileURL(
    join(rootDirectory, 'server', 'index.mjs')
  ).href;

  handleStaticPage = (await import('./staticPages')).default;
});

describe('staticPages middleware', () => {
  it('forbids CDN recompression of a compressed page', async () => {
    const response = await requestHome('gzip, br');
    const body = new Uint8Array(await response!.arrayBuffer());

    expect(response?.headers.get('Content-Encoding')).toBe('br');
    expect(response?.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate, no-transform'
    );
    expect(brotliDecompressSync(body).toString()).toBe(PAGE_HTML);
  });

  it('lets the CDN compress an uncompressed page', async () => {
    const response = await requestHome(null);

    expect(response?.headers.get('Cache-Control')).toBe(
      'public, max-age=0, must-revalidate'
    );
    expect(await response?.text()).toBe(PAGE_HTML);
  });

  it('keeps the Cache-Control of the route rules', async () => {
    const response = await requestHome('br', {
      'Cache-Control': 'private, no-cache',
    });

    expect(response?.headers.get('Cache-Control')).toBe(
      'private, no-cache, no-transform'
    );
  });
});
