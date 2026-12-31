import type { AnalyticsClient } from '@intlayer/analytics/standalone';
import { clientEntry, type EntryComponent, type Handle } from 'remix/component';
import type { IntlayerAnalyticsProps } from './types';

/** Analytics modules, loaded once the page is interactive. */
const loadAnalytics = () => import('@intlayer/analytics/standalone');

/**
 * Runs the Intlayer analytics client in the browser: a page view on load and
 * on each locale switch, the goals of `useTracker`, the experiments of the
 * visitor. Renders nothing. Place it once in the document, with the props of
 * `getAnalyticsProps()`:
 *
 * ```tsx
 * <IntlayerAnalytics {...getAnalyticsProps()} />
 * ```
 *
 * The settings come from the server, so the browser never reads
 * `intlayer.config.ts`. Off inside the visual editor frame, for bots, and
 * when the props carry no `settings` (analytics disabled, no `auth.clientId`).
 */
export const IntlayerAnalytics: EntryComponent<IntlayerAnalyticsProps> =
  clientEntry(
    import.meta.url,
    function IntlayerAnalytics(handle: Handle<IntlayerAnalyticsProps>) {
      let analyticsClient: AnalyticsClient | null = null;
      let viewedLocale: string | undefined;

      const recordLocaleChange = (): void => {
        const { locale } = handle.props;

        if (!analyticsClient || locale === viewedLocale) return;

        viewedLocale = locale;
        analyticsClient.setLocale(locale);
        analyticsClient.trackPageView({ reason: 'locale_change' });
      };

      // Browser only: queued tasks never run on the server
      handle.queueTask(() => {
        const { settings } = handle.props;

        // Editor sessions are not traffic
        if (!settings || window.self !== window.top) return;

        loadAnalytics()
          .then(
            ({
              createAnalyticsClient,
              createCrossDomainSession,
              getDeviceSignature,
              decrementAnalyticsClientRefCount,
              getGlobalAnalyticsClient,
              incrementAnalyticsClientRefCount,
              setGlobalAnalyticsClient,
            }) => {
              if (handle.signal.aborted) return;

              incrementAnalyticsClientRefCount();

              let client = getGlobalAnalyticsClient();

              if (!client) {
                const { deviceSignature, crossDomain, ...clientSettings } =
                  settings;

                client = createAnalyticsClient({
                  ...clientSettings,
                  getDeviceSignature: deviceSignature
                    ? getDeviceSignature
                    : undefined,
                  crossDomainSession: crossDomain
                    ? createCrossDomainSession()
                    : undefined,
                  maxBufferSize: 500,
                  isCookieEnabled: handle.props.isCookieEnabled ?? true,
                  // Read on each event: a client navigation brings new props
                  getExperiments: () => handle.props.experiments ?? [],
                  getVisitorId: () => handle.props.visitorId,
                });
                setGlobalAnalyticsClient(client);
                client.start();
              }

              analyticsClient = client;
              viewedLocale = handle.props.locale;
              client.setLocale(viewedLocale);
              client.trackPageView({ reason: 'initial' });

              handle.signal.addEventListener('abort', () => {
                analyticsClient = null;

                if (decrementAnalyticsClientRefCount() > 0) return;

                getGlobalAnalyticsClient()?.stop();
                setGlobalAnalyticsClient(null);
              });
            }
          )
          .catch(() => {
            // Module failed to load: analytics stays a no-op
          });
      });

      return () => {
        // The visitor gave or withdrew their consent
        analyticsClient?.setCookieEnabled(handle.props.isCookieEnabled ?? true);

        if (analyticsClient && handle.props.locale !== viewedLocale) {
          handle.queueTask(recordLocaleChange);
        }

        return null;
      };
    }
  );
