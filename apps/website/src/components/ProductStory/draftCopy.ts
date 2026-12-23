import { type LocalesValues, locales, t } from 'intlayer';

type DraftCopy = { en: string; fr: string };

/** Draft text: every locale but French falls back to English until translated. */
export const draft = ({ en, fr }: DraftCopy) =>
  t<string>(
    Object.fromEntries(
      locales.map((locale) => [locale, locale === 'fr' ? fr : en])
    ) as Record<LocalesValues, string>
  );
