/**
 * Absolute URL a provider or an email link sends the browser back to.
 * Defaults to the current page.
 */
export const getAuthCallbackUrl = (callbackUrl?: string): string =>
  new URL(callbackUrl ?? window.location.href, window.location.origin).href;
