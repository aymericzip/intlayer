/**
 * Wire contract shared between the analytics client, `@intlayer/api`, and the
 * backend ingestion endpoint. Keys are intentionally short to keep the batched
 * payload small on the network.
 */

import type { ExperimentParticipation } from '@intlayer/core/flags';
import type { LogConfig } from '@intlayer/types/config';
import type { CrossDomainSession } from './crossDomainSession';

/**
 * The kind of signal an event carries.
 */
export type AnalyticsEventType =
  | 'page_view'
  | 'content_exposure'
  | 'conversion';

/**
 * Fields present on every event regardless of its type.
 */
export type BaseAnalyticsEvent = {
  /** Client timestamp in milliseconds since epoch. */
  t: number;
  /** Current locale being displayed when the event was captured. */
  locale: string;
  /** Pathname of the page (search params excluded by default for privacy). */
  url: string;
};

/**
 * A page/locale level event, emitted at the provider level on first mount,
 * on client-side navigation, and on locale change.
 */
export type PageViewEvent = BaseAnalyticsEvent & {
  type: 'page_view';
  /** Referrer host only (never the full URL) — omitted when unavailable. */
  ref?: string;
  /** Viewport width in CSS pixels. */
  vw?: number;
  /** Viewport height in CSS pixels. */
  vh?: number;
  /** Why the view was recorded (initial load vs. locale switch vs. route change). */
  reason?: 'initial' | 'locale_change' | 'route_change';
};

/**
 * A node level event, emitted when a specific piece of dictionary content is
 * resolved for display. Coalesced by the buffer so repeated exposures of the
 * same node within a flush window collapse into a single event with a `count`.
 */
export type ContentExposureEvent = BaseAnalyticsEvent & {
  type: 'content_exposure';
  /** The dictionary the resolved node belongs to. */
  dictionaryKey: string;
  /** Stable-serialized `KeyPath[]` locating the node inside the dictionary. */
  keyPath: string;
  /** The interpreter node type (translation, enumeration, markdown, …). */
  nodeType?: string;
  /** The experiment this exposure belongs to, when part of an experiment. */
  experimentKey?: string;
  /** A/B variant that produced this exposure, when part of an experiment. */
  variant?: string;
  /** Number of coalesced exposures represented by this event. */
  count?: number;
};

/**
 * A goal reached (`track('signup')`). Sent once on its own, then once per
 * experiment the visitor takes part in, with the arm served.
 */
export type ConversionEvent = BaseAnalyticsEvent & {
  type: 'conversion';
  /** The experiment this conversion is attributed to, if any. */
  experimentKey?: string;
  /** The arm the visitor was served in `experimentKey`. */
  variant?: string;
  /** The goal that was reached (e.g. `"signup"`, `"cta_click"`). */
  goal: string;
  /** Optional numeric value associated with the conversion (e.g. revenue). */
  value?: number;
};

/**
 * The union of every event the client can emit.
 */
export type AnalyticsEvent =
  | PageViewEvent
  | ContentExposureEvent
  | ConversionEvent;

/**
 * An event as it is handed to the client trackers, before the buffer stamps the
 * shared `BaseAnalyticsEvent` fields (`t`, `url`, and the ambient `locale`).
 */
export type TrackableEvent<E extends AnalyticsEvent = AnalyticsEvent> = Omit<
  E,
  't' | 'url' | 'locale'
> & {
  /** Optional explicit locale; falls back to the client's ambient locale. */
  locale?: string;
};

/**
 * The batched request body sent to `POST /api/public/events`.
 */
export type AnalyticsIngestBody = {
  /**
   * Short-lived, ingest-scoped token obtained by exchanging the public
   * `clientId`. Sent in the body rather than an `Authorization` header because
   * the flush-on-hide path sends no header, to avoid a CORS preflight; the
   * interval path sends it both ways.
   */
  token?: string;
  /**
   * Public project key — reused from `auth.clientId`. Sent only until the
   * token exchange resolves, so a batch collected on the very first page view
   * is still attributed.
   */
  clientId?: string;
  /**
   * Anonymous visit identifier, never durable: one per tab, or shared by the
   * subdomains with `analytics.crossDomain`.
   */
  sessionId: string;
  /**
   * Flag visitor id, only on batches carrying experiment exposures or goals.
   * Hashed by the backend.
   */
  visitorId?: string;
  /** Version of the analytics SDK that produced the batch. */
  sdkVersion: string;
  /** The events collected during the flush window. */
  events: AnalyticsEvent[];
};

/**
 * Resolved runtime options for the analytics client. All values have safe
 * defaults so the client can run with only a `backendURL`.
 */
export type AnalyticsClientConfig = {
  /** Base URL of the Intlayer backend — reused from `auth.backendURL`. */
  backendURL: string;
  /** Public project key — reused from `auth.clientId`. */
  clientId?: string;
  /** Milliseconds between automatic flushes. Defaults to 20000. */
  flushInterval: number;
  /** Maximum number of buffered events before an early flush. Defaults to 500. */
  maxBufferSize: number;
  /** Fraction of content-exposure events to keep, 0..1. Defaults to 1. */
  sampleRate: number;
  /**
   * Experiments the visitor takes part in, read on each page view (exposure).
   * None when omitted.
   *
   * @param locale - Locale of the page view: a flag rule may target it.
   */
  getExperiments?: (locale: string) => ExperimentParticipation[];
  /**
   * Flag visitor id (`INTLAYER_VISITOR`), sent with experiment activity: the
   * backend counts each visitor once and attributes its goals to its arms.
   */
  getVisitorId?: () => string | undefined;
  /**
   * Reads the traits of the device to recognize the members of the project
   * (`analytics.deviceSignature`), only called while `isCookieEnabled`. Passed
   * rather than imported, so the sites without the option do not load it.
   */
  getDeviceSignature?: () => string | undefined;
  /**
   * Shares the visit between the subdomains (`analytics.crossDomain`), only
   * used while `isCookieEnabled`. Passed like `getDeviceSignature`.
   */
  crossDomainSession?: CrossDomainSession;
  /** Cookie option of the provider (`isCookieEnabled`). Defaults to `true`. */
  isCookieEnabled?: boolean;
  /** Log settings of the project (`log`): mode, prefix, custom functions. */
  log?: LogConfig;
};
