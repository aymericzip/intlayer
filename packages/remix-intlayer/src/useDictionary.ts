import {
  parseDictionarySelector,
  resolveDictionaryArgument,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import { getDictionary } from '@intlayer/core/interpreter';
import type {
  Dictionary,
  DictionarySelectorForGroup,
  QualifiedDictionaryGroup,
  ResolveQualifiedDictionaryContent,
  MaybeGetter,
} from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { type DeepTransformContent, getPlugins } from './plugins';
import { getRequestLocale, getRequestVariant } from './requestStorage';

/**
 * Transforms an imported dictionary (or qualified dictionary group) and returns
 * its content for the locale of the request being handled.
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`); it takes precedence
 * over the request locale and the ambient variant of the request.
 *
 * `md()` and `html()` nodes render to HTML strings: read `.value`, or call
 * `.use(components)` to override tags, and inject the result with `html.raw`
 * or `innerHTML`.
 *
 * @example
 * ```ts
 * import homeContent from './home.content';
 *
 * router.get('/', () => {
 *   const { title } = useDictionary(homeContent);
 *   return new Response(title);
 * });
 * ```
 */
export const useDictionary = <
  const T extends Dictionary | QualifiedDictionaryGroup,
  const A extends LocalesValues | DictionarySelectorForGroup<T> =
    DeclaredLocales,
>(
  dictionary: T,
  localeOrSelector?: MaybeGetter<A>
): DeepTransformContent<
  ResolveQualifiedDictionaryContent<T, A>,
  ExtractSelectorLocale<A>
> => {
  const callArgument = readMaybeGetter(localeOrSelector);
  // Selectors disabled project-wide (build-time flag) ⇒ the argument can only
  // be a locale, so the selector resolution is dropped by the bundler.
  const argument =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: getRequestLocale(),
          // Ambient variant of the request (`variant` option, `setVariant`)
          contextVariant: getRequestVariant(),
          // Variant chosen by the feature flag driving it, if any
          flagVariant:
            process.env.INTLAYER_FLAG_CONTENT === 'false'
              ? undefined
              : getVisitorDictionaryFlagVariant(dictionary.key, {
                  locale: getRequestLocale() as string | undefined,
                }),
          dictionaryKey: dictionary.key,
        })
      : (callArgument ?? getRequestLocale());
  const locale =
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? parseDictionarySelector(argument).locale
      : (argument as LocalesValues | undefined);

  return getDictionary<T, A>(
    dictionary,
    argument as A,
    getPlugins(locale)
  ) as DeepTransformContent<
    ResolveQualifiedDictionaryContent<T, A>,
    ExtractSelectorLocale<A>
  >;
};
