import {
  getHTMLTextDir,
  getIntlayer,
  getLocaleLang,
  type LocalesValues,
} from 'intlayer';
import type { ShowcaseHead } from './getShowcaseHead';

/**
 * Localized `<head>` of the 404 page: title, description and `noindex`. No
 * canonical, `hreflang` or Open Graph: a missing page has no URL to share.
 */
export const getNotFoundHead = (locale: LocalesValues): ShowcaseHead => {
  const { title, description } = getIntlayer('not-found', locale);
  const { metadata } = getIntlayer('showcase', locale);

  return {
    lang: getLocaleLang(locale),
    dir: getHTMLTextDir(locale),
    title: `${title} · ${metadata.title}`,
    tags: [
      {
        tagName: 'meta',
        attributes: { name: 'description', content: description },
      },
      { tagName: 'meta', attributes: { name: 'robots', content: 'noindex' } },
    ],
  };
};
