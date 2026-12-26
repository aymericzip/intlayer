import { mergeDictionaries } from '@intlayer/core/dictionaryManipulator';
import {
  getMultilingualDictionary,
  getPerLocaleDictionary,
} from '@intlayer/core/plugins';
import { omitMissingContent } from '@intlayer/engine/contentDeclaration';
import type { Locale } from '@intlayer/types/allLocales';
import type {
  ContentNode,
  Dictionary as DictionaryCore,
} from '@intlayer/types/dictionary';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { Dictionary } from '@/types/dictionary.types';

/** Content of the last version of a dictionary. */
export const getLastContent = (
  dictionary: Pick<Dictionary, 'content'>
): ContentNode | undefined =>
  [...(dictionary.content?.values() ?? [])].at(-1)?.content;

/**
 * Turns the texts of a dictionary kept in one locale into translations. The
 * content of the other dictionaries is returned as is.
 */
export const toMultilingualContent = <Content extends ContentNode | undefined>(
  content: Content,
  locale: LocalesValues | undefined
): Content =>
  locale && content
    ? (getMultilingualDictionary({
        key: '',
        locale,
        content,
      } as DictionaryCore).content as Content)
    : content;

/** Merges multilingual contents, the first ones taking precedence. */
export const mergeContents = (contents: ContentNode[]): ContentNode =>
  mergeDictionaries(
    contents.map((content) => ({ key: '', content }) as DictionaryCore)
  ).content as ContentNode;

/**
 * Gathers the dictionaries of a key kept one per locale in a multilingual
 * content. Each locale is read from its own dictionary first.
 */
export const mergeLocaleDictionaries = (
  dictionaries: Pick<Dictionary, 'content' | 'locale'>[],
  sourceLocale: Locale
): ContentNode =>
  mergeContents(
    dictionaries
      // The source one may hold older translations of the others
      .toSorted(
        (first, second) =>
          Number(first.locale === sourceLocale) -
          Number(second.locale === sourceLocale)
      )
      .map(
        (dictionary) =>
          toMultilingualContent(
            getLastContent(dictionary),
            dictionary.locale
          ) ?? ({} as ContentNode)
      )
  );

/**
 * Extracts one locale of a multilingual content, without what it leaves
 * untranslated.
 */
export const getLocaleContent = (
  content: ContentNode,
  locale: Locale
): ContentNode | undefined =>
  omitMissingContent(
    getPerLocaleDictionary({ key: '', content } as DictionaryCore, locale)
      .content
  ) as ContentNode | undefined;
