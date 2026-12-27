import {
  Website_Doc_ChromeExtension_Path,
  Website_Home,
  Website_Scanner,
} from '@intlayer/design-system/routes';
import { buildSoftwareFeaturePageJsonLd } from '@intlayer/design-system/structured-data';
import { createFileRoute } from '@tanstack/react-router';
import { defaultLocale, getIntlayer } from 'intlayer';
import { useIntlayer } from 'react-intlayer';
import { BackgroundLayout } from '~/components/BackgroundLayout';
import { Link } from '~/components/Link/Link';
import { LocalizationAnalyzer } from '~/components/ScannerPage';
import { PageLayout } from '~/layouts/PageLayout';
import { getAbsoluteUrl, getHreflangLinks } from '~/utils/seo';
import {
  getSiteStructuredData,
  getSiteStructuredDataScripts,
  getSoftwareStructuredData,
} from '~/utils/structuredData';

export const Route = createFileRoute('/{-$locale}/i18n-seo-scanner')({
  loader: async ({ params }) => {
    const { locale = defaultLocale } = params;

    const [
      metadata,
      siteStructuredData,
      softwareStructuredData,
      scannerContent,
    ] = await Promise.all([
      getIntlayer('i18n-SEO-scanner', locale),
      getSiteStructuredData({ data: locale }),
      getSoftwareStructuredData({ data: locale }),
      getIntlayer('scanner-software-structured-data', locale),
    ]);

    return {
      metadata,
      siteStructuredData,
      softwareStructuredData,
      scannerContent,
    };
  },
  staleTime: Infinity,
  head: ({ params, loaderData }) => {
    if (!loaderData) return {};

    const { locale = defaultLocale } = params;
    const path = Website_Scanner;
    const {
      metadata,
      siteStructuredData,
      softwareStructuredData,
      scannerContent,
    } = loaderData;
    const { title, description, keywords } = metadata;

    return {
      meta: [
        { title },
        { name: 'description', content: description },
        {
          name: 'keywords',
          content: Array.isArray(keywords)
            ? keywords.join(', ')
            : keywords || '',
        },
        { property: 'og:url', content: getAbsoluteUrl(path, locale) },
        { property: 'og:title', content: title },
        { property: 'og:description', content: description },
      ],
      links: [
        { rel: 'canonical', href: getAbsoluteUrl(path, locale) },
        ...getHreflangLinks(path),
      ],
      scripts: [
        ...getSiteStructuredDataScripts(siteStructuredData),
        {
          type: 'application/ld+json',
          children: JSON.stringify(
            buildSoftwareFeaturePageJsonLd({
              name: 'Intlayer I18n SEO Scanner',
              url: `${Website_Home}/i18n-seo-scanner`,
              description: String(scannerContent.description),
              keywords: softwareStructuredData.content.keywords,
              audienceType: softwareStructuredData.content.audienceType,
              applicationUrl: Website_Home,
            })
          ),
        },
      ],
    };
  },
  component: AuditPageRoute,
});

function AuditContent() {
  const { heading, subheading, chromeExtension } = useIntlayer('audit-page');

  return (
    <div className="relative isolate flex size-full flex-1 flex-col items-center overflow-x-clip px-4 pt-16 pb-20 md:px-10 md:pt-24">
      <BackgroundLayout />
      <h1 className="max-w-4xl text-center text-5xl leading-[1.02] font-medium text-balance [word-break:auto-phrase] text-foreground md:text-7xl">
        {heading}
      </h1>
      <p className="mt-6 max-w-2xl text-center text-lg leading-relaxed text-balance text-muted-foreground md:text-xl">
        {subheading}
      </p>
      <LocalizationAnalyzer />
      <Link
        to={Website_Doc_ChromeExtension_Path}
        signal="chrome_extension_click"
        label={chromeExtension.label.value}
        color="neutral"
        className="mt-12 text-center text-sm"
      >
        {chromeExtension.text}
      </Link>
    </div>
  );
}

function AuditPageRoute() {
  return (
    <PageLayout>
      <AuditContent />
    </PageLayout>
  );
}
