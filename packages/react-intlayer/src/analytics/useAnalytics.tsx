'use client';

import type { AnalyticsClient } from '@intlayer/analytics';
import { isEnabled } from '@intlayer/analytics/isEnabled';
import { useContext, useEffect, useRef } from 'react';
import { IntlayerClientContext } from '../client/IntlayerProvider';
import { setExposureSink } from './exposureSink';

/**
 * Initializes the Intlayer analytics client singleton when analytics is enabled
 * and keeps it aware of the current locale.
 *
 * Mirrors {@link useEditor}: the module is loaded via a dynamic `import()` so it
 * ships as its own async chunk, off the critical rendering path. Apps that opt
 * out (`analytics.enabled !== true`), or that never install
 * `@intlayer/analytics`, pay nothing — the whole body is guarded by
 * `INTLAYER_ANALYTICS_ENABLED` and dead-code-eliminated at build time.
 */
export const useAnalytics = () => {
  const { locale, isCookieEnabled = true } =
    useContext(IntlayerClientContext) ?? {};
  const clientRef = useRef<AnalyticsClient | null>(null);
  // Read through a ref: the locale can change while the module loads
  const localeRef = useRef(locale);
  localeRef.current = locale;
  const isCookieEnabledRef = useRef(isCookieEnabled);
  isCookieEnabledRef.current = isCookieEnabled;

  useEffect(() => {
    if (process.env.INTLAYER_ANALYTICS_ENABLED === 'false' || !isEnabled) {
      return;
    }

    let cancelled = false;
    // Tracks whether initAnalyticsClient actually ran, so cleanup never calls
    // stopAnalyticsClient for an init that was cancelled — that would decrement
    // the shared reference count once too many and could stop a client another
    // provider still uses.
    let initialized = false;

    import('@intlayer/analytics/browser')
      .then(({ initAnalyticsClient, buildContentExposure }) => {
        if (cancelled) return;

        const client = initAnalyticsClient({
          isCookieEnabled: isCookieEnabledRef.current,
        });
        initialized = true;
        clientRef.current = client;

        if (localeRef.current) client.setLocale(localeRef.current);
        client.trackPageView({ reason: 'initial' });

        // Route node-level exposures (from the interpreter plugins) into the
        // client. Serialization happens here, off the hot render path.
        setExposureSink((input) =>
          client.trackContentExposure(buildContentExposure(input))
        );
      })
      .catch(() => {
        /* chunk failed to load — analytics stays a no-op */
      });

    return () => {
      cancelled = true;
      clientRef.current = null;
      setExposureSink(null);
      import('@intlayer/analytics/browser')
        .then(({ stopAnalyticsClient }) => {
          if (initialized) stopAnalyticsClient();
        })
        .catch(() => {});
    };
    // Run once on mount; locale updates are handled by the effect below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!locale || !clientRef.current) return;

    clientRef.current.setLocale(locale);
    clientRef.current.trackPageView({ reason: 'locale_change' });
  }, [locale]);

  // The visitor gave or withdrew their consent
  useEffect(() => {
    clientRef.current?.setCookieEnabled(isCookieEnabled);
  }, [isCookieEnabled]);
};
