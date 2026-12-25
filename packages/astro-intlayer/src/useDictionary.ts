import {
  readMaybeGetter,
  resolveDictionaryArgument,
} from '@intlayer/core/dictionaryManipulator';
import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  MaybeGetter,
  QualifiedDictionaryGroup,
  ResolveQualifiedDictionaryContent,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type DeepTransformContent,
  enableServerContentSelector,
  getDictionary,
  type WithOnChange,
} from 'vanilla-intlayer';
import { getRequestLocale } from './requestStorage';
import { withInertOnChange } from './withInertOnChange';

/**
 * Transforms an imported dictionary (or qualified dictionary group) and returns
 * its content for the locale of the request being rendered, read from
 * `Astro.locals.intlayer`.
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`); it takes precedence
 * over the request locale.
 *
 * Same signature and content shape as the client-side hook this entry resolves
 * to in the browser (`vanilla-intlayer`).
 *
 * @example
 * ```astro
 * ---
 * import { useDictionary } from 'astro-intlayer';
 * import homeContent from '../content/home.content';
 *
 * const { title } = useDictionary(homeContent);
 * ---
 * ```
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): WithOnChange<
  DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >
> => {
  // Astro ships this HTML as is: `toHTML()` holds the editor selector
  enableServerContentSelector();

  return withInertOnChange(
    getDictionary<T, A>(
      dictionary,
      // Selectors disabled project-wide (build-time flag) ⇒ the argument can
      // only be a locale, so the merge is dropped by the bundler.
      (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
        ? resolveDictionaryArgument({
            localeOrSelector: readMaybeGetter(localeOrSelector),
            contextLocale: getRequestLocale(),
            // Variant chosen by the feature flag driving it, if any
            flagVariant:
              process.env.INTLAYER_FLAG_CONTENT === 'false'
                ? undefined
                : getVisitorDictionaryFlagVariant(dictionary.key, {
                    locale: getRequestLocale() as string | undefined,
                  }),
            dictionaryKey: dictionary.key,
          })
        : (readMaybeGetter(localeOrSelector) ?? getRequestLocale())) as A
    )
  );
};
