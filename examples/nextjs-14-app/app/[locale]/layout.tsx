import { defaultLocale, locales } from 'intlayer';
import type { Metadata } from 'next';
import { IntlayerProvider, type Next14LayoutIntlayer } from 'next-intlayer';
import { notFound } from 'next/navigation';
import { Document } from '../../components/layout/Document';
import { ShowcaseMarkdownProvider } from '../../components/markdown/ShowcaseMarkdownProvider';
import { SITE_URL } from '../../utils/siteUrl';

/** One static page per locale, written at build time. */
export { generateStaticParams } from 'next-intlayer';

/** Any other first segment is a 404, not a page rendered on demand. */
export const dynamicParams = false;

/**
 * Base of the relative URLs of the metadata. The tags of the page itself
 * (title, canonical, `hreflang`, Open Graph) live in `page.tsx`.
 */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
};

/**
 * Layout of the locale, which renders `<html>`. `IntlayerProvider` gives the
 * locale of the URL to the Server Components and to the Client Components
 * below it.
 */
const LocaleLayout: Next14LayoutIntlayer = ({
  children,
  params: { locale = defaultLocale },
}) => {
  // Next.js 14 ignores `dynamicParams` once `not-found.tsx` reads the request,
  // so validate the segment even on paths outside the middleware matcher.
  if (!locales.some((configuredLocale) => configuredLocale === locale)) {
    notFound();
  }

  return (
    <Document locale={locale}>
      <IntlayerProvider locale={locale}>
        <ShowcaseMarkdownProvider>{children}</ShowcaseMarkdownProvider>
      </IntlayerProvider>
    </Document>
  );
};

export default LocaleLayout;
