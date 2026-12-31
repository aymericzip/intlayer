import { onIdle } from '../utils/idle';
import { isBotEnvironment } from '../utils/isBot';
import { createEventBuffer, type EventBuffer } from './eventBuffer';
import { type AnalyticsIdentity, getAnalyticsIdentity } from './identity';
import { createPublicTokenManager } from './publicToken';
import { isSampledIn } from './sampling';
import {
  getSessionId,
  isDeliveryRefused,
  rememberRefusedDelivery,
} from './session';
import { sendEvents } from './transport';
import type {
  AnalyticsClientConfig,
  AnalyticsEvent,
  ContentExposureEvent,
  ConversionEvent,
  PageViewEvent,
  TrackableEvent,
} from './types';

/**
 * Caller-supplied fields for a page view. Everything is optional — the client
 * fills `url`, `locale`, viewport, and referrer from the environment when omitted.
 */
export type PageViewInput = {
  /** Explicit pathname / screen name (native runtimes have no `location`). */
  url?: string;
  /** Explicit locale; falls back to the client's ambient locale. */
  locale?: string;
  /** Referrer host override. */
  ref?: string;
  /** Viewport width override. */
  vw?: number;
  /** Viewport height override. */
  vh?: number;
  /** Why the view was recorded. */
  reason?: PageViewEvent['reason'];
};

/** Options of a tracked goal. */
export type TrackOptions = {
  /** Numeric value of the goal (revenue, quantity…). */
  value?: number;
  /** Explicit locale; falls back to the client's ambient locale. */
  locale?: string;
};

/** Default flush cadence — one network request per 20 seconds. */
export const DEFAULT_FLUSH_INTERVAL = 20_000;
/** Default cap on distinct buffered events before an early flush. */
export const DEFAULT_MAX_BUFFER_SIZE = 500;
/** Default sampling — keep every session. */
export const DEFAULT_SAMPLE_RATE = 1;
/**
 * Maximum events per network request. `sendBeacon` and `fetch(keepalive)`
 * reject bodies over ~64KB, so large batches are split into multiple sends.
 */
export const MAX_EVENTS_PER_SEND = 200;
/**
 * Failed flushes in a row after which nothing is sent until the tab closes. A
 * content blocker refuses every request, and the browser logs an error
 * for each one.
 */
export const MAX_CONSECUTIVE_FAILURES = 2;
/** Identifies the producing SDK in the ingest envelope. */
const SDK_VERSION = 'intlayer-analytics/1';

/**
 * The public surface of the analytics client singleton. Framework bindings hold
 * a reference to this and forward provider/node/conversion signals into it.
 */
export type AnalyticsClient = {
  /** Sets the ambient locale stamped onto subsequent events. */
  setLocale: (locale: string) => void;
  /**
   * Follows the cookie option of the provider: the device signature is only
   * read, and the visit only shared between subdomains, while cookies are
   * enabled.
   */
  setCookieEnabled: (isCookieEnabled: boolean) => void;
  /** Attributes the next events to a user, or to no one with `null`. */
  identify: (identity: AnalyticsIdentity | null) => void;
  /** Records a page/locale view (provider level). */
  trackPageView: (event?: PageViewInput) => void;
  /** Records a content exposure (node level). Sampled + deduped per page view. */
  trackContentExposure: (
    event: Omit<TrackableEvent<ContentExposureEvent>, 'type'>
  ) => void;
  /**
   * Records a goal (`signup`, `cta_click`…), attributed to every experiment
   * the visitor takes part in. Flushed at once.
   */
  track: (goal: string, options?: TrackOptions) => void;
  /** Sends the buffered batch now. */
  flush: (isPageHiding?: boolean) => void;
  /** Starts the flush loop and lifecycle listeners (idempotent). */
  start: () => void;
  /** Stops timers/listeners and flushes any remaining events. */
  stop: () => void;
};

/**
 * Reads the current page pathname. Search params are intentionally excluded to
 * avoid capturing anything sensitive.
 */
