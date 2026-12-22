import {
  createRootRoute,
  getRouteApi,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import {
  defaultLocale,
  getHTMLTextDir,
  getLocaleLang,
  validatePrefix,
} from 'intlayer';
import type { ReactNode } from 'react';
import { IntlayerProvider } from 'react-intlayer';
import { ThemeScript } from '../components/layout/ThemeScript';
import appCss from '../styles.css?url';

const localeRoute = getRouteApi('/{-$locale}');

/**
 * The document, rendered on the server. The locale of the URL sets `lang` and
 * `dir` in the first HTML, and goes to `IntlayerProvider` for the whole page.
 */
const RootDocument = ({ children }: { children: ReactNode }): ReactNode => {
  const { localePrefix } = validatePrefix(localeRoute.useParams().locale);
  const locale = localePrefix ?? defaultLocale;

  return (
    // The theme script sets `data-theme` before React hydrates `<html>`
    <html
      lang={getLocaleLang(locale)}
      dir={getHTMLTextDir(locale)}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
        <HeadContent />
      </head>
      <body>
        <IntlayerProvider locale={locale}>{children}</IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
};

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      {
        rel: 'preload',
        href: '/Geist-VariableFont_wght.woff2',
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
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
  }),
  shellComponent: RootDocument,
});
