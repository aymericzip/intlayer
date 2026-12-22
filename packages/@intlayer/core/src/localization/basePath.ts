import { routing } from '@intlayer/config/built';

// `process.env.INTLAYER_ROUTING_BASE_PATH` is injected as `'false'` when the
// project declares no `routing.basePath`. Each helper reads it inline: bundlers
// do not all propagate a module constant, and would keep the dead branch.

/** A pathname split into the base path it carries and the rest. */
export type SplitPathname = {
  /** The normalized base path, or `''` when the pathname carries none. */
  basePath: string;
  /** The pathname relative to the base path. */
  pathname: string;
};

/**
 * Normalizes a `routing.basePath`: one leading slash, no trailing slash, and an
 * empty string when there is none.
 *
 * @example
 * normalizeBasePath('my-app/'); // '/my-app'
 * normalizeBasePath('/');       // ''
 * normalizeBasePath(undefined); // ''
 */
export const normalizeBasePath = (basePath?: string): string => {
  const trimmedBasePath = basePath?.replace(/^\/+|\/+$/g, '');

  return trimmedBasePath ? `/${trimmedBasePath}` : '';
};

/**
 * Splits the base path from a pathname. Only full segments match: `/app` is not
 * the base path of `/application`.
 *
 * @example
 * // routing: { basePath: '/app' }
 * splitBasePath('/app/fr/about'); // { basePath: '/app', pathname: '/fr/about' }
 * splitBasePath('/app');          // { basePath: '/app', pathname: '/' }
 * splitBasePath('/fr/about');     // { basePath: '', pathname: '/fr/about' }
 *
 * @param pathname - The pathname, without query string nor hash.
 * @param basePath - Defaults to the `routing.basePath` of the configuration.
 */
export const splitBasePath = (
  pathname: string,
  basePath?: string
): SplitPathname => {
  if (process.env.INTLAYER_ROUTING_BASE_PATH === 'false') {
    return { basePath: '', pathname };
  }

  const normalizedBasePath = normalizeBasePath(basePath ?? routing?.basePath);

  if (
    normalizedBasePath &&
    (pathname === normalizedBasePath ||
      pathname.startsWith(`${normalizedBasePath}/`))
  ) {
    return {
      basePath: normalizedBasePath,
      pathname: pathname.slice(normalizedBasePath.length) || '/',
    };
  }

  return { basePath: '', pathname };
};

/**
 * Removes the base path of a pathname, as read from `window.location`. The
 * result is relative to the application, like the paths given to a router.
 *
 * @example
 * // routing: { basePath: '/app' }
 * stripBasePath('/app/fr/about'); // '/fr/about'
 */
export const stripBasePath = (pathname: string, basePath?: string): string =>
  process.env.INTLAYER_ROUTING_BASE_PATH === 'false'
    ? pathname
    : splitBasePath(pathname, basePath).pathname;

/**
 * Puts a normalized base path in front of a path. The root of the application
 * collapses to the base path itself, without a trailing slash.
 *
 * @example
 * joinBasePath('/app', '/about'); // '/app/about'
 * joinBasePath('/app', '/');      // '/app'
 * joinBasePath('', '/');          // '/'
 */
export const joinBasePath = (basePath: string, path: string): string =>
  process.env.INTLAYER_ROUTING_BASE_PATH === 'false'
    ? path
    : basePath && path === '/'
      ? basePath
      : `${basePath}${path}`;
