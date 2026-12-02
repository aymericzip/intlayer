import { useSyncExternalStore } from 'react';

/** localStorage key of the anonymous id used to like blog comments. */
const BLOG_VISITOR_ID_STORAGE_KEY = 'intlayer-blog-visitor-id';

/** Id read once per page load, so every snapshot returns the same string. */
let cachedVisitorId: string | undefined;

/**
 * Reads the browser's anonymous blog visitor id, creating it on first use.
 * Falls back to a per-page id when storage is unavailable (private mode).
 */
const getVisitorId = (): string => {
  if (cachedVisitorId) return cachedVisitorId;

  try {
    cachedVisitorId =
      localStorage.getItem(BLOG_VISITOR_ID_STORAGE_KEY) ?? crypto.randomUUID();
    localStorage.setItem(BLOG_VISITOR_ID_STORAGE_KEY, cachedVisitorId);
  } catch {
    cachedVisitorId = crypto.randomUUID();
  }

  return cachedVisitorId;
};

/** The id never changes during a page's life: nothing to subscribe to. */
const subscribe = () => () => {};

/** No id on the server, so the server HTML and hydration match. */
const getServerVisitorId = (): undefined => undefined;

/**
 * Anonymous id of this browser, used to like comments without an account.
 * `undefined` during SSR and hydration.
 */
export const useBlogVisitorId = (): string | undefined =>
  useSyncExternalStore(subscribe, getVisitorId, getServerVisitorId);
