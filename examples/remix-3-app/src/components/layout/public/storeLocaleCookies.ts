/**
 * Stores a locale choice before the navigation it starts, so the server
 * routes the next request to that locale. Run from a click handler: the
 * cookies are written synchronously, before the browser sends the request.
 *
 * @param cookies - Values from `serializeLocaleCookies` of `remix-intlayer`.
 */
export const storeLocaleCookies = (cookies: readonly string[]): void => {
  for (const cookie of cookies) {
    // oxlint-disable-next-line unicorn/no-document-cookie -- synchronous write, read by the next request
    document.cookie = cookie;
  }
};
