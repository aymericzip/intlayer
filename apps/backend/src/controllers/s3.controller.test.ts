import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { Readable } from 'node:stream';
import fastifyCookie from '@fastify/cookie';
import fastifyCors from '@fastify/cors';
import { s3Contract } from '@intlayer/backend-contract/s3';
import { registerContractRoutes } from '@utils/contract/registerContractRoutes';
import Fastify, { type FastifyInstance } from 'fastify';

const findLocalizedFilesMock = vi.fn();

vi.mock('@services/asset.service', () => ({
  findLocalizedFilesByS3Key: findLocalizedFilesMock,
}));
vi.mock('@services/s3.service', () => ({
  // Answers the key, to know which file was served
  getS3Object: async (key: string) => ({
    status: 'found',
    body: Readable.from([key]),
    contentType: 'image/png',
  }),
}));

const { getS3Object } = await import('./s3.controller');

const DEFAULT_KEY = 'assets/project/default.png';
const FRENCH_KEY = 'assets/project/french.png';

describe('getS3Object', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    findLocalizedFilesMock.mockReset();
    findLocalizedFilesMock.mockResolvedValue([
      { locale: 'fr', s3Key: FRENCH_KEY },
    ]);
    app = Fastify();
    await app.register(fastifyCors, { origin: true });
    await app.register(fastifyCookie);
    await app.register(
      async (scope) =>
        registerContractRoutes(scope, s3Contract, { getS3Object }),
      { prefix: s3Contract.prefix }
    );
  });

  afterEach(() => app.close());

  const requestFile = (path: string, cookieLocale?: string) =>
    app.inject({
      url: `/s3/${path}`,
      headers: { origin: 'https://example.com' },
      cookies: cookieLocale ? { INTLAYER_LOCALE: cookieLocale } : {},
    });

  it('serves the file of the search param, publicly cacheable', async () => {
    const response = await requestFile(`${DEFAULT_KEY}?locale=fr`);

    expect(response.body).toBe(FRENCH_KEY);
    expect(response.headers['cache-control']).toBe('public, max-age=3600');
  });

  it('serves the file of the cookie, out of shared caches', async () => {
    const response = await requestFile(DEFAULT_KEY, 'fr');

    expect(response.body).toBe(FRENCH_KEY);
    expect(response.headers['cache-control']).toBe('private, no-cache');
    expect(response.headers.vary).toBe('Origin, Cookie');
  });

  it('prefers the search param to the cookie, even without a match', async () => {
    const response = await requestFile(`${DEFAULT_KEY}?locale=de`, 'fr');

    expect(response.body).toBe(DEFAULT_KEY);
    expect(response.headers['cache-control']).toBe('public, max-age=3600');
  });

  it('serves the default file without a locale, out of shared caches', async () => {
    const response = await requestFile(DEFAULT_KEY);

    expect(response.body).toBe(DEFAULT_KEY);
    expect(response.headers['cache-control']).toBe('private, no-cache');
  });

  it('keeps an asset without localized files publicly cacheable', async () => {
    findLocalizedFilesMock.mockResolvedValue([]);
    const response = await requestFile(DEFAULT_KEY, 'fr');

    expect(response.body).toBe(DEFAULT_KEY);
    expect(response.headers['cache-control']).toBe('public, max-age=3600');
  });

  it('does not look for the locales of the other files', async () => {
    const response = await requestFile('avatars/user.png', 'fr');

    expect(response.body).toBe('avatars/user.png');
    expect(findLocalizedFilesMock).not.toHaveBeenCalled();
  });
});
