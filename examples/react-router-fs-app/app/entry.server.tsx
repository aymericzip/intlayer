import { PassThrough } from 'node:stream';
import { createReadableStreamFromReadable } from '@react-router/node';
import { isbot } from 'isbot';
import {
  type RenderToPipeableStreamOptions,
  renderToPipeableStream,
} from 'react-dom/server';
import { type EntryContext, ServerRouter } from 'react-router';

/** Time given to the `Suspense` boundaries of a page, in milliseconds. */
export const streamTimeout = 5_000;

/**
 * Whether the page must be complete before it is sent: for a crawler, and for
 * the pre-render, which hands over the loader data of the page in a header.
 */
const needsCompletePage = ({ headers }: Request): boolean =>
  headers.has('X-React-Router-Prerender-Data') ||
  isbot(headers.get('User-Agent') ?? '');

/**
 * The default server entry of React Router, except that a pre-rendered page
 * waits for its whole content, as for crawlers, and keeps it in place.
 */
const handleRequest = (
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  routerContext: EntryContext
): Promise<Response> | Response => {
  if (request.method.toUpperCase() === 'HEAD') {
    return new Response(null, {
      status: responseStatusCode,
      headers: responseHeaders,
    });
  }

  return new Promise<Response>((resolve, reject) => {
    let isShellRendered = false;
    let status = responseStatusCode;

    const isComplete = needsCompletePage(request);
    const readyOption: keyof RenderToPipeableStreamOptions = isComplete
      ? 'onAllReady'
      : 'onShellReady';

    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={routerContext} url={request.url} />,
      {
        // React moves large boundaries out of the flow to stream them
        ...(isComplete && { progressiveChunkSize: Number.POSITIVE_INFINITY }),
        [readyOption]: () => {
          isShellRendered = true;

          const body = new PassThrough({
            final: (callback) => {
              clearTimeout(abortTimeout);
              callback();
            },
          });

          responseHeaders.set('Content-Type', 'text/html');
          pipe(body);
          resolve(
            new Response(createReadableStreamFromReadable(body), {
              headers: responseHeaders,
              status,
            })
          );
        },
        onShellError: reject,
        onError: (error: unknown) => {
          status = 500;
          // An error of the shell rejects the promise and is logged there
          if (isShellRendered) console.error(error);
        },
      }
    );

    // Leaves the rejected boundaries one second to be sent
    const abortTimeout = setTimeout(abort, streamTimeout + 1_000);
  });
};

export default handleRequest;
