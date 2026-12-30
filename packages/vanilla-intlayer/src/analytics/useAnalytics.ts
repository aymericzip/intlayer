import { isEnabled } from '@intlayer/analytics/isEnabled';
import { getIntlayerClient } from '../client/installIntlayer';
import { setExposureSink } from './exposureSink';

/** Stop function of the running analytics, shared by every caller. */
let stopRunningAnalytics: (() => void) | null = null;

/**
 * Initializes the Intlayer analytics client singleton when analytics is
 * enabled, records a page view on load and on each locale change of the
 * Intlayer client, and routes the content exposures of the interpreter.
 *
 * `installIntlayer` calls it: call it yourself only to restart analytics after
 * stopping it. The module is loaded with a dynamic `import()`, off the critical
 * path; apps without analytics (`INTLAYER_ANALYTICS_ENABLED === 'false'`) drop
 * the whole body at build time.
 *
 * @returns A function that stops the analytics client.
 */
export const useAnalytics = (): (() => void) => {
  if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
    return () => {};
  }

  // One client per page: later calls share the running one
  if (stopRunningAnalytics) return stopRunningAnalytics;

  let isStopped = false;
  // Whether `initAnalyticsClient` ran, so stopping never decrements the
  // shared reference count for an init that was cancelled
  let isInitialized = false;
  let unsubscribeLocale: (() => void) | null = null;

  import('@intlayer/analytics/browser')
    .then(({ initAnalyticsClient, buildContentExposure }) => {
      if (isStopped) return;

      const intlayerClient = getIntlayerClient();
      const analyticsClient = initAnalyticsClient({
        isCookieEnabled: intlayerClient.isCookieEnabled,
      });
      let viewedLocale = intlayerClient.locale;

      isInitialized = true;
      analyticsClient.setLocale(viewedLocale);
      analyticsClient.trackPageView({ reason: 'initial' });

      // `notify()` also calls the listeners (dynamic loads): real changes only
      unsubscribeLocale = intlayerClient.subscribe((locale) => {
        if (locale === viewedLocale) return;

        viewedLocale = locale;
        analyticsClient.setLocale(locale);
        analyticsClient.trackPageView({ reason: 'locale_change' });
      });

      // Serialization happens here, off the interpreter hot path
      setExposureSink((input) =>
        analyticsClient.trackContentExposure(buildContentExposure(input))
      );
    })
    .catch(() => {
      /* chunk failed to load: analytics stays a no-op */
    });

  const stop = (): void => {
    if (isStopped) return;

    isStopped = true;
    stopRunningAnalytics = null;
    unsubscribeLocale?.();
    setExposureSink(null);
    import('@intlayer/analytics/browser')
      .then(({ stopAnalyticsClient }) => {
        if (isInitialized) stopAnalyticsClient();
      })
      .catch(() => {});
  };

  stopRunningAnalytics = stop;

  return stop;
};
