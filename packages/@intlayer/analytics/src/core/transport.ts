import type { AnalyticsIngestBody } from './types';

/**
 * Sends a batch of events to the backend. Every path is non-blocking and
 * no-throw — analytics must never break, slow, or delay the host application.
 *
 * Strategy:
 * 1. `navigator.sendBeacon` for the flush-on-hide path — survives page unload
 *    and never blocks navigation. The payload is sent as `text/plain` (a
 *    CORS-safelisted content type): a JSON `Blob` would require a CORS
 *    preflight that browsers handle inconsistently during unload, silently
 *    dropping the beacon. The backend parses `text/plain` bodies as JSON.
 * 2. `fetch(..., { keepalive: true })` for interval flushes — survives short
 *    navigations without holding the main thread.
 * 3. Plain `fetch` fallback for runtimes without `keepalive` (older RN/Lynx).
 *
 * @param endpoint - Fully-qualified ingestion URL.
 * @param body - The batched payload.
 * @param options - Transport options.
 * @param options.useBeacon - Prefer `sendBeacon` (used when the page is hiding).
 * @param options.token - Ingest token, sent as a bearer on the `fetch` path.
 *   `sendBeacon` cannot set headers, which is why the token is also carried in
 *   the body.
 * @param options.onSettled - Called when a `fetch` ends: `true` once the
 *   backend answered, `false` when the request never reached it.
 * @returns `true` when a send was dispatched, `false` otherwise.
 */
export const sendEvents = (
  endpoint: string,
  body: AnalyticsIngestBody,
  {
    useBeacon = false,
    token,
    onSettled,
  }: {
    useBeacon?: boolean;
    token?: string;
    onSettled?: (isDelivered: boolean) => void;
  } = {}
): boolean => {
  try {
    const payload = JSON.stringify(body);

    if (
      useBeacon &&
      typeof navigator !== 'undefined' &&
      typeof navigator.sendBeacon === 'function'
    ) {
      // Note: unlike the fetch path below, sendBeacon always includes
      // credentials; the ingest endpoint ignores them.
      return navigator.sendBeacon(endpoint, payload);
    }

    if (typeof fetch === 'function') {
      // keepalive lets the request outlive a same-tab navigation.
      void fetch(endpoint, {
        method: 'POST',
        headers: {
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
