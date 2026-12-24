/**
 * Address of the page the visitor is reading, sent to the assistant as context.
 * The query string is left out: it can hold values that are not meant for it.
 */
export const getCurrentPageUrl = (
  {
    origin,
    pathname,
    hash,
  }: Pick<Location, 'origin' | 'pathname' | 'hash'> = window.location
): string => `${origin}${pathname}${hash}`;
