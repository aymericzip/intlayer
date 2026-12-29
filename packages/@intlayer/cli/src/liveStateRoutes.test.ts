import { afterEach, describe, expect, it, vi } from 'bun:test';
import { EventEmitter } from 'node:events';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { LiveServerState } from './liveServerState';
import { createLiveStateRoutes, type LiveStateRoutes } from './liveStateRoutes';

const createServerState = () => {
  const listeners = new Set<() => void>();
  let tag = 'tag-1';
  let state = { flags: { beta: false }, dictionaries: { home: 'build' } };

  return {
    liveServerState: {
      getState: () => state,
      getTag: () => tag,
      subscribe: (listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    } as unknown as LiveServerState,
    change: () => {
      tag = 'tag-2';
      state = { flags: { beta: true }, dictionaries: { home: 'build' } };
      for (const listener of listeners) listener();
    },
  };
};

const createExchange = (url: string, headers: Record<string, string> = {}) => {
  const request = Object.assign(new EventEmitter(), { url, headers });
  const response = { writeHead: vi.fn(), write: vi.fn(), end: vi.fn() };

  return {
    request: request as unknown as IncomingMessage,
    response: response as unknown as ServerResponse & typeof response,
    close: () => request.emit('close'),
  };
};

let routes: LiveStateRoutes | undefined;

afterEach(() => routes?.stop());

describe('createLiveStateRoutes', () => {
  it('answers /state with an ETag, then 304 while unchanged', () => {
    const { liveServerState, change } = createServerState();
    routes = createLiveStateRoutes(liveServerState);

    const first = createExchange('/state');
    routes.handleRequest(first.request, first.response);

    expect(first.response.writeHead).toHaveBeenCalledWith(
      200,
      expect.objectContaining({
        ETag: '"tag-1"',
        'Access-Control-Expose-Headers': 'ETag, X-Intlayer-Database',
      })
    );
    expect(JSON.parse(first.response.end.mock.calls[0]?.[0])).toEqual({
      flags: { beta: false },
      dictionaries: { home: 'build' },
    });

    const unchanged = createExchange('/state', { 'if-none-match': '"tag-1"' });
    routes.handleRequest(unchanged.request, unchanged.response);
    expect(unchanged.response.writeHead.mock.calls[0]?.[0]).toBe(304);

    change();
    const changed = createExchange('/state', { 'if-none-match': '"tag-1"' });
    routes.handleRequest(changed.request, changed.response);
    expect(changed.response.writeHead.mock.calls[0]?.[0]).toBe(200);
  });

  it('streams the state on connection and on each change', () => {
    const { liveServerState, change } = createServerState();
    routes = createLiveStateRoutes(liveServerState);
    const { request, response, close } = createExchange('/events');

    expect(routes.handleRequest(request, response)).toBe(true);
    expect(response.writeHead).toHaveBeenCalledWith(
      200,
      expect.objectContaining({
        'Content-Type': 'text/event-stream',
        'X-Accel-Buffering': 'no',
      })
    );
    expect(response.write).toHaveBeenLastCalledWith(
      'id: tag-1\ndata: {"flags":{"beta":false},"dictionaries":{"home":"build"}}\n\n'
    );

    change();
    expect(response.write).toHaveBeenLastCalledWith(
      'id: tag-2\ndata: {"flags":{"beta":true},"dictionaries":{"home":"build"}}\n\n'
    );

    close();
    change();
    expect(response.write).toHaveBeenCalledTimes(2);
  });

  it('leaves the other routes alone', () => {
    const { liveServerState } = createServerState();
    routes = createLiveStateRoutes(liveServerState);
    const { request, response } = createExchange('/dictionaries');

    expect(routes.handleRequest(request, response)).toBe(false);
  });
});
