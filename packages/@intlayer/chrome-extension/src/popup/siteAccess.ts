/**
 * Per-site host permissions. `activeTab` only covers the tab the toolbar icon
 * was clicked on, and is revoked on navigation: on every navigation in
 * Firefox (reloads included), on cross-origin ones in Chromium. A persistent
 * grant for the site keeps the panel working after the page changes.
 */

/** True in Firefox, whose `activeTab` grant does not survive any navigation. */
export const isFirefox = (): boolean =>
  typeof (globalThis as { browser?: unknown }).browser !== 'undefined';

/**
 * Match pattern covering every page of the site `url` belongs to
 * (`https://example.com/*`), or `null` for non-web URLs. Match patterns carry
 * no port: the pattern covers every port of the host.
 */
export const getSiteOriginPattern = (url: string): string | null => {
  try {
    const { protocol, hostname } = new URL(url);

    if (protocol !== 'http:' && protocol !== 'https:') return null;

    return `${protocol}//${hostname}/*`;
  } catch {
    return null;
  }
};

/**
 * Whether navigating the inspected tab from `currentUrl` to `targetUrl` loses
 * the `activeTab` grant, so access to the target site must be requested.
 */
export const isSiteAccessLostOnNavigation = (
  currentUrl: string | null,
  targetUrl: string,
  { firefox = isFirefox() }: { firefox?: boolean } = {}
): boolean => {
  if (firefox || !currentUrl) return true;

  return getSiteOriginPattern(currentUrl) !== getSiteOriginPattern(targetUrl);
};

/**
 * Asks for the persistent host permission of the site `url` belongs to.
 * Resolves `true` without prompting when it is already granted. Must start
 * inside a user gesture (click handler) — call it before any `await`.
 */
export const requestSiteAccess = async (url: string): Promise<boolean> => {
  const originPattern = getSiteOriginPattern(url);

  if (!originPattern) return false;

  try {
    return await chrome.permissions.request({ origins: [originPattern] });
  } catch {
    // Outside a user gesture (agent-driven navigation) the request throws.
    return false;
  }
};
