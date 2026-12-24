/**
 * Page of another app that a `redirect_url` points to, `undefined` when the
 * target belongs to this app. Only web URLs are accepted: the value comes from
 * the address bar and ends up in a link.
 */
export const getExternalAppUrl = (
  redirectUrl: unknown,
  currentOrigin: string
): string | undefined => {
  if (typeof redirectUrl !== 'string') return undefined;

  try {
    const { protocol, origin, href } = new URL(redirectUrl, currentOrigin);
    const isWebUrl = protocol === 'https:' || protocol === 'http:';

    return isWebUrl && origin !== currentOrigin ? href : undefined;
  } catch {
    return undefined;
  }
};
