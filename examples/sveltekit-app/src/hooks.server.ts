import { building, dev } from '$app/env';
import * as builtConfiguration from '@intlayer/config/built';
import { type Handle, sequence } from '@sveltejs/kit/hooks';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from 'intlayer';
import { handleLiveContent } from 'svelte-intlayer/kit';
import { createIntlayerWebProxyHandler } from 'vite-intlayer/web-proxy-handler';

/** Resolved configuration expected by the proxy. */
type IntlayerProxyConfiguration = Parameters<
  typeof createIntlayerWebProxyHandler
>[0]['configuration'];

/**
 * The locale proxy of the Vite dev server, for the Node server: `/en` → `/`,
 * and a visitor whose saved locale (cookie) or `Accept-Language` is French
 * goes from `/nope` to `/fr/nope`. The pre-rendered pages are static files,
 * served before this hook runs.
 */
const runIntlayerProxy = createIntlayerWebProxyHandler({
  // The built configuration has every field the proxy reads (no secrets)
  configuration: builtConfiguration as unknown as IntlayerProxyConfiguration,
  isDevServer: dev,
  // Server endpoints are not pages: no locale prefix
  ignore: (request) => request.url?.startsWith('/api/'),
});

const handleLocale: Handle = async ({ event, resolve }) => {
  let proxyHeaders = new Headers();

  // A pre-rendered page is rendered once for every visitor: its URL alone
  // decides the locale
  if (!building) {
    const outcome = runIntlayerProxy({
      url: event.url,
      headers: event.request.headers,
    });

    if (outcome.kind === 'response') return outcome.response;
    proxyHeaders = outcome.headers;
  }

  // The URL prefix: `/fr` and `/fr/nope` (its 404) are French
  const locale = getLocaleFromPath(event.url.pathname) ?? defaultLocale;
  event.locals.locale = locale;

  // `<html lang="%lang%" dir="%dir%">` of `app.html`
  const response = await resolve(event, {
    transformPageChunk: ({ html }) =>
      html
        .replace('%lang%', getLocaleLang(locale))
        .replace('%dir%', getHTMLTextDir(locale)),
  });

  // `Set-Cookie` of the locale resolved by the proxy
  for (const [name, value] of proxyHeaders) {
    response.headers.append(name, value);
  }

  return response;
};

/** Pages render the content of `intlayer live`, when it runs. */
export const handle = sequence(handleLiveContent, handleLocale);
