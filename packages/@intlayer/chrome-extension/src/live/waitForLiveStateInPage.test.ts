import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { waitForLiveStateInPage } from './waitForLiveStateInPage';

const originalGlobals = {
  EventSource: globalThis.EventSource,
  fetch: globalThis.fetch,
  location: globalThis.location,
  getEntriesByType: performance.getEntriesByType,
};

let openedUrls: string[] = [];

/** Event stream sending the given events, or failing when there is none. */
const mockEventStream = (
  events: { lastEventId: string; data: string }[] | 'error' | 'silent'
): void => {
  class MockEventSource {
    onmessage?: (event: { lastEventId: string; data: string }) => void;
    onerror?: () => void;

    constructor(url: string) {
      openedUrls.push(url);
      queueMicrotask(() => {
        if (events === 'silent') return;
        if (events === 'error') this.onerror?.();
        else for (const event of events) this.onmessage?.(event);
      });
    }

    close(): void {}
  }

  Object.assign(globalThis, { EventSource: MockEventSource });
};

const mockStateRoute = (createResponse: () => Response): void => {
  Object.assign(globalThis, { fetch: async () => createResponse() });
};

const firstEvent = { lastEventId: 'tag-1', data: '{"flags":{"beta":false}}' };
const secondEvent = { lastEventId: 'tag-2', data: '{"flags":{"beta":true}}' };

describe('waitForLiveStateInPage', () => {
  beforeEach(() => {
    openedUrls = [];
    Object.assign(globalThis, { location: { origin: 'https://example.com' } });
    performance.getEntriesByType = () => [];
  });

  afterEach(() => {
    const { getEntriesByType, ...globals } = originalGlobals;
    Object.assign(globalThis, globals);
    performance.getEntriesByType = getEntriesByType;
  });

  it('returns the first state of the stream of the site', async () => {
    mockEventStream([firstEvent]);

    expect(await waitForLiveStateInPage(null, 50)).toEqual({
      status: 'received',
      tag: 'tag-1',
      state: { flags: { beta: false } },
    });
    expect(openedUrls).toEqual(['https://example.com/_intlayer/events']);
  });

  it('skips the state already known', async () => {
    mockEventStream([firstEvent, secondEvent]);

    expect(await waitForLiveStateInPage('tag-1', 50)).toMatchObject({
      status: 'received',
      tag: 'tag-2',
    });
  });

  it('tells when nothing changed before the timeout', async () => {
    mockEventStream([firstEvent]);

    expect(await waitForLiveStateInPage('tag-1', 10)).toEqual({
      status: 'unchanged',
    });
  });

  it('uses the live origin the page already requested', async () => {
    mockEventStream([firstEvent]);
    performance.getEntriesByType = () =>
      [
        { name: 'https://example.com/index.js' },
        { name: 'https://live.example.com/_intlayer/dictionaries/home/en' },
      ] as PerformanceResourceTiming[];

    await waitForLiveStateInPage(null, 50);

    expect(openedUrls).toEqual(['https://live.example.com/_intlayer/events']);
  });

  it('tells a blocked stream from a missing live server', async () => {
    mockEventStream('silent');
    mockStateRoute(() => Response.json({ flags: {}, dictionaries: {} }));
    expect(await waitForLiveStateInPage(null, 10)).toEqual({
      status: 'streamBlocked',
    });

    mockEventStream('error');
    mockStateRoute(() => new Response('<html></html>'));
    expect(await waitForLiveStateInPage(null, 10)).toEqual({
      status: 'notFound',
    });

    mockStateRoute(() => new Response('Not Found', { status: 404 }));
    expect(await waitForLiveStateInPage(null, 10)).toEqual({
      status: 'notFound',
    });
  });
});
