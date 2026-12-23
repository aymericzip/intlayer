import { localeMap } from 'intlayer';
import type { FC } from 'react';
import { useLocale } from 'react-intlayer';
import { getOpenGraphLocale } from '../../utils/getShowcaseHead';

/**
 * One `og:locale:alternate` tag per other locale. React moves them to
 * `<head>`: the `head` of a route keeps a single tag per `property`.
 */
export const OpenGraphAlternateLocales: FC = () => {
  const { locale: currentLocale } = useLocale();

  return localeMap(({ locale }) => locale)
    .filter((locale) => locale !== currentLocale)
    .map((locale) => (
      <meta
        key={locale}
        property="og:locale:alternate"
        content={getOpenGraphLocale(locale)}
      />
    ));
};
