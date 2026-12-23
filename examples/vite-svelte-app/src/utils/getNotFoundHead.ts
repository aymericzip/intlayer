import { getIntlayer, type LocalesValues } from 'intlayer';

/** Localized `<head>` data of the 404 page, for one locale. */
export type NotFoundHead = {
  title: string;
  description: string;
};

/**
 * Title and description of the 404 page in the given locale. The page has no
 * canonical, `hreflang` or Open Graph: a missing page has no URL to share.
 */
export const getNotFoundHead = (locale: LocalesValues): NotFoundHead => {
  const { title, description } = getIntlayer('not-found', locale);
  const { metadata } = getIntlayer('showcase', locale);

  return { title: `${title} · ${metadata.title}`, description };
};
