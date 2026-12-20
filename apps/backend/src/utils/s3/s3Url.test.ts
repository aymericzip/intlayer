import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { gunzipSync } from 'node:zlib';
import fastifyCompress from '@fastify/compress';
import Fastify from 'fastify';
import { isPublicS3Key, rewriteS3Urls, rewriteS3UrlsOnSend } from './s3Url';

const originalS3PublicUrl = process.env.S3_PUBLIC_URL;
const originalBackendUrl = process.env.BACKEND_URL;

beforeEach(() => {
  process.env.S3_PUBLIC_URL = 'https://s3.example.org';
  process.env.BACKEND_URL = 'https://back.example.org';
});

afterEach(() => {
  process.env.S3_PUBLIC_URL = originalS3PublicUrl;
  process.env.BACKEND_URL = originalBackendUrl;
});

describe('isPublicS3Key', () => {
  it('accepts keys under a public prefix', () => {
    expect(isPublicS3Key('avatars/42.jpg')).toBe(true);
    expect(isPublicS3Key('assets/project/file.svg')).toBe(true);
  });

  it('rejects other prefixes and traversal segments', () => {
    expect(isPublicS3Key('archives/organization.zip')).toBe(false);
    expect(isPublicS3Key('avatars/../archives/organization.zip')).toBe(false);
    expect(isPublicS3Key('avatars//42.jpg')).toBe(false);
    expect(isPublicS3Key('avatars/')).toBe(false);
    expect(isPublicS3Key('avatars/..\\secret')).toBe(false);
  });
});

describe('rewriteS3Urls', () => {
  it('renames every bucket URL to the backend route', () => {
    const payload = JSON.stringify({
      image: 'https://s3.example.org/avatars/42.jpg',
      imageUrl: 'https://s3.example.org/screenshots/site.jpg?v=1',
    });

    expect(JSON.parse(rewriteS3Urls(payload))).toEqual({
      image: 'https://back.example.org/s3/avatars/42.jpg',
      imageUrl: 'https://back.example.org/s3/screenshots/site.jpg?v=1',
    });
  });

  it('keeps other URLs and payloads without bucket URL', () => {
    const payload = JSON.stringify({
      image: 'https://lh3.googleusercontent.com/a/photo.jpg',
    });

    expect(rewriteS3Urls(payload)).toBe(payload);
  });

  it('accepts a bucket URL with a trailing slash', () => {
    process.env.S3_PUBLIC_URL = 'http://localhost:9000/intlayer/';

    expect(
      rewriteS3Urls('"http://localhost:9000/intlayer/assets/project/a.png"')
    ).toBe('"https://back.example.org/s3/assets/project/a.png"');
  });

  it('does nothing without S3_PUBLIC_URL', () => {
    delete process.env.S3_PUBLIC_URL;

    expect(rewriteS3Urls('"https://s3.example.org/avatars/42.jpg"')).toBe(
      '"https://s3.example.org/avatars/42.jpg"'
    );
  });
});

describe('rewriteS3UrlsOnSend', () => {
  const avatarPayload = {
    image: `https://s3.example.org/avatars/${'4'.repeat(2048)}.jpg`,
  };

  const createApp = async () => {
    const app = Fastify();

    // Same order as the server: the hook runs before compression
    app.addHook('onSend', rewriteS3UrlsOnSend);
    await app.register(fastifyCompress, { threshold: 0 });

    app.get('/user', async () => avatarPayload);
    app.get('/forwarded', async (_request, reply) => {
      const body = JSON.stringify(avatarPayload);

      return reply
        .header('content-type', 'application/json')
        .header('content-length', Buffer.byteLength(body))
        .send(body);
    });

    return app;
  };

  it('renames the URLs before the payload is compressed', async () => {
    const app = await createApp();
    const response = await app.inject({
      url: '/user',
      headers: { 'accept-encoding': 'gzip' },
    });

    expect(response.headers['content-encoding']).toBe('gzip');
    expect(JSON.parse(gunzipSync(response.rawPayload).toString())).toEqual({
      image: `https://back.example.org/s3/avatars/${'4'.repeat(2048)}.jpg`,
    });
  });

  it('drops a forwarded content-length that no longer matches', async () => {
    const app = await createApp();
    const response = await app.inject({ url: '/forwarded' });

    expect(response.json()).toEqual({
      image: `https://back.example.org/s3/avatars/${'4'.repeat(2048)}.jpg`,
    });
    expect(Number(response.headers['content-length'])).toBe(
      response.rawPayload.length
    );
  });
});
