import {
  createRootRoute,
  getRouteApi,
  HeadContent,
  Scripts,
} from '@tanstack/solid-router';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleLang,
  validatePrefix,
} from 'intlayer';
import { IntlayerProvider } from 'solid-intlayer';
import { createEffect, type ParentComponent } from 'solid-js';
import { THEME_SCRIPT } from '../components/layout/themeScript';
import appCss from '../styles.css?url';

const localeRoute = getRouteApi('/{-$locale}');

/**
 * The document, rendered on the server. The locale of the URL sets `lang` and
 * `dir` in the first HTML, and goes to `IntlayerProvider` for the whole page.
 * `HeadContent` renders the tags of every route `head()`, and Solid's
 * hydration script.
 */
const RootDocument: ParentComponent = (props) => {
  const params = localeRoute.useParams();
  const locale = () =>
    validatePrefix(params().locale).localePrefix ?? defaultLocale;

  // Solid does not hydrate the attributes of `<html>`: a client locale switch
  // sets them here
  createEffect(locale, (currentLocale) => {
    document.documentElement.setAttribute('lang', getLocaleLang(currentLocale));
    document.documentElement.setAttribute('dir', getHTMLTextDir(currentLocale));
  });

  return (
    <html lang={getLocaleLang(locale())} dir={getHTMLTextDir(locale())}>
      <head>
        <meta charset="utf-8" />
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale()}>{props.children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'preload',
        href: '/Geist-VariableFont_wght.woff2',
        as: 'font',
        type: 'font/woff2',
        crossorigin: 'anonymous',
      },
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '16x16',
        href: '/favicon-16x16.png',
      },
      {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: '/favicon-32x32.png',
      },
      { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
      {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: '/apple-touch-icon.png',
      },
    ],
    // Sets `data-theme` before the first paint
    scripts: [{ children: THEME_SCRIPT }],
  }),
  shellComponent: RootDocument,
});
