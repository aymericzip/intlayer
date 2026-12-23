import { ReactQueryProvider } from '@intlayer/design-system/providers';
import { Toaster } from '@intlayer/design-system/toaster';
import { getGoogleAnalyticsHeadScripts } from '@intlayer/design-system/utils';
import type { QueryClient } from '@tanstack/react-query';
import {
  createRootRouteWithContext,
  getRouteApi,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import { defaultLocale, getHTMLTextDir, validatePrefix } from 'intlayer';
import { IntlayerProvider } from 'react-intlayer';
import { BackgroundLayout } from '#/components/BackgroundLayout';
import { ErrorComponent } from '#/components/ErrorComponent';
import { Footer } from '#/components/Footer';
import Header from '#/components/Header';
import { IntlayerMarkdownProvider } from '#/components/IntlayerMarkdownProvider';
import { ThemeProvider } from '#/components/ThemeProvider';
import PostHogProvider from '#/integrations/posthog/provider';
import {
  getOgImageUrl,
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
} from '#/lib/site';
import { getRootStructuredDataScripts } from '#/utils/structuredData';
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
  head: async () => {
    const structuredDataScripts = await getRootStructuredDataScripts();

    return {
      meta: [
        {
          charSet: 'utf-8',
        },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        { title: SITE_TITLE },
        { name: 'description', content: SITE_DESCRIPTION },
        { name: 'application-name', content: SITE_TITLE },
        { name: 'robots', content: 'index, follow' },
        { property: 'og:site_name', content: 'Intlayer' },
        { property: 'og:type', content: 'website' },
        {
          property: 'og:image',
          content: getOgImageUrl(),
        },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@Intlayer183096' },
        { name: 'twitter:creator', content: '@aymericzip' },
        {
          name: 'twitter:image',
          content: getOgImageUrl(),
        },
      ],
      links: [
        {
          rel: 'stylesheet',
          href: appCss,
        },
        { rel: 'icon', type: 'image/x-icon', href: `${SITE_URL}/favicon.ico` },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '16x16',
          href: `${SITE_URL}/favicon-16x16.png`,
        },
        {
          rel: 'icon',
          type: 'image/png',
          sizes: '32x32',
          href: `${SITE_URL}/favicon-32x32.png`,
        },
        { rel: 'icon', type: 'image/svg+xml', href: `${SITE_URL}/favicon.svg` },
        {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: `${SITE_URL}/apple-touch-icon.png`,
        },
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
        {/* Preconnect and DNS Prefetch for Google Analytics */}
        <link
          rel="preconnect"
          href="https://www.googletagmanager.com"
          crossOrigin=""
        />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
        <HeadContent />
      </head>
      <body className="relative flex min-h-screen flex-col overflow-x-clip scroll-smooth bg-background leading-8 text-text transition md:flex">
        <IntlayerProvider defaultLocale={locale}>
          <Toaster />
          <ThemeProvider>
            <IntlayerMarkdownProvider>
              <PostHogProvider>
                <ReactQueryProvider client={queryClient}>
                  <BackgroundLayout>
                    <Header />
                    {children}
                    <Footer />
                  </BackgroundLayout>
                </ReactQueryProvider>
              </PostHogProvider>
            </IntlayerMarkdownProvider>
          </ThemeProvider>
        </IntlayerProvider>
        <Scripts />
      </body>
    </html>
  );
}
