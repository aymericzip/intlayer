import { isEnabled } from '@intlayer/analytics/isEnabled';
import type { ReactiveController, ReactiveControllerHost } from 'lit';
import { getIntlayerClient } from '../client/installIntlayer';
import { setExposureSink } from './exposureSink';

/**
 * Starts the analytics client: a page view now and on each locale change, and
 * the content exposures of the interpreter plugins. Returns the function
 * stopping it.
 */
const startAnalytics = (): (() => void) => {
  let isStopped = false;
  // Whether `initAnalyticsClient` ran: stopping a cancelled start would
  // decrement the shared reference count once too many
  let isInitialized = false;
  let unsubscribeLocale: (() => void) | undefined;

  import('@intlayer/analytics/browser')
    .then(({ initAnalyticsClient, buildContentExposure }) => {
      if (isStopped) return;

      const intlayerClient = getIntlayerClient();
      const client = initAnalyticsClient({
        isCookieEnabled: intlayerClient.isCookieEnabled,
      });
      isInitialized = true;

      let viewedLocale = intlayerClient.locale;
      client.setLocale(viewedLocale);
      client.trackPageView({ reason: 'initial' });

      // Serialization happens here, off the hot render path
      setExposureSink((input) =>
        client.trackContentExposure(buildContentExposure(input))
      );

      unsubscribeLocale = intlayerClient.subscribe((locale) => {
        if (locale === viewedLocale) return;

        viewedLocale = locale;
        client.setLocale(locale);
        client.trackPageView({ reason: 'locale_change' });
      });
    })
    .catch(() => {
      // The chunk failed to load: analytics stays a no-op
    });

  return () => {
    isStopped = true;
    unsubscribeLocale?.();
    setExposureSink(null);

    import('@intlayer/analytics/browser')
      .then(({ stopAnalyticsClient }) => {
        if (isInitialized) stopAnalyticsClient();
      })
      .catch(() => {});
  };
};

/** Runs the analytics client while its host is connected. */
class AnalyticsController implements ReactiveController {
  private stopAnalytics: (() => void) | undefined;

  constructor(host: ReactiveControllerHost) {
    host.addController(this);
  }

  hostConnected(): void {
    this.stopAnalytics ??= startAnalytics();
  }

  hostDisconnected(): void {
    this.stopAnalytics?.();
    this.stopAnalytics = undefined;
  }
}

/**
 * Initializes the Intlayer analytics client when analytics is enabled, like
 * the `AnalyticsProvider` of `react-intlayer`: a page view on load and on each
 * locale change, plus the content exposures. `@intlayer/analytics` loads as
 * its own chunk, and the whole body is dead-code-eliminated when analytics is
 * off (`INTLAYER_ANALYTICS_ENABLED`).
 *
 * **Without a host** — starts the client globally and returns the function
 * stopping it. Called by `installIntlayer`.
 *
 * **With a host** — the client runs while the host is connected.
 *
 * @param host - Optional LitElement (or any ReactiveControllerHost).
 *
 * @example
 * ```ts
 * // Global (called by installIntlayer)
 * const stopAnalytics = useAnalytics();
 *
 * // Element-scoped
 * class AppShell extends LitElement {
 *   constructor() {
 *     super();
 *     useAnalytics(this);
 *   }
 * }
 * ```
 */
export function useAnalytics(): () => void;
export function useAnalytics(host: ReactiveControllerHost): void;
export function useAnalytics(
  host?: ReactiveControllerHost
): void | (() => void) {
  if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
    return host ? undefined : () => {};
  }

  if (!host) return startAnalytics();

  new AnalyticsController(host);
}
