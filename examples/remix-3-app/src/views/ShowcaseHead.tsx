import {
  defaultLocale,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { useIntlayer, useLocale } from 'remix-intlayer';
import type { Handle } from 'remix/component';
import { SITE_URL } from '../utils/siteUrl';

/** Absolute URL of the page in a locale. */
const getPageUrl = (locale: LocalesValues): string =>
  getLocalizedUrl(`${SITE_URL}/`, locale);

/** Open Graph locale form: `en-GB` becomes `en_GB`. */
const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/**
 * Localized `<head>` tags of the showcase, rendered on the server for the
 * locale of the request: title, description, canonical URL, one `hreflang`
 * link per locale plus `x-default`, Open Graph and Twitter card. A client
 * navigation to another locale reconciles them with the new page.
 */
export const ShowcaseHead = (_handle: Handle) => () => {
  const { metadata, hero } = useIntlayer('showcase');
  const { locale } = useLocale();
  const pageUrl = getPageUrl(locale);

  return (
    <>
      <title>{metadata.title}</title>
      <meta name="description" content={hero.description} />
      <link rel="canonical" href={pageUrl} />
      {localeMap(({ locale: alternateLocale }) => (
        <link
          rel="alternate"
          hreflang={alternateLocale}
          href={getPageUrl(alternateLocale)}
        />
      ))}
      <link
        rel="alternate"
        hreflang="x-default"
        href={getPageUrl(defaultLocale)}
      />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Intlayer" />
      <meta property="og:title" content={metadata.title} />
      <meta property="og:description" content={hero.description} />
      <meta property="og:url" content={pageUrl} />
      <meta property="og:locale" content={toOpenGraphLocale(locale)} />
      {localeMap(({ locale: alternateLocale }) => alternateLocale)
        .filter((alternateLocale) => alternateLocale !== locale)
        .map((alternateLocale) => (
          <meta
            key={alternateLocale}
            property="og:locale:alternate"
            content={toOpenGraphLocale(alternateLocale)}
          />
        ))}
      <meta name="twitter:card" content="summary" />
    </>
  );
};
