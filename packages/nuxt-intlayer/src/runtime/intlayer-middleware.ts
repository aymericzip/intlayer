/**
 * The configuration as a plain JSON object: `nuxt-intlayer` aliases
 * `@intlayer/config/built` to the generated `.intlayer/config/configuration.mjs`
 * in the Nitro build, so the server never bundles the configuration loader.
 */
import * as builtConfiguration from '@intlayer/config/built';
import type { IntlayerConfig } from '@intlayer/types/config';
import { createIntlayerWebProxyHandler } from 'vite-intlayer/web-proxy-handler';

/**
 * Minimal duck-type of the H3Event of h3 v2 (Nitro 3) and h3 v1 (Nitro 2,
 * the default of Nuxt 4). We avoid importing from 'h3' so this file compiles
 * without h3 in devDependencies and works with all Nitro presets.
 */
type H3EventLike = {
  readonly path: string;
  readonly headers: Headers;
  /** h3 v2 only: replacing it rewrites the path the router matches. */
  url?: URL;
  /** Web response headers in h3 v2; the Node response in h3 v1. */
  readonly res?: { readonly headers?: Headers };
  /** h3 v1 only. */
  readonly node?: {
    readonly res: { appendHeader: (name: string, value: string) => unknown };
  };
};

const runProxy = createIntlayerWebProxyHandler({
  configuration: builtConfiguration as unknown as IntlayerConfig,
});

/** Absolute URL of the request: `event.url` in h3 v2, rebuilt in h3 v1. */
const getRequestUrl = (event: H3EventLike): URL =>
  event.url ??
  new URL(event.path, `http://${event.headers.get('host') || 'localhost'}`);

/** Appends a response header on an h3 v2 or an h3 v1 event. */
const appendResponseHeader = (
  event: H3EventLike,
  name: string,
  value: string
): void => {
  if (event.res?.headers) {
    event.res.headers.append(name, value);
    return;
  }

  event.node?.res.appendHeader(name, value);
};

/**
 * Nitro middleware running the Intlayer proxy: locale detection, redirects and
 * the locale cookie. Registered by `nuxt-intlayer` with `addServerHandler` for
 * the production server (the dev server runs the Vite proxy plugin).
 *
 * Rewrites only apply on h3 v2: h3 v1 resets the path before each middleware.
 *
 * If you need an `ignore` predicate, add your own handler in
 * `server/middleware/intlayerProxy.ts` with `createIntlayerWebProxyHandler`
 * from `vite-intlayer/web-proxy-handler`.
 */
export default (event: H3EventLike): Response | undefined => {
  const outcome = runProxy({
    url: getRequestUrl(event),
    headers: event.headers,
  });

  if (outcome.kind === 'response') return outcome.response;

  if (outcome.rewrittenPath && event.url) {
    event.url = new URL(outcome.rewrittenPath, event.url.origin);
  }

  // Set-Cookie persisting the resolved locale
  for (const [name, value] of outcome.headers) {
    appendResponseHeader(event, name, value);
  }

  return undefined;
};
