import { useHead } from '@solidjs/web';
import { localeMap } from 'intlayer';
import { useLocale } from 'solid-intlayer';
import { getOpenGraphLocale } from '../../utils/getShowcaseHead';

/**
 * One `og:locale:alternate` tag per other locale, given to Solid's head
 * registry with their own `key`: the `head` of a route keeps a single tag per
 * `property`. Server-rendered, and updated after a locale switch.
 */
export const OpenGraphAlternateLocales = () => {
  const { locale: currentLocale } = useLocale();

  useHead(() =>
    localeMap(({ locale }) => locale)
      .filter((locale) => locale !== currentLocale())
      .map((locale) => ({
        tag: 'meta' as const,
        key: `og:locale:alternate:${locale}`,
        props: {
          property: 'og:locale:alternate',
          content: getOpenGraphLocale(locale),
        },
      }))
  );

  return null;
};
