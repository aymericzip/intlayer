import { Loader } from '@intlayer/design-system/loader';
import { ReactQueryProvider } from '@intlayer/design-system/providers';
import { WellKnown_AiCatalog_Path } from '@intlayer/design-system/routes';
import { Toaster } from '@intlayer/design-system/toaster';
import { getGoogleAnalyticsHeadScripts } from '@intlayer/design-system/utils';
import { getOriginTrialMeta } from '@intlayer/design-system/webmcp';
import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import { defaultLocale, getHTMLTextDir, validatePrefix } from 'intlayer';
import { Suspense } from 'react';
import { IntlayerProvider } from 'react-intlayer';
import { AnimatePresenceProvider } from '#/providers/AnimatePresenceProvider';
import { IntlayerMarkdownProvider } from '#/providers/IntlayerMarkdownProvider';
import { PostHogProvider } from '#/providers/PostHogProvider';
import { ThemeProvider, ThemeScript } from '#/providers/ThemeProvider';
import { ErrorComponent } from '#components/ErrorComponent';
import { ServiceWorkerSubscriber } from '#components/ServiceWorker/ServiceWorkerSubscriber';
import { WebMCPTools } from '#components/WebMCP';
import { sessionQueryOptions } from '#utils/auth.tsx';
import { IS_SELF_HOSTED } from '#utils/selfHosted';
import { getRootStructuredDataScripts } from '#utils/structuredData';
import appCss from '#/styles.css?url';

const localeRoute = getRouteApi('/{-$locale}');

/**
 * Deferred GA4 tag; empty when `VITE_GOOGLE_ANALYTICS_ID` is unset (local dev,
 * previews).
 */
const googleAnalyticsScripts = getGoogleAnalyticsHeadScripts(
  import.meta.env.VITE_GOOGLE_ANALYTICS_ID
);

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  errorComponent: ErrorComponent,
  loader: async ({ context: { queryClient } }) => {
    const [, structuredDataScripts] = await Promise.all([
      queryClient.query(sessionQueryOptions),
      getRootStructuredDataScripts(),
    ]);

    return { structuredDataScripts };
  },
  head: ({ loaderData }) => {
    const structuredDataScripts = loaderData?.structuredDataScripts ?? [];

    return {
      title: 'Intlayer Studio',
      meta: [
        { charSet: 'utf-8' },
        ...getOriginTrialMeta(import.meta.env.VITE_WEBMCP_ORIGIN_TRIAL_TOKEN),
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Manage translations and databases, and track project analytics in Intlayer Studio.',
        },
        { name: 'application-name', content: 'Intlayer Studio' },
        { name: 'robots', content: 'index, follow' },
        { property: 'og:site_name', content: 'Intlayer Studio' },
        { property: 'og:type', content: 'website' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@Intlayer183096' },
        { name: 'twitter:creator', content: '@aymericzip' },
        { name: 'author', content: 'Intlayer' },
        { name: 'author', content: 'Aymeric PINEAU' },
        { name: 'creator', content: 'Aymeric PINEAU' },
        { name: 'publisher', content: 'Intlayer' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: 'Intlayer Studio' },
        {
          name: 'apple-mobile-web-app-status-bar-style',
          content: 'black-translucent',
        },
        {
          name: 'format-detection',
          content: 'telephone=yes, date=yes, email=yes, address=yes',
        },
        {
          name: 'theme-color',
          content: '#FFFFFF',
          media: '(prefers-color-scheme: light)',
        },
        {
          name: 'theme-color',
          content: '#000000',
          media: '(prefers-color-scheme: dark)',
        },
        { name: 'color-scheme', content: 'light dark' },
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        ...(IS_SELF_HOSTED
          ? []
          : [
              {
                rel: 'ai-catalog',
                type: 'application/ai-catalog+json',
                href: WellKnown_AiCatalog_Path,
              },
            ]),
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
        ...(import.meta.env.VITE_POSTHOG_HOST
          ? [
              {
                rel: 'preconnect',
                href: import.meta.env.VITE_POSTHOG_HOST,
              },
            ]
          : []),
        ...(import.meta.env.VITE_BACKEND_URL
          ? [
              {
                rel: 'preconnect',
                href: import.meta.env.VITE_BACKEND_URL,
              },
            ]
          : []),
      ],
      scripts: [...structuredDataScripts, ...googleAnalyticsScripts],
    };
  },
  shellComponent: RootDocument,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  // An unknown first segment (`/concept`) is not a locale: its 404 page uses
  // the default one
  const { localePrefix } = validatePrefix(localeRoute.useParams().locale);
  const locale = localePrefix ?? defaultLocale;
  const { queryClient } = Route.useRouteContext();

  return (
    <html dir={getHTMLTextDir(locale)} lang={locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
        <HeadContent />
      </head>
      <body className="relative flex size-full min-h-screen flex-col overflow-auto overflow-x-clip scroll-smooth leading-6 text-text transition md:flex">
        <IntlayerProvider defaultLocale={locale}>
          <PostHogProvider>
            <AnimatePresenceProvider>
              <ThemeProvider>
                <IntlayerMarkdownProvider>
                  <ReactQueryProvider client={queryClient}>
                    <Toaster />
                    <ServiceWorkerSubscriber />
                    <WebMCPTools />
                    <Suspense fallback={<Loader />}>{children}</Suspense>
                  </ReactQueryProvider>
                </IntlayerMarkdownProvider>
              </ThemeProvider>
            </AnimatePresenceProvider>
          </PostHogProvider>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
