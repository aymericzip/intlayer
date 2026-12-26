export type HrefParts = {
  to: string;
  search?: Record<string, string>;
  hash?: string;
};

/**
 * Splits an internal href into router options: TanStack Router reads `?` and
 * `#` in `to` as part of the path, which then matches no route.
 *
 * @example
 * splitHref('/projects#access-keys'); // { to: '/projects', hash: 'access-keys' }
 */
export const splitHref = (href: string): HrefParts => {
  const [hrefWithoutHash, ...hashParts] = href.split('#');
  const [to, ...searchParts] = hrefWithoutHash.split('?');
  const hash = hashParts.join('#');
  const search = searchParts.join('?');

  return {
    to,
    ...(search && { search: Object.fromEntries(new URLSearchParams(search)) }),
    ...(hash && { hash }),
  };
};
