import type { Dictionary } from '@intlayer/types';
import type { Locale } from '@intlayer/types/allLocales';
import { collectContentTexts } from './contentTexts';

/** A field of a dictionary, as listed under the active file. */
export type ContentField = {
  fieldPath: string[];
  /** Text in the default locale, else in the first one declared. */
  text: string;
  /** Locales the field lacks; none when it is not translated. */
  missingLocales: Locale[];
  /** Declaring file, relative to the project; `undefined` when remote. */
  filePath: string | undefined;
};

/** The text fields declared under a dictionary key, in declaration order. */
export const collectContentFields = (
  dictionaries: Pick<Dictionary, 'content' | 'locale' | 'filePath'>[],
  locales: Locale[],
  defaultLocale: Locale
): ContentField[] => {
  const textsByField = new Map<
    string,
    {
      fieldPath: string[];
      filePath: string | undefined;
      textByLocale: Map<string | undefined, string>;
    }
  >();

  for (const dictionary of dictionaries) {
    for (const { fieldPath, locale, text } of collectContentTexts(dictionary)) {
      const fieldKey = JSON.stringify(fieldPath);
      const field = textsByField.get(fieldKey) ?? {
        fieldPath,
        filePath: dictionary.filePath,
        textByLocale: new Map<string | undefined, string>(),
      };

      if (!field.textByLocale.has(locale)) field.textByLocale.set(locale, text);

      textsByField.set(fieldKey, field);
    }
  }

  return [...textsByField.values()].map(
    ({ fieldPath, filePath, textByLocale }) => ({
      fieldPath,
      filePath,
      text:
        textByLocale.get(defaultLocale) ?? [...textByLocale.values()][0] ?? '',
      missingLocales: textByLocale.has(undefined)
        ? []
        : locales.filter((locale) => !textByLocale.has(locale)),
    })
  );
};
