// @refresh reload
import { createHandler, StartServer } from '@solidjs/start/server';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleFromPath,
  getLocaleLang,
} from 'intlayer';
import { getRequestEvent } from 'solid-js/web';

/** Applies the saved theme, else the system one, before the first paint. */
const THEME_SCRIPT = `try {
  const savedTheme = localStorage.getItem('theme');
  document.documentElement.dataset.theme =
    savedTheme === 'light' || savedTheme === 'dark'
      ? savedTheme
      : matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
} catch {}`;

/**
 * The document, rendered on the server only: the client hydrates `#app`. The
 * shell is outside the router, so the locale comes from the request URL. The
 * page `<head>` (title, description, hreflang, Open Graph) comes from the
 * routes, through `@solidjs/meta`, in `assets`.
 */
export default createHandler(
  () => (
    <StartServer
      document={({ assets, children, scripts }) => {
        const { pathname } = new URL(
          getRequestEvent()?.request.url ?? '/',
          'http://localhost'
        );
        const locale = getLocaleFromPath(pathname) ?? defaultLocale;

        return (
          <html lang={getLocaleLang(locale)} dir={getHTMLTextDir(locale)}>
            <head>
              <meta charset="utf-8" />
              <meta
                name="viewport"
                content="width=device-width, initial-scale=1"
              />
              <script innerHTML={THEME_SCRIPT} />
              <link
                rel="preload"
                href="/Geist-VariableFont_wght.woff2"
                as="font"
                type="font/woff2"
                crossorigin="anonymous"
              />
              <link rel="icon" type="image/x-icon" href="/favicon.ico" />
              <link
                rel="icon"
                type="image/png"
                sizes="16x16"
                href="/favicon-16x16.png"
              />
              <link
                rel="icon"
                type="image/png"
                sizes="32x32"
                href="/favicon-32x32.png"
              />
              <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
              <link
                rel="apple-touch-icon"
                sizes="180x180"
                href="/apple-touch-icon.png"
              />
              {assets}
            </head>
            <body>
              <div id="app">{children}</div>
              {scripts}
            </body>
          </html>
        );
      }}
    />
  ),
  // Wait for every dictionary and Suspense boundary: the HTML is complete
  // without JavaScript, for crawlers and AI agents
  { mode: 'async' }
);
