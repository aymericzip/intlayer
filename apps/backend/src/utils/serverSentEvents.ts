import type { FastifyReply } from 'fastify';

/**
 * Switches a Fastify reply into a raw Server-Sent Events stream.
 *
 * Writing to `reply.raw` bypasses Fastify's reply lifecycle, so headers staged
 * on the reply by plugins (e.g. the CORS headers added by `@fastify/cors` in
 * its `onRequest` hook) would never reach the wire. Without the
 * `Access-Control-Allow-Origin` header the browser rejects the cross-origin
 * `EventSource` connection (dashboard and API live on different origins), and
 * no event is ever delivered. This helper forwards those staged headers onto
 * the raw response, sets the SSE headers, hijacks the reply so Fastify does
 * not attempt to send its own response once the handler resolves, and flushes
 * the headers with an initial keep-alive comment.
 *
 * @param reply - The Fastify reply to convert into an SSE stream.
 */
export const beginServerSentEventStream = (reply: FastifyReply): void => {
  // Take over the response: the handler resolves without reply.send()
  reply.hijack();

  // Forward headers staged on the Fastify reply (CORS, etc.)
  for (const [headerName, headerValue] of Object.entries(reply.getHeaders())) {
    if (headerValue !== undefined) {
      reply.raw.setHeader(headerName, headerValue);
    }
  }

  reply.raw.setHeader('Content-Type', 'text/event-stream;charset=utf-8');
  reply.raw.setHeader('Cache-Control', 'no-cache, no-transform');
  reply.raw.setHeader('Connection', 'keep-alive');
  reply.raw.setHeader('X-Accel-Buffering', 'no'); // For Nginx buffering

  // Send initial comment to open the connection and flush headers
  reply.raw.write(':\n\n');
  reply.raw.flushHeaders?.();
};

/**
 * Signal aborted once the client leaves before the end of the response.
 *
 * Listens to the response: depending on the runtime, the request closes as
 * soon as it is read. Call it before any `await`, so no disconnection is
 * missed.
 *
 * @param reply - The Fastify reply streaming the response.
 */
export const createDisconnectSignal = (reply: FastifyReply): AbortSignal => {
  const controller = new AbortController();

  reply.raw.once('close', () => {
    if (!reply.raw.writableEnded) controller.abort();
  });

  return controller.signal;
};

/** Shorter than the idle timeout of the proxies in front of the API. */
const HEARTBEAT_INTERVAL_MS = 15_000;

/**
 * Sends a comment at regular intervals until the response closes, so proxies
 * do not cut a stream that stays silent during a long step.
 *
 * @param reply - The Fastify reply streaming the response.
 */
export const startHeartbeat = (reply: FastifyReply): void => {
  const interval = setInterval(() => {
    if (!reply.raw.writableEnded) reply.raw.write(': keep-alive\n\n');
  }, HEARTBEAT_INTERVAL_MS);

  reply.raw.once('close', () => clearInterval(interval));
};
