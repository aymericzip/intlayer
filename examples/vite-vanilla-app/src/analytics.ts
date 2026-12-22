import { isEnabled as isAnalyticsEnabled } from '@intlayer/analytics/isEnabled';
import { getIntlayerClient } from 'vanilla-intlayer';
import { type TrackOptions, useTracker } from 'vanilla-intlayer/analytics';

/**
 * Visit log of the showcase. `installIntlayer` starts Intlayer Analytics,
 * which records a page view on load and on each locale change; goals are sent
 * with `useTracker().track()`. This module mirrors both in the analytics card.
 *
 * `@intlayer/analytics` is loaded with `import()`, only when analytics is
 * enabled (`auth.clientId` set, top window, not a bot): other visits never
 * download it.
 */

export { isAnalyticsEnabled };

/** Event the showcase mirrors in its visit log. */
export type AnalyticsEvent =
  | { type: 'page_view'; locale: string }
  | { type: 'goal'; goal: string; value?: number };

const eventListeners = new Set<(event: AnalyticsEvent) => void>();

/** Calls `listener` with every page view and goal of the visit. */
export const onAnalyticsEvent = (
  listener: (event: AnalyticsEvent) => void
): void => {
  eventListeners.add(listener);
};

const emit = (event: AnalyticsEvent): void => {
  for (const listener of eventListeners) listener(event);
};

let isStarted = false;

/**
 * Starts mirroring the page views of the visit. Call once, in the browser.
 *
 * @returns The session id of the visit, once the analytics client has loaded.
 */
export const startAnalytics = async (): Promise<string | undefined> => {
  if (isStarted) return undefined;
  isStarted = true;

  const intlayerClient = getIntlayerClient();
  let viewedLocale = intlayerClient.locale;

  emit({ type: 'page_view', locale: viewedLocale });
  // `notify()` also calls listeners (dynamic loads): record real changes only
  intlayerClient.subscribe((locale) => {
    if (locale === viewedLocale) return;

    viewedLocale = locale;
    emit({ type: 'page_view', locale });
  });

  if (!isAnalyticsEnabled) return undefined;

  const { getSessionId } = await import('@intlayer/analytics');

  return getSessionId();
};

/** Records a goal, such as a sign-up or a purchase. */
export const track = (goal: string, options?: TrackOptions): void => {
  emit({ type: 'goal', goal, value: options?.value });
  useTracker().track(goal, options);
};
