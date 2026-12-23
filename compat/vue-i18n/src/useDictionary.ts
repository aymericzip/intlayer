import { getDictionary } from '@intlayer/core/interpreter';
import { navigatePath } from '@intlayer/core/messageFormat';
import type { Dictionary } from '@intlayer/types/dictionary';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { computed } from 'vue';
import { useLocale } from 'vue-intlayer';
import {
  type ComposerOptions,
  createComposer,
  provideLocalComposer,
} from './composer';
import type { ScopedComposer, TypedComposer } from './typedComposer';
import { getVueI18nPlugins } from './vueChoice';

/**
 * Overload set for {@link useDictionary}: without a `namespace` option the
 * composer is typed against the dictionary's dot-paths; with one (the
 * key-prefix remainder left by the build rewrite) the keys are relative
 * dot-paths under that scope.
 */
type UseDictionary = {
  <T extends Dictionary>(
    dictionary: T,
    options?: Record<string, unknown> & { namespace?: undefined }
  ): TypedComposer<T['key'] & DictionaryKeys>;
  <T extends Dictionary, Prefix extends string>(
    dictionary: T,
    options: Record<string, unknown> & { namespace: Prefix }
  ): ScopedComposer<T['key'] & DictionaryKeys, Prefix>;
};

/**
 * Dictionary-accepting variant of `useI18n`.
 *
 * Used internally by the Babel optimization: instead of looking up the dictionary
 * at runtime by key, the Babel plugin pre-imports the dictionary JSON at build time
 * and passes it directly here. This enables tree-shaking of unused locale content.
 *
 * It returns the composer `useI18n` returns, so the options of the call
 * (`pluralRules`, formats, handlers) behave the same once rewritten.
 */
export const useDictionary = (<const T extends Dictionary>(
  dictionary: T,
  options?: Record<string, unknown> & { namespace?: string }
) => {
  const { locale: currentLocale, setLocale, availableLocales } = useLocale();
  const namespacePrefix = options?.namespace;

  const localeRef = computed({
    get: () => currentLocale.value as string,
    set: (newLocale: string) => {
      setLocale(newLocale as LocalesValues);
    },
  });

  /** Reads a key in the dictionary passed by the build. */
  const lookup = (locale: string, key: string): unknown =>
    navigatePath(
      getDictionary(
        dictionary,
        locale as LocalesValues,
        getVueI18nPlugins(locale as LocalesValues)
      ),
      namespacePrefix ? `${namespacePrefix}.${key}` : key
    ) ?? undefined;

  const composer = createComposer({
    locale: localeRef,
    availableLocales: availableLocales as string[],
    lookup,
    isGlobal: false,
    options: (options ?? {}) as ComposerOptions,
  });

  provideLocalComposer(composer);

  return composer;
}) as UseDictionary;
