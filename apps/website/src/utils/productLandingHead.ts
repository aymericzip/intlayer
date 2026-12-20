import { Website_Home } from '@intlayer/design-system/routes';
import { buildSoftwareFeaturePageJsonLd } from '@intlayer/design-system/structured-data';
import type { LocalesValues } from 'intlayer';
import { getAbsoluteUrl, getHreflangLinks } from '~/utils/seo';
import {
  getSiteStructuredDataScripts,
  type SiteStructuredData,
  type SoftwareStructuredData,
} from '~/utils/structuredData';

/** SEO fields of a `*-metadata` dictionary, as returned by `getIntlayer`. */
export type ProductLandingMetadata = {
  title: string;
  description: string;
  keywords: string[] | string;
};

type BuildProductLandingHeadParams = {
  /** Product name used in the structured data, like "Intlayer Database". */
  name: string;
  /** Path of the page without locale prefix. */
  path: string;
  /** Absolute URL of the page in the default locale. */
  url: string;
  locale: LocalesValues;
  metadata: ProductLandingMetadata;
  siteStructuredData: SiteStructuredData;
  softwareStructuredData: SoftwareStructuredData;
};

/**
 * Builds the `head` of a product landing page: meta tags, canonical and
 * hreflang links, and a `WebPage` JSON-LD node referencing the Intlayer
 * application.
 */
export const buildProductLandingHead = ({
  name,
  path,
  url,
  locale,
  metadata,
  siteStructuredData,
  softwareStructuredData,
}: BuildProductLandingHeadParams) => {
  const { title, description, keywords } = metadata;
  const pageUrl = getAbsoluteUrl(path, locale);

  return {
    meta: [
      { title },
      { name: 'description', content: description },
      {
        name: 'keywords',
        content: Array.isArray(keywords) ? keywords.join(', ') : keywords,
      },
      { property: 'og:url', content: pageUrl },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
    ],
    links: [{ rel: 'canonical', href: pageUrl }, ...getHreflangLinks(path)],
    scripts: [
      ...getSiteStructuredDataScripts(siteStructuredData),
      {
        type: 'application/ld+json',
        children: JSON.stringify(
          buildSoftwareFeaturePageJsonLd({
            name,
            url,
            description,
            keywords: softwareStructuredData.content.keywords,
            audienceType: softwareStructuredData.content.audienceType,
            applicationUrl: Website_Home,
          })
        ),
      },
    ],
  };
};
