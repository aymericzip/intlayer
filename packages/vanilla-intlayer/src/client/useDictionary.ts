import { resolveDictionaryArgument } from '@intlayer/core/dictionaryManipulator';
import { getFlagStore, isDictionaryDrivenByFlag } from '@intlayer/core/flags';
import { subscribeLiveDictionary } from '@intlayer/core/live';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  QualifiedDictionaryGroup,
  ResolveQualifiedDictionaryContent,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { getDictionary } from '../getDictionary';
import type { DeepTransformContent } from '../plugins';
import { readFlagVariant } from './dictionaryFlagVariant';
import { getIntlayerClient } from './installIntlayer';

export type WithOnChange<T> = T & {
  /**
   * Subscribe to locale changes. The callback receives the fresh content
   * whenever the active locale changes, or the content changes in the CMS
   * with live sync (`intlayer live`). Returns the content object itself
   * for convenient one-liner patterns:
   *
   * ```ts
   * const content = useDictionary(myDict).onChange((c) => {
   *   document.querySelector('p')!.textContent = String(c.greeting);
   * });
   * ```
   */
  onChange: (callback: (content: any) => void) => WithOnChange<T>;
};

/**
 * Calls `readForLocale` with the callback on every locale change and, with
 * live sync, on every change of the key's live content.
 */
export const subscribeContentChanges = (
  readForLocale: (
    locale: LocalesValues,
    callback: (content: unknown) => void
  ) => void,
  callback: (content: unknown) => void,
  dictionaryKey?: string
): void => {
  const client = getIntlayerClient();

  client.subscribe((newLocale) => readForLocale(newLocale, callback));

  if (process.env.INTLAYER_LIVE_SYNC !== 'false' && dictionaryKey) {
    subscribeLiveDictionary(dictionaryKey, () =>
      readForLocale(client.locale, callback)
    );
  }

  // A flag driving the dictionary picks another variant: read it again
  if (
    process.env.INTLAYER_FLAG_CONTENT !== 'false' &&
    dictionaryKey &&
    isDictionaryDrivenByFlag(dictionaryKey)
  ) {
    getFlagStore().subscribe(() => readForLocale(client.locale, callback));
  }
};

/**
 * Adds the chainable `.onChange()` to read content: on every locale change,
 * `readForLocale` resolves the content of the new locale and hands it to the
 * callback. Shared by `useDictionary`, `useIntlayer` and `useDictionaryDynamic`.
 *
 * @param dictionaryKey - Key whose live content changes (`intlayer live`)
 * also call the callback.
 */
export const attachOnChange = <Content>(
  content: Content,
  readForLocale: (
    locale: LocalesValues,
    callback: (content: unknown) => void
  ) => void,
  dictionaryKey?: string
): WithOnChange<Content> => {
  // A selector can resolve to null/array; only objects carry `.onChange`.
  if (content != null && typeof content === 'object') {
    const contentWithOnChange = content as WithOnChange<Content>;

    contentWithOnChange.onChange = (callback) => {
      subscribeContentChanges(readForLocale, callback, dictionaryKey);

      return contentWithOnChange;
    };
  }

  return content as WithOnChange<Content>;
};

/**
 * Get the content for a raw dictionary (or qualified dictionary group) and
 * optionally subscribe to locale changes via the chainable `.onChange()`
 * method — mirroring the API of `react-intlayer`.
 *
 * The second argument is either a locale or a selector object (`{ item }`,
 * `{ variant }`, optionally combined with `locale`).
 *
 * @param dictionary - The raw dictionary (or qualified group) object.
 * @param localeOrSelector - Optional locale or selector.
 * @returns The current content with an `.onChange()` method.
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: A
): WithOnChange<
  DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >
> => {
  const client = getIntlayerClient();

  // Layers the client's locale and ambient variant under the call-site
  // argument. Resolved per read so a `setLocale` / `setVariant` is picked up.
  const read = (contextLocale: LocalesValues) =>
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? getDictionary(
          dictionary,
          resolveDictionaryArgument({
            localeOrSelector,
            contextLocale,
            contextVariant: client.variant,
            flagVariant: readFlagVariant(dictionary.key, contextLocale),
            dictionaryKey: dictionary.key,
          }) as A
        )
      : getDictionary(dictionary, (localeOrSelector ?? contextLocale) as A);

  return attachOnChange(
    read(client.locale),
    (locale, callback) => callback(read(locale)),
    dictionary.key
  );
};
