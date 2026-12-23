import {
  createLiveTransferCollector,
  getLiveTransferElement,
  isLiveContentEnabled,
  isServerEnvironment,
  type LiveTransferCollector,
} from '@intlayer/core/live';
import { addServerHeadMarkup } from '../solidCompat';

/**
 * Collector of the live content (`intlayer live`) of the current server
 * render, sent in the `<head>` so the browser hydrates the same content.
 *
 * @returns `undefined` in the browser, without live sync and on Solid 2, whose
 * server render has no head queue: the build is rendered.
 */
export const createServerLiveTransfer = ():
  | LiveTransferCollector
  | undefined => {
  if (
    process.env.INTLAYER_LIVE_SYNC === 'false' ||
    !isServerEnvironment() ||
    !isLiveContentEnabled()
  ) {
    return undefined;
  }

  const collector = createLiveTransferCollector();

  return addServerHeadMarkup(() => getLiveTransferElement(collector.close()))
    ? collector
    : undefined;
};
