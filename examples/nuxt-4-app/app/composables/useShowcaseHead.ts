import {
  defaultLocale,
  getHTMLTextDir,
  getIntlayer,
  getLocaleLang,
  getLocalizedUrl,
  type LocalesValues,
  localeMap,
} from 'intlayer';
import { computed } from 'vue';
import { useLocale } from 'vue-intlayer';
import { useHead, useRuntimeConfig, useSeoMeta } from '#imports';
import { toSiteUrl } from '#shared/utils/siteUrl';

/** Open Graph locale form: `en-GB` becomes `en_GB`. */
const toOpenGraphLocale = (locale: LocalesValues): string =>
  locale.replace('-', '_');

/**
 * Localized `<head>` of the showcase: `<html lang dir>`, title, description,
 * canonical URL, one `hreflang` link per locale plus `x-default`, Open Graph
 * and Twitter card. Rendered on the server (and in the pre-rendered pages),
 * then kept in step with the locale by Unhead after a client switch.
 */
export const useShowcaseHead = () => {
  const { locale } = useLocale();
  const siteUrl = toSiteUrl(useRuntimeConfig().public.siteUrl);

  /** Absolute URL of the page in a locale. */
  const getPageUrl = (pageLocale: LocalesValues): string =>
    getLocalizedUrl(`${siteUrl}/`, pageLocale);

  const pageUrl = computed(() => getPageUrl(locale.value));
  const pageText = computed(() => {
    const { metadata, hero } = getIntlayer('showcase', locale.value);

    return { title: metadata.title, description: hero.description };
  });

  useHead({
    htmlAttrs: {
      lang: () => getLocaleLang(locale.value),
      dir: () => getHTMLTextDir(locale.value),
    },
    // hreflang comes from the locale (`en-GB`), not from its language (`en`)
    link: () => [
      { rel: 'canonical', href: pageUrl.value },
      ...localeMap(({ locale: alternateLocale }) => ({
        rel: 'alternate' as const,
        hreflang: alternateLocale,
        href: getPageUrl(alternateLocale),
      })),
      {
        rel: 'alternate',
        hreflang: 'x-default',
        href: getPageUrl(defaultLocale),
      },
    ],
  });

  useSeoMeta({
    title: () => pageText.value.title,
    description: () => pageText.value.description,
    ogType: 'website',
    ogSiteName: 'Intlayer',
    ogTitle: () => pageText.value.title,
    ogDescription: () => pageText.value.description,
    ogUrl: () => pageUrl.value,
    ogLocale: () => toOpenGraphLocale(locale.value),
    // Unhead keeps every `og:locale:alternate`: it is an arrayable property
    ogLocaleAlternate: () =>
      localeMap(({ locale: alternateLocale }) => alternateLocale)
        .filter((alternateLocale) => alternateLocale !== locale.value)
        .map(toOpenGraphLocale),
    twitterCard: 'summary',
  });
};
