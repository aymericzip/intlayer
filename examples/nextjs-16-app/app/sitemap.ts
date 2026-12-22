import { defaultLocale, getMultilingualUrls, localeMap } from 'intlayer';
import type { MetadataRoute } from 'next';
import { getPageUrl, SITE_URL } from '../utils/siteUrl';

/** One entry per locale URL, each listing every alternate and `x-default`. */
const sitemap = (): MetadataRoute.Sitemap => {
  const languages = {
    ...getMultilingualUrls(`${SITE_URL}/`),
    'x-default': getPageUrl(defaultLocale),
  };

  return localeMap(({ locale }) => ({
    url: getPageUrl(locale),
    changeFrequency: 'monthly',
    priority: 1,
    alternates: { languages },
  }));
};

export default sitemap;
