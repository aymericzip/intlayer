import type { Connect, Plugin } from 'vite';
import config from '../intlayer.config.ts';

/** Allow the showcase to run on Vite alone, without the live proxy or Studio. */
const configureServices = ({
  middlewares,
}: {
  middlewares: Connect.Server;
}) => {
  // The live proxy handles its own stream before requests reach Vite.
  middlewares.use('/_intlayer/events', (_request, response) => {
    response.writeHead(204).end();
  });

  // Check connectivity from the dev server before asking for a public token.
  middlewares.use('/__showcase/studio', async (_request, response) => {
    const backendURL = config.studio?.backendURL;
    const available =
      Boolean(backendURL) &&
      (await fetch(`${backendURL}/health`, {
        signal: AbortSignal.timeout(1500),
      }).then(
        (result) => {
          // Only the status matters: an unread body keeps the connection open
          void result.body?.cancel();
          return result.ok;
        },
        () => false
      ));
    response
      .writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      })
      .end(JSON.stringify({ available }));
  });
};

export const localServices: Plugin = {
  name: 'showcase-local-services',
  configureServer: configureServices,
  configurePreviewServer: configureServices,
};
