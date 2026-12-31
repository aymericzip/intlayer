import { analytics, auth, log } from '@intlayer/config/built';
import {
  getExperimentParticipations,
  getFlagContext,
} from '@intlayer/core/flags';
import type { LogConfig } from '@intlayer/types/config';
import { getRequestLocale } from '../requestStorage';
import { useLocale } from '../useLocale';
import type { AnalyticsSettings, IntlayerAnalyticsProps } from './types';

/** Default flush cadence of the client: one request every 20 seconds. */
const DEFAULT_FLUSH_INTERVAL = 20_000;

/** Default sampling: every session. */
const DEFAULT_SAMPLE_RATE = 1;

/** Sections of the built configuration that the analytics settings read. */
export type AnalyticsConfiguration = {
  analytics?: {
    enabled?: boolean;
    flushInterval?: number;
    sampleRate?: number;
    deviceSignature?: boolean;
    crossDomain?: boolean;
  };
  auth?: { clientId?: string; backendURL?: string };
  log?: LogConfig;
};

/**
 * Settings of the analytics client, when analytics is on: `analytics.enabled`
 * (on by default once `@intlayer/analytics` is installed) and an
 * `auth.clientId`.
 *
 * @param configuration - Built configuration (default `@intlayer/config/built`).
 */
export const getAnalyticsSettings = (
  configuration: AnalyticsConfiguration = { analytics, auth, log }
): AnalyticsSettings | undefined => {
  const clientId = configuration.auth?.clientId;

  if (
    process.env.INTLAYER_ANALYTICS_ENABLED === 'false' ||
    configuration.analytics?.enabled !== true ||
    !clientId
  ) {
    return undefined;
  }

  return {
    backendURL: configuration.auth?.backendURL ?? '',
    clientId,
    flushInterval:
      configuration.analytics.flushInterval ?? DEFAULT_FLUSH_INTERVAL,
    sampleRate: configuration.analytics.sampleRate ?? DEFAULT_SAMPLE_RATE,
    ...(configuration.analytics.deviceSignature && { deviceSignature: true }),
    ...(configuration.analytics.crossDomain && { crossDomain: true }),
    ...(configuration.log && {
      log: {
        mode: configuration.log.mode,
        prefix: configuration.log.prefix,
      },
    }),
  };
};

/**
 * Props of the `IntlayerAnalytics` client entry of `remix-intlayer/analytics`
 * for the request being handled: the client settings of
 * `intlayer.config.ts`, the locale, and the visitor and experiments of the
 * request. Plain data, so the browser never reads the configuration.
 *
 * @example
 * ```tsx
 * import { getAnalyticsProps } from 'remix-intlayer';
 * import { IntlayerAnalytics } from 'remix-intlayer/analytics';
 *
 * <body>
 *   {children}
 *   <IntlayerAnalytics {...getAnalyticsProps()} />
 * </body>;
 * ```
 */
export const getAnalyticsProps = (): IntlayerAnalyticsProps => {
  const settings = getAnalyticsSettings();
  const locale = getRequestLocale() ?? useLocale().locale;

  if (!settings) return { locale };

  if (process.env.INTLAYER_FLAG_RULES === 'false') return { settings, locale };

  const experiments = getExperimentParticipations();

  return {
    settings,
    locale,
    // Only sent with experiment activity: no cookie for the other visitors
    visitorId: experiments.length > 0 ? getFlagContext().visitorId : undefined,
    experiments,
  };
};
