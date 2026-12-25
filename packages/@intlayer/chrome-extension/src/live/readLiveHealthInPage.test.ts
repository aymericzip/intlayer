import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { readLiveHealthInPage } from './readLiveHealthInPage';

const originalGlobals = {
  fetch: globalThis.fetch,
  location: globalThis.location,
};

let requestedUrls: string[] = [];

/** Answers each request with the next body, then with the last one. */
const mockAnswers = (...bodies: unknown[]): void => {
  Object.assign(globalThis, {
    fetch: async (url: string) => {
      const body = bodies[Math.min(requestedUrls.length, bodies.length - 1)];
      requestedUrls.push(url);
      return typeof body === 'string'
        ? new Response(body)
        : Response.json(body);
    },
  });
};

describe('readLiveHealthInPage', () => {
  beforeEach(() => {
    requestedUrls = [];
    Object.assign(globalThis, { location: { origin: 'https://example.com' } });
  });

  afterEach(() => {
    Object.assign(globalThis, originalGlobals);
  });

  it('waits for the check sent by Studio', async () => {
    mockAnswers(
      { status: 'ok', lastCheckId: null },
      { status: 'ok', lastCheckId: 'check' }
    );

    expect(await readLiveHealthInPage(null, 'check', 2000)).toEqual({
      liveUrl: 'https://example.com/_intlayer',
      health: { status: 'ok', lastCheckId: 'check' },
    });
    expect(requestedUrls).toHaveLength(2);
  });

  it('reads the server of liveContent.url', async () => {
    mockAnswers({ status: 'ok', lastCheckId: 'check' });

    await readLiveHealthInPage('https://live.example.com/', 'check', 50);
    expect(requestedUrls).toEqual([
      'https://live.example.com/_intlayer/health',
    ]);
  });

  it('ignores the HTML page some sites answer to any URL', async () => {
    mockAnswers('<html></html>');

    expect((await readLiveHealthInPage(null, 'check', 2000)).health).toBeNull();
    expect(requestedUrls).toHaveLength(1);
  });
});
