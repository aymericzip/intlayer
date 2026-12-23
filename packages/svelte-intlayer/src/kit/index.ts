import { AsyncLocalStorage } from 'node:async_hooks';
import {
  createLiveTransferCollector,
  getLiveTransferElement,
  isLiveContentEnabled,
  type LiveTransferCollector,
} from '@intlayer/core/live';
import { setLiveTransferStorage } from '../client/liveTransferStorage';

const liveTransferStorage = new AsyncLocalStorage<LiveTransferCollector>();

setLiveTransferStorage(liveTransferStorage);

/** The part of the `Handle` input of SvelteKit this hook uses. */
type HandleInput<Event> = {
  event: Event;
  resolve: (
    event: Event,
    options?: {
      transformPageChunk?: (input: { html: string; done: boolean }) => string;
    }
  ) => Response | Promise<Response>;
};

/**
 * SvelteKit `handle` hook rendering Live Content (`intlayer live`) on the
 * server: pages carry the content their components read, so the browser
 * hydrates the same. Without it, the server renders the content of the build.
 *
 * @example
 * ```ts
 * // src/hooks.server.ts
 * import { sequence } from '@sveltejs/kit/hooks';
 * import { handleLiveContent } from 'svelte-intlayer/kit';
 *
 * export const handle = sequence(handleLiveContent, handleLocale);
 * ```
 */
export const handleLiveContent = <Event>({
  event,
  resolve,
}: HandleInput<Event>): Response | Promise<Response> => {
  if (process.env.INTLAYER_LIVE_SYNC === 'false' || !isLiveContentEnabled()) {
    return resolve(event);
  }

  const collector = createLiveTransferCollector();

  return liveTransferStorage.run(collector, () =>
    resolve(event, {
      transformPageChunk: ({ html }) =>
        html.replace(
          '</head>',
          () => `${getLiveTransferElement(collector.close())}</head>`
        ),
    })
  );
};
