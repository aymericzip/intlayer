import type { LiveHealth } from '@intlayer/core/live';

/** Health of `intlayer live` as the page reads it. Older servers only answer `status`. */
export type PageLiveHealth = {
  /** Base URL of the live routes the page uses. */
  liveUrl: string;
  /** `null` when the page cannot read it. */
  health: Partial<LiveHealth> | null;
};

/**
 * Reads `/_intlayer/health` from inside the inspected page, until the live
 * server received the check sent by Studio.
 *
 * IMPORTANT: this function is serialized and injected into the inspected page
 * via `chrome.scripting.executeScript`. It therefore MUST be fully
 * self-contained: no closure over module-level values and no runtime imports.
 *
 * @param configuredUrl - `liveContent.url`, `null` for the origin of the page.
 * @param checkId - Id sent by Studio to the live servers of the project.
 */
export const readLiveHealthInPage = async (
  configuredUrl: string | null,
  checkId: string,
  timeoutInMilliseconds: number
): Promise<PageLiveHealth> => {
  // What the page really calls comes first: the configuration pushed to
  // Studio can be older than the deployed site
  const requestedLiveUrl = performance
    .getEntriesByType('resource')
    .map(
      ({ name }) =>
        /^(.*\/_intlayer)\/(?:state|events|dictionaries)\b/.exec(name)?.[1]
    )
    .find(Boolean);
  const liveUrl =
    requestedLiveUrl ??
    `${(configuredUrl ?? location.origin).replace(/\/+$/, '')}/_intlayer`;
  const deadline = Date.now() + timeoutInMilliseconds;

  let health: Partial<LiveHealth> | null = null;

  do {
    try {
      const response = await fetch(`${liveUrl}/health`, {
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutInMilliseconds),
      });
      // Sites without live content may answer any URL with their HTML page
      const answer: unknown = response.ok ? await response.json() : null;
      const isHealth =
        typeof answer === 'object' && answer !== null && 'status' in answer;

      health = isHealth ? (answer as Partial<LiveHealth>) : null;
    } catch {
      health = null;
    }

    // Nothing to wait for without a server, or once the check arrived
    if (!health || health.lastCheckId === checkId) break;

    await new Promise((resolve) => setTimeout(resolve, 300));
  } while (Date.now() < deadline);

  return { liveUrl, health };
};
