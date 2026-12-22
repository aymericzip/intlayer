import { createServerFn } from '@tanstack/solid-start';
import intlayerConfig from '../../../intlayer.config';

/**
 * Whether the Studio backend of `intlayer.config.ts` answers. Runs on the
 * server: when the backend is down, the browser makes no failing request.
 */
export const getStudioStatus = createServerFn().handler(async () => {
  const backendURL = intlayerConfig.studio?.backendURL;

  if (!backendURL) return { available: false };

  const available = await fetch(`${backendURL}/health`, {
    signal: AbortSignal.timeout(1500),
  }).then(
    (response) => {
      // Only the status matters: an unread body keeps the connection open
      void response.body?.cancel();
      return response.ok;
    },
    () => false
  );

  return { available };
});
