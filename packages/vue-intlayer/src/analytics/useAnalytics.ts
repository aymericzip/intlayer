import { isEnabled } from '@intlayer/analytics/isEnabled';
import type { Locale } from '@intlayer/types/allLocales';
import { type App, inject, onMounted, onUnmounted, type Ref, watch } from 'vue';
import {
  INTLAYER_SYMBOL,
  type IntlayerProvider,
} from '../client/installIntlayer';
import { runWhenAppMounted } from '../client/runWhenAppMounted';
import { setExposureSink } from './exposureSink';

/**
 * Starts the analytics client and syncs the given locale ref into it.
 * Returns a cleanup function that stops the locale watcher and the client.
 */
const startAnalytics = (
  locale: Ref<Locale> | undefined,
  isCookieEnabled = true
): (() => void) => {
  let stopLocaleWatch: (() => void) | null = null;
  let stopped = false;
  // Tracks whether initAnalyticsClient actually ran, so cleanup never calls
  // stopAnalyticsClient for an init that was cancelled — that would decrement
  // the shared reference count once too many.
  let initialized = false;

  import('@intlayer/analytics/browser')
    .then(({ initAnalyticsClient, buildContentExposure }) => {
      if (stopped) return;

      const client = initAnalyticsClient({ isCookieEnabled });
      initialized = true;

      if (locale?.value) client.setLocale(locale.value);
      client.trackPageView({ reason: 'initial' });

      // Route node-level exposures (from the interpreter plugins) into the
      // client. Serialization happens here, off the hot render path.
      setExposureSink((input) =>
        client.trackContentExposure(buildContentExposure(input))
      );

      if (locale) {
        stopLocaleWatch = watch(locale, (nextLocale) => {
          if (!nextLocale) return;
          client.setLocale(nextLocale);
          client.trackPageView({ reason: 'locale_change' });
        });
      }
    })
    .catch(() => {
      /* chunk failed to load — analytics stays a no-op */
    });

  return () => {
    stopped = true;
    stopLocaleWatch?.();
    setExposureSink(null);
    import('@intlayer/analytics/browser')
      .then(({ stopAnalyticsClient }) => {
        if (initialized) stopAnalyticsClient();
      })
      .catch(() => {});
  };
};

/**
 * Initializes the Intlayer analytics client singleton when analytics is
 * enabled (mirrors {@link useEditor}). Records an initial page view, keeps the
 * client aware of the current locale, and wires node-level content exposures.
 *
 * @param app - When provided, follows the root component lifecycle (use from
 *   `installIntlayer`). When omitted, uses Vue composable
 *   lifecycle hooks (use from a component's `setup`).
 */
export const useAnalytics = (app?: App): void => {
  if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) return;

  if (app) {
    runWhenAppMounted(app, (client) =>
      startAnalytics(client?.locale, client?.isCookieEnabled)
    );

    return;
  }

  const intlayer = inject<IntlayerProvider>(INTLAYER_SYMBOL);
  let stopAnalytics: (() => void) | null = null;

  onMounted(() => {
    stopAnalytics = startAnalytics(intlayer?.locale, intlayer?.isCookieEnabled);
  });

  onUnmounted(() => {
    stopAnalytics?.();
  });
};
