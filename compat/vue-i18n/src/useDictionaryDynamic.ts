import {
  createDynamicContentStore,
  type DynamicContent,
  type DynamicLoaderMap,
} from '@intlayer/core/dictionaryManipulator';
import { getDictionary } from '@intlayer/core/interpreter';
import { navigatePath } from '@intlayer/core/messageFormat';
import type {
  Dictionary,
  DictionarySelector,
} from '@intlayer/types/dictionary';
import type {
  DictionaryKeys,
  LocalesValues,
  StrictModeLocaleMap,
} from '@intlayer/types/module_augmentation';
import {
  computed,
  getCurrentInstance,
  onServerPrefetch,
  shallowRef,
  watch,
} from 'vue';
import { useLocale } from 'vue-intlayer';
import {
  type ComposerOptions,
  createComposer,
  provideLocalComposer,
} from './composer';
import type { ScopedComposer, TypedComposer } from './typedComposer';
import { getVueI18nPlugins } from './vueChoice';

/**
 * Overload set for {@link useDictionaryDynamic}: without a `namespace` option
 * the composer is typed against the dictionary's dot-paths; with one (the
 * key-prefix remainder left by the build rewrite) the keys are relative
 * dot-paths under that scope.
 */
type UseDictionaryDynamic = {
  <T extends Dictionary, K extends DictionaryKeys>(
    dictionaryPromise: StrictModeLocaleMap<() => Promise<T>>,
    key: K,
    options?: Record<string, unknown> & { namespace?: undefined }
  ): TypedComposer<K>;
  <T extends Dictionary, K extends DictionaryKeys, Prefix extends string>(
    dictionaryPromise: StrictModeLocaleMap<() => Promise<T>>,
    key: K,
    options: Record<string, unknown> & { namespace: Prefix }
  ): ScopedComposer<K, Prefix>;
};

/**
 * Content cache shared by every dynamic `useI18n` of the app, interpreted
 * with the vue-i18n plugins so pipe messages keep their ordered forms.
 */
const dynamicContentStore = createDynamicContentStore<unknown>(
  (dictionary, argument: LocalesValues | DictionarySelector) => {
    const locale = (
      typeof argument === 'object' ? argument.locale : argument
    ) as LocalesValues;

    return getDictionary(dictionary, argument, getVueI18nPlugins(locale));
  }
);

/**
 * Dynamic dictionary-accepting variant of `useI18n`.
 *
 * Used internally by the Babel optimization: instead of looking up the
 * dictionary at runtime by key, the Babel plugin passes the per-locale loaders
 * of its JSON. Only the active locale is loaded; the composer is returned at
 * once (vue-i18n's `useI18n` is synchronous), and `t` renders nothing until the
 * messages land. The server render waits for them (`onServerPrefetch`), and the
 * entry point's preload serves them synchronously on hydration.
 *
 * It returns the composer `useI18n` returns, so the options of the call
 * (`pluralRules`, formats, handlers) behave the same once rewritten.
 */
export const useDictionaryDynamic = (<
  const T extends Dictionary,
  const K extends DictionaryKeys,
>(
  dictionaryPromise: StrictModeLocaleMap<() => Promise<T>>,
  key: K,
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

  const readContent = dynamicContentStore.createReader(
    dictionaryPromise as DynamicLoaderMap,
    String(key)
  );

  /** Content of the last loaded locale, kept while the next one loads. */
  const loadedContent = shallowRef<{ content: DynamicContent<unknown> }>();

  let resolveFirstContent: () => void = () => {};
  const firstContent = new Promise<void>((resolve) => {
    resolveFirstContent = resolve;
  });

  const applyContent = (content: DynamicContent<unknown>): void => {
    loadedContent.value = { content };
    resolveFirstContent();
  };

  const readForLocale = (locale: string): void => {
    const settled = readContent(
      { contextLocale: locale as LocalesValues },
      applyContent
    );

    if (settled) applyContent(settled.content);
  };

  readForLocale(currentLocale.value as string);
  watch(() => currentLocale.value as string, readForLocale);

  // The server render waits for the messages, so its HTML holds them
  if (getCurrentInstance() && !loadedContent.value) {
    onServerPrefetch(() => firstContent);
  }

  /** Reads a key in the loaded content. */
  const lookup = (_locale: string, lookupKey: string): unknown =>
    navigatePath(
      loadedContent.value?.content,
      namespacePrefix ? `${namespacePrefix}.${lookupKey}` : lookupKey
    ) ?? undefined;

  const composer = createComposer({
    locale: localeRef,
    availableLocales: availableLocales as string[],
    lookup,
    isLoading: () => loadedContent.value === undefined,
    isGlobal: false,
    options: (options ?? {}) as ComposerOptions,
  });

  provideLocalComposer(composer);

  return composer;
}) as UseDictionaryDynamic;
