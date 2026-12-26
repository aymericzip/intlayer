import { isDeepStrictEqual } from 'node:util';
import type { Locale } from '@intlayer/types/allLocales';
import type { ContentNode } from '@intlayer/types/dictionary';
import * as dictionaryService from '@services/dictionary.service';
import {
  getLastContent,
  getLocaleContent,
  mergeContents,
  mergeLocaleDictionaries,
  toMultilingualContent,
} from '@utils/localeDictionaries';
import type { Dictionary, DictionaryDocument } from '@/types/dictionary.types';

export type LocaleDictionaryUpdate = {
  dictionary: DictionaryDocument;
  status: 'ADDED' | 'UPDATED';
};

export type SaveLocaleTranslationsOptions = {
  /** Dictionary of the source language. */
  sourceDictionary: Dictionary;
  sourceLocale: Locale;
  targetLocales: Locale[];
  /** Translated content of each locale. */
  translations: Partial<Record<Locale, ContentNode>>;
  /** Multilingual content whose source changed, replacing its translations. */
  editedContent?: ContentNode;
  /** Whether the translations replace the existing ones. Default: `false`. */
  shouldOverwrite?: boolean;
};

/**
 * Saves the translations of a dictionary kept one per locale (JSON and PO
 * message files): each one in the dictionary of its locale, created when
 * missing. The source dictionary is never changed.
 *
 * @returns The dictionaries written.
 */
export const saveLocaleTranslations = async ({
  sourceDictionary,
  sourceLocale,
  targetLocales,
  translations,
  editedContent,
  shouldOverwrite = false,
}: SaveLocaleTranslationsOptions): Promise<LocaleDictionaryUpdate[]> => {
  // Read again: they may have changed during the translation
  const localeDictionaries =
    await dictionaryService.findLocaleDictionaries(sourceDictionary);
  const currentContent = mergeLocaleDictionaries(
    localeDictionaries,
    sourceLocale
  );
  const translatedContents = Object.entries(translations).flatMap(
    ([locale, content]) =>
      content ? [toMultilingualContent(content, locale as Locale)] : []
  );
  const updatedContent = mergeContents([
    ...(editedContent ? [editedContent] : []),
    ...(shouldOverwrite
      ? [...translatedContents, currentContent]
      : [currentContent, ...translatedContents]),
  ]);

  const updates: LocaleDictionaryUpdate[] = [];

  for (const locale of targetLocales) {
    if (locale === sourceLocale) continue;

    const content = getLocaleContent(updatedContent, locale);

    if (content === undefined) continue;

    const localeDictionary = localeDictionaries.find(
      (dictionary) => dictionary.locale === locale
    );

    if (!localeDictionary) {
      const { messageFile } = sourceDictionary;
      const filePath = messageFile?.localeFilePaths?.[locale];

      const dictionary = await dictionaryService.createDictionary({
        key: sourceDictionary.key,
        title: sourceDictionary.title,
        description: sourceDictionary.description,
        tags: sourceDictionary.tags,
        variant: sourceDictionary.variant,
        item: sourceDictionary.item,
        importMode: sourceDictionary.importMode,
        location: sourceDictionary.location,
        projectIds: sourceDictionary.projectIds.map(String),
        creatorId: sourceDictionary.creatorId,
        environmentId: sourceDictionary.environmentId,
        locale,
        ...(filePath && {
          filePath,
          messageFile: {
            ...messageFile,
            localeFilePaths: {
              ...messageFile.localeFilePaths,
              ...(sourceDictionary.filePath && {
                [sourceLocale]: sourceDictionary.filePath,
              }),
            },
          },
        }),
        content: new Map([['v1', { content }]]),
      });

      updates.push({ dictionary, status: 'ADDED' });
      continue;
    }

    if (isDeepStrictEqual(getLastContent(localeDictionary), content)) continue;

    const dictionary = await dictionaryService.updateDictionaryById(
      localeDictionary.id,
      {
        content: new Map(localeDictionary.content).set(
          dictionaryService.incrementVersion(localeDictionary),
          { content }
        ),
      }
    );

    updates.push({ dictionary, status: 'UPDATED' });
  }

  return updates;
};
