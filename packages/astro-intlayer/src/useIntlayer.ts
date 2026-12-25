import {
  resolveDictionaryArgument,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import { getRequestedLocale, readIntlayer } from '@intlayer/core/interpreter';
import type { MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionaryRegistryResult,
  DictionarySelectorForKey,
  ExtractSelectorLocale,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type DeepTransformContent,
  enableServerContentSelector,
  getPlugins,
  type WithOnChange,
} from 'vanilla-intlayer';
import { getRequestLocale } from './requestStorage';
import { withInertOnChange } from './withInertOnChange';

/**
 * Picks one dictionary by its key and returns its content for the locale of
 * the request being rendered, read from `Astro.locals.intlayer`.
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`); it takes precedence
 * over the request locale.
 *
 * Same signature and content shape as the client-side hook this entry resolves
 * to in the browser (`vanilla-intlayer`), so a call moves between the
 * frontmatter and a `<script>` unchanged.
 *
 * @example
 * ```astro
 * ---
 * import { useIntlayer } from 'astro-intlayer';
 *
 * const { title, description } = useIntlayer('home');
 * ---
 * <h1>{title}</h1>
 * ```
 *
 * `{title}` only prints the text. To select it in the visual editor, insert
 * its HTML: `<h1 set:html={title.toHTML()} />`.
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>
): WithOnChange<
  DeepTransformContent<DictionaryRegistryResult<T, A>, ExtractSelectorLocale<A>>
> => {
  // Astro ships this HTML as is: `toHTML()` holds the editor selector
  enableServerContentSelector();

  const callArgument = readMaybeGetter(localeOrSelector);
  // Selectors disabled project-wide (build-time flag) ⇒ the argument can only
  // be a locale, so the merge is dropped by the bundler.
  const argument = (
    process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false'
      ? resolveDictionaryArgument({
          localeOrSelector: callArgument,
          contextLocale: getRequestLocale(),
          // Variant chosen by the feature flag driving it, if any
          flagVariant:
            process.env.INTLAYER_FLAG_CONTENT === 'false'
              ? undefined
              : getVisitorDictionaryFlagVariant(key as string, {
                  locale: getRequestLocale() as string | undefined,
                }),
          dictionaryKey: key as string,
        })
      : (callArgument ?? getRequestLocale())
  ) as A;

  // The plain read, not `getIntlayer`: Astro awaits any thenable it renders.
  return withInertOnChange(
    readIntlayer<T, A>(
      key,
      argument,
      getPlugins(getRequestedLocale(argument))
    ) as DeepTransformContent<
      DictionaryRegistryResult<T, A>,
      ExtractSelectorLocale<A>
    >
  );
};
