import {
  createSsrStreamResponse,
  defaultStreamHandler,
  defineHandlerCallback,
  getSsrStatus,
  RouterServer,
  transformReadableStreamWithRouter,
} from '@tanstack/react-router/ssr/server';
import {
  createServerEntry,
  createStartHandler,
} from '@tanstack/react-start/server';
import { renderToReadableStream } from 'react-dom/server';
import { PRERENDER_HEADER } from './utils/prerenderHeader';

/**
 * Streams the page to a visitor. A pre-rendered page is a file, also read
 * without JavaScript: it waits for every `Suspense` boundary and keeps each of
 * them in place, instead of sending it hidden with a script that moves it.
 */
const handleRender = defineHandlerCallback(async (context) => {
  const { request, router, responseHeaders } = context;

  if (!request.headers.has(PRERENDER_HEADER)) {
    return defaultStreamHandler(context);
  }

  const stream = await renderToReadableStream(
    <RouterServer router={router} />,
    { progressiveChunkSize: Number.POSITIVE_INFINITY, signal: request.signal }
  );
  await stream.allReady;

  return createSsrStreamResponse(
    router,
    new Response(transformReadableStreamWithRouter(router, stream), {
      status: getSsrStatus(router),
      headers: responseHeaders,
    })
  );
});

export default createServerEntry({ fetch: createStartHandler(handleRender) });
