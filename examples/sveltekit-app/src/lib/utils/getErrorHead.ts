import { getIntlayer, type LocalesValues } from 'intlayer';

/** Localized `<head>` data of the error page, for one locale. */
export type ErrorHead = {
  title: string;
  description: string;
};

/**
 * Title and description of the error page in the given locale: the 404 copy
 * for a missing page, a generic one for any other status. The page has no
 * canonical, `hreflang` or Open Graph: a missing page has no URL to share.
 */
export const getErrorHead = (
  locale: LocalesValues,
  status: number
): ErrorHead => {
  const { title, description, errorTitle, errorDescription } = getIntlayer(
    'not-found',
    locale
  );
  const { metadata } = getIntlayer('showcase', locale);
  const isNotFound = status === 404;

  return {
    title: `${isNotFound ? title : errorTitle} · ${metadata.title}`,
    description: isNotFound ? description : errorDescription,
  };
};
