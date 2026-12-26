import { relative } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { colorizeKey, getAppLogger } from '@intlayer/config/logger';
import {
  extractErrorMessage,
  hasDeclarationExtension,
  normalizePath,
} from '@intlayer/config/utils';
import { mergeDictionaries } from '@intlayer/core/dictionaryManipulator';
import {
  getMultilingualDictionary,
  getPerLocaleDictionary,
} from '@intlayer/core/plugins';
import {
  type DictionaryStatus,
  writeContentDeclaration,
} from '@intlayer/engine/build';
import { getTranslationFiles } from '@intlayer/engine/contentRules';
import { isEmptyContent, omitMissingContent } from '@intlayer/engine/utils';
import type { Locale } from '@intlayer/types/allLocales';
import type { IntlayerConfig } from '@intlayer/types/config';
import type { Dictionary } from '@intlayer/types/dictionary';

type WriteResult = { status: DictionaryStatus; path: string };

const isSameVariant = (
  dictionary: Dictionary,
  otherDictionary: Dictionary
): boolean =>
  // The CMS answers `null` for an unset field
  isDeepStrictEqual(
    [dictionary.variant ?? null, dictionary.item ?? null],
    [otherDictionary.variant ?? null, otherDictionary.item ?? null]
  );

/**
 * CMS record of a local declaration: the one with its id, else the one pushed
 * from its file. Message files hold no id. Without any, the record of the
 * same locale that no other file declares.
 */
const findDistantDictionary = (
  localDictionary: Dictionary,
  distantDictionaries: Dictionary[],
  localDictionaries: Dictionary[]
): Dictionary | undefined => {
  const candidates = distantDictionaries.filter(
    (dictionary) =>
      isSameVariant(dictionary, localDictionary) &&
      (dictionary.locale ?? undefined) === localDictionary.locale
  );

  return (
    distantDictionaries.find(
      ({ id }) => id !== undefined && id === localDictionary.id
    ) ??
    candidates.find(({ filePath }) => filePath === localDictionary.filePath) ??
    candidates.find(
      ({ filePath }) =>
        !localDictionaries.some(
          (otherDictionary) =>
            otherDictionary !== localDictionary &&
            otherDictionary.filePath === filePath
        )
    )
  );
};

/**
 * Content of a locale in the CMS: the one of its own record, completed with
 * the translations the other records hold.
 *
 * @returns `undefined` when the CMS has nothing in this locale.
 */
const getLocaleContent = (
  locale: Locale,
  ownDictionary: Dictionary | undefined,
  distantDictionaries: Dictionary[]
): Dictionary['content'] | undefined => {
  const contents = [
    ownDictionary,
    ...distantDictionaries.filter(
      (dictionary) =>
        dictionary !== ownDictionary && dictionary.locale !== locale
    ),
  ].flatMap((dictionary): Dictionary[] => {
    if (!dictionary) return [];

    // Out of its nodes, a record with a locale only speaks for this locale
    const content = omitMissingContent(
      getPerLocaleDictionary(getMultilingualDictionary(dictionary), locale)
        .content
    );

    return isEmptyContent(content)
      ? []
      : [{ key: dictionary.key, locale, content } as Dictionary];
  });

  if (contents.length <= 1) return contents[0]?.content;

  // Merged as translations, for the first value of an array to win too
  return getPerLocaleDictionary(
    mergeDictionaries(contents.map(getMultilingualDictionary)),
    locale
  ).content;
};

/**
 * Writes the CMS records of a key to the `hybrid` files that declare it: each
 * one in its own format, with the content of its own locale and variant.
 *
 * @param distantDictionaries - Every CMS record sharing the key.
 * @param localDictionaries - Every local declaration of the key.
 * @throws When no record matches the local declarations.
 */
export const writePulledDictionary = async (
  distantDictionaries: Dictionary[],
  localDictionaries: Dictionary[],
  configuration: IntlayerConfig,
  options?: { newDictionariesPath?: string }
): Promise<WriteResult> => {
  const { locales, defaultLocale } = configuration.internationalization;
  const hybridDictionaries = localDictionaries.filter(
    ({ location }) => location === 'hybrid'
  );

  const write = (
    dictionary: Dictionary,
    { filePath, localId }: Pick<Dictionary, 'filePath' | 'localId'>
  ): Promise<WriteResult> =>
    writeContentDeclaration(
      { ...dictionary, location: 'hybrid', filePath, localId },
      configuration,
      options
    );

  const writeDeclaration = async (
    localDictionary: Dictionary
  ): Promise<WriteResult[]> => {
    const { locale } = localDictionary;
    const siblings = distantDictionaries.filter((dictionary) =>
      isSameVariant(dictionary, localDictionary)
    );
    const ownDictionary = findDistantDictionary(
      localDictionary,
      distantDictionaries,
      hybridDictionaries
    );

    if (!locale) {
      return ownDictionary ? [await write(ownDictionary, localDictionary)] : [];
    }

    const content = getLocaleContent(locale as Locale, ownDictionary, siblings);
    const source =
      ownDictionary ?? siblings.find((dictionary) => !dictionary.locale);

    if (content === undefined) return [];

    return [
      await write(
        { ...source, key: localDictionary.key, locale, content },
        localDictionary
      ),
    ];
  };

  /** Translations made in the CMS, in a locale that has no file yet. */
  const writeNewLocales = async (): Promise<WriteResult[]> => {
    const messageDictionaries = hybridDictionaries.filter(
      ({ locale, filePath }) =>
        locale &&
        !hasDeclarationExtension(filePath ?? '', configuration.content?.rules)
    );
    const mainDictionary =
      messageDictionaries.find(({ locale }) => locale === defaultLocale) ??
      messageDictionaries[0];

    if (!mainDictionary) return [];

    const newContents = (locales as Locale[]).flatMap((locale) => {
      const isDeclared = hybridDictionaries.some(
        (dictionary) => dictionary.locale === locale
      );
      const content = isDeclared
        ? undefined
        : getLocaleContent(
            locale,
            distantDictionaries.find(
              (dictionary) => dictionary.locale === locale
            ),
            distantDictionaries
          );

      return content === undefined ? [] : [{ locale, content }];
    });

    const results = await Promise.all(
      newContents.map(async ({ locale, content }) => {
        const { key } = mainDictionary;

        try {
          const [file] = await getTranslationFiles(
            mainDictionary,
            [locale],
            configuration
          );

          if (!file?.isPerLocale) return [];

          const filePath = normalizePath(
            relative(configuration.system.baseDir, file.filePath)
          );

          return [
            await write(
              { key, locale, content },
              { filePath, localId: `${key}::local::${filePath}` }
            ),
          ];
        } catch (error) {
          // The other locales are pulled: only this one has no file to go to
          getAppLogger(configuration)(
            `The ${locale} content of ${colorizeKey(key)} is not pulled: ${extractErrorMessage(error)}`,
            { level: 'warn' }
          );

          return [];
        }
      })
    );

    return results.flat();
  };

  const results = [
    ...(await Promise.all(hybridDictionaries.map(writeDeclaration))).flat(),
    ...(await writeNewLocales()),
  ];
  const [firstResult] = results;

  if (!firstResult) {
    throw new Error('its records in the CMS match no local declaration');
  }

  return results.find(({ status }) => status !== 'up-to-date') ?? firstResult;
};