const currentUrl = (): string => {
  if (typeof window === 'undefined' || !window.location) return '';
  return window.location.pathname;
};

/**
 * Reduces the referrer to its host — never the full URL — for privacy.
 */
const referrerHost = (): string | undefined => {
  if (typeof document === 'undefined' || !document.referrer) return undefined;
  try {
    return new URL(document.referrer).host;
  } catch {
    return undefined;
  }
};

/**
 * Whether an event concerns experiments (an arm exposure or a goal): only
 * those batches carry the visitor id.
 *
 * @param event - Buffered event.
 */
const isExperimentActivity = (event: AnalyticsEvent): boolean =>
  event.type === 'conversion' ||
  (event.type === 'content_exposure' && event.nodeType === 'experiment');

/**
 * Creates an analytics client. Prefer {@link initAnalyticsClient} in application
 * code — it manages a shared singleton so there is only ever one flush timer.
 *
 * @param config - Resolved client configuration.
 * @returns A started-on-demand {@link AnalyticsClient}.
 */
export const createAnalyticsClient = (
  config: AnalyticsClientConfig
): AnalyticsClient => {
  const tabSessionId = getSessionId();
  let sessionId = tabSessionId;
  // Crawlers, link-preview fetchers and headless runtimes execute JavaScript,
  // so they reach this point like any visitor. Detected once at creation: the
  // client then buffers nothing, sends nothing and never starts its timers.
  const isBotSession = isBotEnvironment();
  let sampledIn = !isBotSession && isSampledIn(sessionId, config.sampleRate);
  const buffer: EventBuffer = createEventBuffer({ max: config.maxBufferSize });
  // Not under `/api/analytics`: content blockers refuse `/analytics/event`
  // on every site, and the browser logs an error for each refused request
  const endpoint = `${config.backendURL.replace(/\/$/, '')}/api/public/events`;
  let isCookieEnabled = config.isCookieEnabled ?? true;
  const publicToken = createPublicTokenManager({
    backendURL: config.backendURL,
    clientId: config.clientId,
    log: config.log,
    getDeviceSignature: () =>
      isCookieEnabled ? config.getDeviceSignature?.() : undefined,
  });

  let ambientLocale = '';
  let flushTimer: ReturnType<typeof setInterval> | null = null;
  let started = false;
  let detachListeners: (() => void) | null = null;

  // Path of the most recent page view, so an automatic route-change signal for
  // a page already recorded is ignored. Routers call `pushState` for
  // query-only and hash-only updates (filters, tabs, modals, scroll sync),
  // each of which would otherwise land as another view of the same page.
  let lastPageViewUrl: string | null = null;

  // Exposure keys already recorded for the current page view. React (and other
  // frameworks) resolve content nodes on every re-render; without this gate a
  // component re-rendering 60×/s would count 60 exposures per second. The set
  // is cleared on each page view so the recorded semantic is "shown at least
  // once during this page view".
  let seenExposureKeys = new Set<string>();

  let consecutiveFailures = 0;
  let isRefused = isDeliveryRefused();

  /** Follows the requests of one flush, which count as a single failure. */
  const createSendListener = (): ((isDelivered: boolean) => void) => {
    let hasFailed = false;

    return (isDelivered) => {
      if (isDelivered) {
        consecutiveFailures = 0;
        return;
      }
      // A visitor who is offline comes back: not a blocked request
      const isOffline =
        typeof navigator !== 'undefined' && navigator.onLine === false;

      if (hasFailed || isOffline) return;

      hasFailed = true;
      consecutiveFailures += 1;

      if (consecutiveFailures >= MAX_CONSECUTIVE_FAILURES) {
        isRefused = true;
        rememberRefusedDelivery();
      }
    };
  };

  const flush = (isPageHiding = false): void => {
    const pendingIdentification = publicToken.getPendingIdentification();

    // Events sent before the user is known would be counted without them
    if (pendingIdentification && !isPageHiding) {
      void pendingIdentification.then(() => flush());
      return;
    }

    const events = buffer.drain();

    if (isRefused) return;

    const onSettled = createSendListener();

    // Read synchronously: the flush-on-hide path runs during `pagehide` and
    // cannot await the exchange. Until it resolves, the public `clientId` is
    // sent instead so the first batch of a visit is still attributed.
    const token = publicToken.getToken();

    // Expired: the next batches use the new one
    if (!token && events.length > 0) publicToken.prime();

    // Split into bounded chunks so no single request exceeds transport limits.
    for (let start = 0; start < events.length; start += MAX_EVENTS_PER_SEND) {
      const chunk = events.slice(start, start + MAX_EVENTS_PER_SEND);

      sendEvents(
        endpoint,
        {
          token,
          clientId: token ? undefined : config.clientId,
          sessionId,
          visitorId: chunk.some(isExperimentActivity)
            ? config.getVisitorId?.()
            : undefined,
          sdkVersion: SDK_VERSION,
          events: chunk,
        },
        { isPageHiding, token, onSettled }
      );
    }
  };

  /** Pushes an event and triggers an early flush if the buffer is full. */
  const enqueue = (event: AnalyticsEvent): void => {
    const size = buffer.push(event);
    if (size >= config.maxBufferSize) flush();
  };

  /**
   * Follows the visit shared with the other subdomains
   * (`analytics.crossDomain`), only while cookies are enabled.
   */
  const refreshSession = (): void => {
    if (isBotSession || !config.crossDomainSession) return;

    if (!isCookieEnabled) config.crossDomainSession.leave();

    const nextSessionId = isCookieEnabled
      ? config.crossDomainSession.join(sessionId)
      : tabSessionId;

    if (nextSessionId === sessionId) return;

    sessionId = nextSessionId;
    // The same visits are kept on every subdomain
    sampledIn = isSampledIn(sessionId, config.sampleRate);
  };

  const setLocale = (locale: string): void => {
    ambientLocale = locale;
  };

  const setCookieEnabled: AnalyticsClient['setCookieEnabled'] = (
    nextIsCookieEnabled
  ) => {
    if (nextIsCookieEnabled === isCookieEnabled) return;

    isCookieEnabled = nextIsCookieEnabled;
    refreshSession();
    // Only exchanges a token when the signature changed
    if (started) publicToken.prime();
  };

  const identify: AnalyticsClient['identify'] = (identity) => {
    if (!isBotSession) publicToken.identify(identity);
  };

  /**
   * Records the arm of each experiment the visitor takes part in: the
   * denominator of its conversion rate. Never sampled out, like goals.
   */
  const trackExperimentExposures = (url: string, locale: string): void => {
    const experiments = config.getExperiments?.(locale) ?? [];

    for (const { experimentKey, variant } of experiments) {
      enqueue({
        type: 'content_exposure',
        t: Date.now(),
        url,
        locale,
        dictionaryKey: experimentKey,
        keyPath: '',
        nodeType: 'experiment',
        experimentKey,
        variant,
      });
    }
  };

  const trackPageView: AnalyticsClient['trackPageView'] = (event = {}) => {
    if (isBotSession) return;

    const url = event.url ?? currentUrl();
    const reason = event.reason ?? 'initial';

    // Only the automatic navigation signal is deduplicated: a provider asking
    // for an `initial` or `locale_change` view is reporting something the
    // pathname alone cannot express.
    if (reason === 'route_change' && url === lastPageViewUrl) return;
    lastPageViewUrl = url;
    refreshSession();

    // A new page view starts a fresh exposure window.
    seenExposureKeys = new Set<string>();
    const locale = event.locale ?? ambientLocale;

    trackExperimentExposures(url, locale);

    if (!sampledIn) return;

    enqueue({
      type: 'page_view',
      t: Date.now(),
      url,
      locale,
      ref: event.ref ?? referrerHost(),
      vw:
        event.vw ??
        (typeof window !== 'undefined' ? window.innerWidth : undefined),
      vh:
        event.vh ??
        (typeof window !== 'undefined' ? window.innerHeight : undefined),
      reason,
    });
  };

  const trackContentExposure: AnalyticsClient['trackContentExposure'] = (
    event
  ) => {
    if (!sampledIn) return;

    const locale = event.locale ?? ambientLocale;
    // Joined with \x01 (never present in content keys) so parts cannot collide.
    const exposureKey = [
      event.dictionaryKey,
      event.keyPath,
      locale,
      event.experimentKey ?? '',
      event.variant ?? '',
    ].join('');

    // Deduplicate within the current page view (see `seenExposureKeys`).
    if (seenExposureKeys.has(exposureKey)) return;
    seenExposureKeys.add(exposureKey);

    enqueue({
      ...event,
      type: 'content_exposure',
      t: Date.now(),
      url: currentUrl(),
      locale,
    });
  };

  const track: AnalyticsClient['track'] = (goal, options = {}) => {
    // Goals are never sampled out (they are rare and decide experiments), but
    // bot traffic is still excluded, or it would skew every arm.
    if (isBotSession || !goal) return;

    refreshSession();

    const conversion: ConversionEvent = {
      type: 'conversion',
      t: Date.now(),
      url: currentUrl(),
      locale: options.locale ?? ambientLocale,
      goal,
      value: options.value,
    };

    // The backend attributes it to the experiments of the visitor
    enqueue(conversion);

    // Sent at once, so a goal followed by a navigation is not lost.
    flush();
  };

  /** Attaches lifecycle + SPA-navigation listeners without blocking render. */
  const attachListeners = (): void => {
    if (typeof window === 'undefined') return;

    const onHidden = (): void => {
      if (document.visibilityState === 'hidden') flush(true);
    };
    const onPageHide = (): void => flush(true);
    const onPopState = (): void => trackPageView({ reason: 'route_change' });

    document.addEventListener('visibilitychange', onHidden);
    window.addEventListener('pagehide', onPageHide, { capture: true });
    window.addEventListener('popstate', onPopState);

    // Patch history.pushState so client-side route changes emit a page view.
    // `replaceState` is intentionally left untouched: routers use it for
    // same-page URL sync (scroll, params), which is not a navigation.
    const history = window.history;
    const originalPush = history.pushState;

    const patchedPushState = function patchedPush(
      this: History,
      ...args: Parameters<History['pushState']>
    ) {
      const result = originalPush.apply(this, args);
      trackPageView({ reason: 'route_change' });
      return result;
    };
    history.pushState = patchedPushState;

    detachListeners = (): void => {
      document.removeEventListener('visibilitychange', onHidden);
      window.removeEventListener('pagehide', onPageHide, { capture: true });
      window.removeEventListener('popstate', onPopState);
      // Only restore if nothing else re-patched pushState after us; restoring
      // blindly would clobber another library's wrapper.
      if (history.pushState === patchedPushState) {
        history.pushState = originalPush;
      }
    };
  };

  const start = (): void => {
    if (started || isBotSession) return;
    started = true;

    // Exchanged ahead of the first flush so a token is already cached by the
    // time a batch — including one sent during `pagehide` — goes out.
    const identity = getAnalyticsIdentity();

    if (identity === undefined) publicToken.prime();
    else publicToken.identify(identity);

    flushTimer = setInterval(() => flush(), config.flushInterval);
    // Some runtimes (Node during SSR) keep the process alive on timers.
    (flushTimer as { unref?: () => void })?.unref?.();

    onIdle(attachListeners);
  };

  const stop = (): void => {
    if (!started) return;
    started = false;

    if (flushTimer) {
      clearInterval(flushTimer);
      flushTimer = null;
    }
    detachListeners?.();
    detachListeners = null;
    flush(true);
  };

  return {
    setLocale,
    setCookieEnabled,
    identify,
    trackPageView,
    trackContentExposure,
    track,
    flush,
    start,
    stop,
  };
};
