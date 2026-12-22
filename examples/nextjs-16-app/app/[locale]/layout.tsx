import { defaultLocale } from 'intlayer';
import type { Metadata } from 'next';
import { IntlayerProvider, type NextLayoutIntlayer } from 'next-intlayer';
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
 * Root layout. `IntlayerProvider` gives the locale of the URL to the Server
 * Components and to the Client Components below it.
 */
const LocaleLayout: NextLayoutIntlayer = async ({ children, params }) => {
  const { locale = defaultLocale } = await params;

  return (
    <Document locale={locale}>
      <IntlayerProvider locale={locale}>
        <ShowcaseMarkdownProvider>{children}</ShowcaseMarkdownProvider>
      </IntlayerProvider>
    </Document>
  );
};

export default LocaleLayout;
