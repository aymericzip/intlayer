import type { LiveState } from '@intlayer/core/live';

export type LiveStateAnswer =
  /** A state sent on `/events`, other than the known one. */
  | { status: 'received'; tag: string; state: LiveState }
  /** The stream is open, the state did not change before the timeout. */
  | { status: 'unchanged' }
  /** `/state` answers, but `/events` does not reach the browser. */
  | { status: 'streamBlocked' }
  /** No live route on this site. */
  | { status: 'notFound' };

/**
 * Opens the event stream of `intlayer live` from inside the inspected page, as
 * the application does, and waits for a state other than the known one.
 *
 * IMPORTANT: this function is serialized and injected into the inspected page
 * via `chrome.scripting.executeScript`. It therefore MUST be fully
 * self-contained: no closure over module-level values and no runtime imports.
 *
 * @param knownTag - Tag of the last received state, `null` for the first one.
 * @param configuredUrl - `liveContent.url`, `null` for the origin of the page.
 */
export const waitForLiveStateInPage = async (
  knownTag: string | null,
  timeoutInMilliseconds: number,
  configuredUrl: string | null = null
): Promise<LiveStateAnswer> => {
  const liveRoutePattern = /^(.*\/_intlayer)\/(?:state|events|dictionaries)\b/;
  // `liveContent.url` can be another origin: read it from the page requests
  const requestedLiveUrl = performance
    .getEntriesByType('resource')
    .map(({ name }) => liveRoutePattern.exec(name)?.[1])
    .find(Boolean);
  const liveUrl =
    requestedLiveUrl ??
    `${(configuredUrl ?? location.origin).replace(/\/+$/, '')}/_intlayer`;

  const readState = async (): Promise<LiveState | null> => {
    try {
      const response = await fetch(`${liveUrl}/state`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutInMilliseconds),
      });
      // Sites without live content may answer any URL with their HTML page
      const state: unknown = response.ok ? await response.json() : null;

      return typeof state === 'object' &&
        state !== null &&
        ('flags' in state || 'dictionaries' in state)
        ? (state as LiveState)
        : null;
    } catch {
      return null;
    }
  };

  const streamAnswer = await new Promise<LiveStateAnswer | null>((resolve) => {
    const eventSource = new EventSource(`${liveUrl}/events`);
    let isStreaming = false;

    const finish = (answer: LiveStateAnswer | null): void => {
      clearTimeout(timeoutId);
      eventSource.close();
      resolve(answer);
    };
    const timeoutId = setTimeout(
      () => finish(isStreaming ? { status: 'unchanged' } : null),
      timeoutInMilliseconds
    );

    eventSource.onmessage = ({ data, lastEventId }) => {
      isStreaming = true;
      if (lastEventId === knownTag) return;

      try {
        finish({
          status: 'received',
          tag: lastEventId,
          state: JSON.parse(data) as LiveState,
        });
      } catch {
        finish(null);
      }
    };
    eventSource.onerror = () => finish(null);
  });

  if (streamAnswer) return streamAnswer;

  return { status: (await readState()) ? 'streamBlocked' : 'notFound' };
};
