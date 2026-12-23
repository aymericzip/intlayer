import { getIntlayer, type LocalesValues } from 'intlayer';

/**
 * Localized content for a loader. React Router keeps the modules of the
 * `.server` folder out of the browser bundle.
 */
export const getServerContent = (locale: LocalesValues, request: Request) => {
  const { title, description, localeLabel, acceptLanguageLabel } = getIntlayer(
    'server-content',
    locale
  );

  return {
    title,
    description,
    facts: [
      { label: localeLabel, value: locale },
      {
        label: acceptLanguageLabel,
        value: request.headers.get('Accept-Language') ?? '-',
      },
    ],
  };
};

/** What the loader sends to the page. */
export type ServerContent = ReturnType<typeof getServerContent>;
