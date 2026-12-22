import { getIntlayer, type LocalesValues } from 'intlayer';
import type { HeadTag } from './headTags';

/**
 * `<head>` of the 404 page: localized title and description, and `noindex`.
 * No canonical, `hreflang` or Open Graph: a missing page has no URL to share.
 */
export const getNotFoundHead = (locale: LocalesValues): HeadTag[] => {
  const { title, description } = getIntlayer('not-found', locale);
  const { metadata } = getIntlayer('showcase', locale);

  return [
    { tag: 'title', text: `${title} · ${metadata.title}` },
    { tag: 'meta', attributes: { name: 'description', content: description } },
    { tag: 'meta', attributes: { name: 'robots', content: 'noindex' } },
  ];
};
