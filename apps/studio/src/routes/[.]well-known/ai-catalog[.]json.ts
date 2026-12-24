import { Studio_Origin } from '@intlayer/design-system/routes';
import {
  createAiCatalogResponse,
  INTLAYER_AI_CATALOG_ENTRIES,
} from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import { IS_SELF_HOSTED } from '#utils/selfHosted';

/**
 * Agentic Resource Discovery manifest; 404 on self-hosted instances, since it
 * advertises the services of Intlayer Cloud.
 */
export const Route = createFileRoute('/.well-known/ai-catalog.json')({
  server: {
    handlers: {
      GET: () =>
        IS_SELF_HOSTED
          ? new Response('Not Found', { status: 404 })
          : createAiCatalogResponse({
              displayName: 'Intlayer Studio',
              origin: Studio_Origin.replace(/\/$/, ''),
              entries: INTLAYER_AI_CATALOG_ENTRIES,
            }),
    },
  },
});
