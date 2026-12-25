import { afterEach, beforeEach, describe, expect, it, vi } from 'bun:test';
import { sendEvents } from './transport';

const ENDPOINT = 'https://back.example.org/api/public/events';
const body = { sessionId: 'session', sdkVersion: 'test', events: [] };
const fetchMock = vi.fn(async () => new Response());
const sendBeacon = vi.fn(() => true);

/** Stubs `Request`, with or without the support of `keepalive`. */
const stubRequest = (prototype: { keepalive?: boolean }) => {
  const RequestStub = function RequestStub() {};
  RequestStub.prototype = prototype;
  vi.stubGlobal('Request', RequestStub);
};

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock);
  vi.stubGlobal('navigator', { sendBeacon });
  stubRequest({ keepalive: false });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('sendEvents', () => {
  it('sends the token as a bearer', () => {
    sendEvents(ENDPOINT, body, { token: 'token' });

    expect(fetchMock).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({
        keepalive: true,
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer token',
        },
      })
    );
  });

  it('needs no preflight nor beacon while the page is hiding', () => {
    sendEvents(ENDPOINT, body, { token: 'token', isPageHiding: true });

    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      ENDPOINT,
      expect.objectContaining({
        keepalive: true,
        headers: { 'Content-Type': 'text/plain' },
      })
    );
  });

  it('falls back to a beacon without the support of keepalive', () => {
    stubRequest({});
    sendEvents(ENDPOINT, body, { isPageHiding: true });

    expect(sendBeacon).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
