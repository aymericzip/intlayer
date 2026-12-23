import { query } from '@solidjs/router';

/** Time the health check of the backend may take. */
const HEALTH_CHECK_TIMEOUT = 1500;

/**
 * Whether the Studio backend of `intlayer.config.ts` answers. A server
 * function: the check runs on the SolidStart server, so the browser never
 * calls the backend for it. `query` shares one call between the reads of the
 * page.
 */
export const getStudioStatus = query(async () => {
  'use server';

  const { default: config } = await import('../../../intlayer.config');
  const backendURL = config.studio?.backendURL;

  if (!backendURL) return { isAvailable: false };

  const isAvailable = await fetch(`${backendURL}/health`, {
    signal: AbortSignal.timeout(HEALTH_CHECK_TIMEOUT),
  }).then(
    (response) => {
      // Only the status matters: an unread body keeps the connection open
      void response.body?.cancel();
      return response.ok;
    },
    () => false
  );

  return { isAvailable };
}, 'studio-status');
