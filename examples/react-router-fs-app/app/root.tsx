import { getHTMLTextDir, getLocaleFromPath, getLocaleLang } from 'intlayer';
import type { FC, PropsWithChildren } from 'react';
import { IntlayerProvider } from 'react-intlayer';
import { MarkdownProvider } from 'react-intlayer/markdown';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from 'react-router';
import type { Route } from './+types/root';
import { ThemeScript } from './components/layout/ThemeScript';
import { Callout } from './components/markdown/Callout';
import { ErrorPage } from './pages/ErrorPage';
import './app.css';

/** Components available to every Markdown node of the app (MDX). */
const markdownComponents = { Callout };

export const links: Route.LinksFunction = () => [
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
  { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
  {
    rel: 'preload',
    href: '/Geist-VariableFont_wght.woff2',
    as: 'font',
    type: 'font/woff2',
    crossOrigin: 'anonymous',
  },
];

/**
 * The document of every page, errors included. The URL gives the locale: the
 * server and the browser render the same `lang`, `dir` and content.
 */
export const Layout: FC<PropsWithChildren> = ({ children }) => {
  const { pathname } = useLocation();
  const locale = getLocaleFromPath(pathname);

  return (
    // The theme script sets `data-theme` before React hydrates `<html>`
    <html
      lang={getLocaleLang(locale)}
      dir={getHTMLTextDir(locale)}
      suppressHydrationWarning
    >
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <ThemeScript />
        <Meta />
        <Links />
      </head>
      <body>
        <IntlayerProvider locale={locale}>
          <MarkdownProvider components={markdownComponents}>
            {children}
          </MarkdownProvider>
        </IntlayerProvider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
};

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => (
  <ErrorPage error={error} />
);

export default Outlet;
