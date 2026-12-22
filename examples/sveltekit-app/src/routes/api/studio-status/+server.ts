import { studio } from '@intlayer/config/built';
import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

/** Time the health check of the backend may take. */
const HEALTH_CHECK_TIMEOUT = 1500;

/**
 * Whether the Studio backend of `intlayer.config.ts` answers. The server
 * checks it, so the browser never calls the backend for it: the database card
 * shows its offline notice instead of a failed request.
 */
export const GET: RequestHandler = async ({ fetch }) => {
  const backendURL = studio?.backendURL;
  const available =
    Boolean(backendURL) &&
    (await fetch(`${backendURL}/health`, {
      signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT),
    }).then(
      (response) => {
        // Only the status matters: an unread body keeps the connection open
        void response.body?.cancel();
        return response.ok;
      },
      () => false
    ));

  return json({ available }, { headers: { 'Cache-Control': 'no-store' } });
};
