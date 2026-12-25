import { describe, expect, it } from 'bun:test';
import type { HTTPResponse, Page } from 'puppeteer';
import { trackPageResponses } from './pageSignals';

const ORIGIN = 'https://example.com';

type FakeResponse = {
  path: string;
  contentType: string;
  buffer: () => Promise<Buffer>;
};

const NEVER_ENDING_BODY = () => new Promise<Buffer>(() => {});

/** Tracks a page that receives the given responses. */
const track = (fakeResponses: FakeResponse[], timeout?: number) => {
  const listeners: ((response: HTTPResponse) => void)[] = [];
  const page = {
    on: (_event: string, listener: (response: HTTPResponse) => void) =>
      listeners.push(listener),
  } as unknown as Page;

  const getPageResponses = trackPageResponses(page, ORIGIN, timeout);

  for (const { path, contentType, buffer } of fakeResponses) {
    listeners[0]?.({
      url: () => `${ORIGIN}${path}`,
      status: () => 200,
      headers: () => ({ 'content-type': contentType }),
      buffer,
    } as unknown as HTTPResponse);
  }

  return getPageResponses();
};

const SCRIPT: FakeResponse = {
  path: '/index.js',
  contentType: 'text/javascript',
  buffer: async () => Buffer.from('content'),
};

describe('trackPageResponses', () => {
  it('does not wait for event streams, whose body never ends', async () => {
    const { scripts, requestUrls, totalSize } = await track([
      SCRIPT,
      {
        path: '/events',
        contentType: 'text/event-stream; charset=utf-8',
        buffer: NEVER_ENDING_BODY,
      },
    ]);

    expect([...scripts.values()]).toEqual(['content']);
    expect(requestUrls).toHaveLength(2);
    expect(totalSize).toBe(7);
  });

  it('stops waiting for a streamed body after the timeout', async () => {
    const { scripts } = await track(
      [
        SCRIPT,
        {
          path: '/stream',
          contentType: 'application/json',
          buffer: NEVER_ENDING_BODY,
        },
      ],
      20
    );

    expect([...scripts.keys()]).toEqual([`${ORIGIN}/index.js`]);
  });
});
