/**
 * Decodes a request pathname so it can be matched against the rewrite rules,
 * written with the characters a locale actually uses (`/релизы`) while browsers
 * send them percent-encoded.
 *
 * Lossless: reserved escapes (`%2F`, `%3F`…) and `%25` stay encoded, so
 * {@link encodePathname} restores the pathname as it was sent. A malformed
 * escape is returned untouched.
 */
export const decodePathname = (pathname: string): string => {
  if (!pathname.includes('%')) return pathname;

  try {
    return decodeURI(pathname.replace(/%25/g, '%2525'));
  } catch {
    return pathname;
  }
};

/**
 * Encodes a pathname decoded by {@link decodePathname}. Any `%` left in it
 * already starts an escape, so it is kept as is.
 */
export const encodePathname = (pathname: string): string =>
  encodeURI(pathname).replace(/%25/g, '%');
