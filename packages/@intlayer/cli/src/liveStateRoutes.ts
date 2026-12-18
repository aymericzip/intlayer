import type { IncomingMessage, ServerResponse } from 'node:http';
import { LIVE_EVENTS_PATH, LIVE_STATE_PATH } from '@intlayer/core/live';
import { LIVE_CORS_HEADERS } from './liveDictionaries';
import type { LiveServerState } from './liveServerState';

/** Interval of the comment lines keeping idle event streams open. */
const KEEP_ALIVE_INTERVAL_MS = 25_000;

export type LiveStateRoutes = {
  /**
   * Answers `GET /state` and `GET /events`.
   *
   * @returns Whether the request was answered.
   */
  handleRequest: (
    request: IncomingMessage,
    response: ServerResponse
  ) => boolean;
  /** Closes the event streams. */
  stop: () => void;
};

const getEventMessage = (liveServerState: LiveServerState): string =>
  `id: ${liveServerState.getTag()}\ndata: ${JSON.stringify(liveServerState.getState())}\n\n`;

/**
 * `/state` (ETag, 304 when unchanged) for servers and React Native, and
 * `/events` (the state on connection, then on each change) for browsers.
 *
 * @param liveServerState - The state of `intlayer live`.
 */
export const createLiveStateRoutes = (
  liveServerState: LiveServerState
): LiveStateRoutes => {
  const eventStreams = new Set<ServerResponse>();

  const stopListening = liveServerState.subscribe(() => {
    const message = getEventMessage(liveServerState);

    for (const eventStream of eventStreams) eventStream.write(message);
  });

  const keepAliveTimer = setInterval(() => {
    for (const eventStream of eventStreams) eventStream.write(': ping\n\n');
  }, KEEP_ALIVE_INTERVAL_MS);
  keepAliveTimer.unref();

  return {
    handleRequest: (request, response) => {
      const path = request.url?.split('?')[0];

      if (path === LIVE_EVENTS_PATH) {
        response.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-store',
          Connection: 'keep-alive',
          // nginx: stream each event instead of buffering the response
          'X-Accel-Buffering': 'no',
          ...LIVE_CORS_HEADERS,
        });
        response.write(getEventMessage(liveServerState));
        eventStreams.add(response);
        request.on('close', () => eventStreams.delete(response));
        return true;
      }

      if (path === LIVE_STATE_PATH) {
        const eTag = `"${liveServerState.getTag()}"`;
        const headers = {
          'Cache-Control': 'no-cache',
          ETag: eTag,
          ...LIVE_CORS_HEADERS,
        };

        if (request.headers['if-none-match'] === eTag) {
          response.writeHead(304, headers);
          response.end();
          return true;
        }

        response.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          ...headers,
        });
        response.end(JSON.stringify(liveServerState.getState()));
        return true;
      }

      return false;
    },

    stop: () => {
      stopListening();
      clearInterval(keepAliveTimer);

      for (const eventStream of eventStreams) eventStream.end();
      eventStreams.clear();
    },
  };
};
