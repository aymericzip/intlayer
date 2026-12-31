import type { ExperimentParticipation } from '@intlayer/core/flags';
import type { LogConfig } from '@intlayer/types/config';

/** Settings of the analytics client, read on the server from the config. */
export type AnalyticsSettings = {
  /** Base URL of the Intlayer backend (`auth.backendURL`). */
  backendURL: string;
  /** Public project key (`auth.clientId`). */
  clientId: string;
  /** Milliseconds between automatic flushes (`analytics.flushInterval`). */
  flushInterval: number;
  /** Fraction of the sessions kept, 0 to 1 (`analytics.sampleRate`). */
  sampleRate: number;
  /** Reads the traits of the device (`analytics.deviceSignature`). */
  deviceSignature?: boolean;
  /** Shares the visit between the subdomains (`analytics.crossDomain`). */
  crossDomain?: boolean;
  /** Log settings (`log`), without its functions: they are not serializable. */
  log?: Pick<LogConfig, 'mode' | 'prefix'>;
};

/**
 * Props of {@link IntlayerAnalytics}, returned by `getAnalyticsProps` of
 * `remix-intlayer`: plain data, serialized into the page.
 */
export type IntlayerAnalyticsProps = {
  /** Client settings. Absent when analytics is off: the client never loads. */
  settings?: AnalyticsSettings;
  /** Locale of the page. A new one, after a locale switch, is a page view. */
  locale: string;
  /** Whether the visitor accepted cookies. Defaults to `true`. */
  isCookieEnabled?: boolean;
  /** Flag visitor id (`INTLAYER_VISITOR`), sent with experiment activity. */
  visitorId?: string;
  /** Experiments the visitor of the request takes part in. */
  experiments?: ExperimentParticipation[];
};
