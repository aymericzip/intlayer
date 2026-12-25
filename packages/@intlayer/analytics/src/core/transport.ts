import type { AnalyticsIngestBody } from './types';

/** Whether a `fetch` can outlive the page that sent it. */
const isKeepaliveSupported = (): boolean =>
  typeof Request === 'function' && 'keepalive' in Request.prototype;

/**
 * Sends a batch of events to the backend. Every path is non-blocking and
 * no-throw — analytics must never break, slow, or delay the host application.
 *
 * Every path uses `fetch(..., { keepalive: true })`, which survives a
 * navigation. While the page is hiding, the payload is sent as `text/plain`
 * without any header: JSON or a bearer would require a CORS preflight, which
 * browsers handle inconsistently during unload. The backend parses it as JSON.
 *
 * `navigator.sendBeacon` is only the fallback of browsers without `keepalive`:
 * content blockers refuse every beacon sent to another domain, whatever its URL.
 *
 * @param endpoint - Fully-qualified ingestion URL.
 * @param body - The batched payload.
 * @param options - Transport options.
 * @param options.isPageHiding - The page may be closing.
 * @param options.token - Ingest token, sent as a bearer unless the page is
 *   hiding, which is why the body carries it too.
 * @param options.onSettled - Called when a `fetch` ends: `true` once the
 *   backend answered, `false` when the request never reached it.
 * @returns `true` when a send was dispatched, `false` otherwise.
 */
export const sendEvents = (
  endpoint: string,
  body: AnalyticsIngestBody,
  {
    isPageHiding = false,
    token,
    onSettled,
  }: {
    isPageHiding?: boolean;
    token?: string;
    onSettled?: (isDelivered: boolean) => void;
  } = {}
): boolean => {
  try {
    const payload = JSON.stringify(body);

    if (
      isPageHiding &&
      !isKeepaliveSupported() &&
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      return navigator.sendBeacon(endpoint, payload);
    }

    if (typeof fetch === 'function') {
      void fetch(endpoint, {
        method: 'POST',
        headers: isPageHiding
          ? { 'Content-Type': 'text/plain' }
          : {
              'Content-Type': 'application/json',
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
        body: payload,
        keepalive: true,
        // Analytics is best-effort; never send credentials.
        credentials: 'omit',
        mode: 'cors',
      }).then(
        () => onSettled?.(true),
        // Swallowed — best-effort delivery
        () => onSettled?.(false)
      );
      return true;
    }

    return false;
  } catch {
    // JSON serialization failed — drop the batch silently.
    return false;
  }
};
