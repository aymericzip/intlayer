import { getHTMLTextDir } from '@intlayer/core/localization';
import { resolveMessageNodeToString } from '@intlayer/core/messageFormat';
import {
  getInterpolationValues,
  getMissingKey,
  type MissingKeyOptions,
  resolveTranslation,
  type SelectorOptions,
  type TypedTFunction,
  toTranslationKey,
} from '@intlayer/i18next';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type { TOptions } from 'i18next';
import { getI18n } from './globalI18n';

/** Untyped runtime `t()` produced by {@link createTranslationApi}. */
export type TranslateFunction = (
  key: string | string[],
  optionsOrDefaultValue?: TOptions | string,
  extraOptions?: TOptions
) => string;

/**
 * The `i18n` facade with `t` and `getFixedT` typed against the dictionary the
 * hook is bound to: `t` is the hook's translate function type `TFn`, and
 * `getFixedT` returns a fully-typed `t()` for the requested namespace (or the
 * hook's own `t()` when no namespace is given).
 */
export type TypedI18nFacade<TFn = TranslateFunction> = Omit<
  I18nFacade,
  't' | 'getFixedT'
> & {
  t: TFn;
  getFixedT: {
    <N extends DictionaryKeys>(
      language: string | null | undefined,
      fixedNamespace: N
    ): TypedTFunction<N>;
    (language?: string | null, fixedNamespace?: null): TFn;
  };
};

/** Result shape of the typed translation hooks: `{ t, i18n, ready }`. */
export type TypedTranslationResult<TFn = TranslateFunction> = {
  t: TFn;
  i18n: TypedI18nFacade<TFn>;
  ready: true;
};

/** `i18n` facade shape produced by {@link createTranslationApi}. */
export type I18nFacade = {
  language: string;
  languages: string[];
  resolvedLanguage: string;
  isInitialized: boolean;
  changeLanguage: (newLanguage: string) => Promise<void>;
  dir: (language?: string) => 'ltr' | 'rtl';
  exists: (key: string, existsOptions?: TOptions) => boolean;
  t: TranslateFunction;
  getFixedT: (
    language?: string | null,
    fixedNamespace?: string | null
  ) => (key: string, fixedOptions?: TOptions) => string;
};

export type CreateTranslationApiParams = {
  /** Active locale. */
  locale: LocalesValues;
  /** Locale setter backing `i18n.changeLanguage`. */
  setLocale: (newLocale: LocalesValues) => void;
  /** Configured locales backing `i18n.languages`. */
  availableLocales: LocalesValues[];
  /** Default namespace (dictionary key) for `t()` lookups. */
  namespace: string;
  /** Optional prefix prepended to every `t()` key. */
  /** Key prefix, or a selector designating it (`$ => $.hero`). */
  keyPrefix?: unknown;
  /**
   * Pre-resolved dictionary content for `namespace` — supplied by the
   * build-optimized `useDictionary` / `useDictionaryDynamic` variants so
   * lookups skip the runtime registry.
   */
  dictionaryContent?: unknown;
};

/**
 * Builds the `{ t, i18n }` pair shared by `useTranslation` (runtime
 * registry lookup) and `useDictionary` / `useDictionaryDynamic`
 * (build-time-imported dictionary content).
 *
 * Translation lookup goes through the shared i18next-dialect resolver:
 * namespace prefixes (`ns:key`), the `ns` option, plural suffixes
 * (`key_one`/`key_other` via `Intl.PluralRules`), context suffixes
 * (`key_male`), `$t()` nesting, `defaultValue` and `{{var}}` interpolation
 * are all supported, as is the `fallbackNS` of the i18n instance registered
 * through `initReactI18next`. Values are not HTML-escaped: React escapes
 * rendered text already.
 */
export const createTranslationApi = ({
  locale,
  setLocale,
  availableLocales,
  namespace,
  keyPrefix,
  dictionaryContent,
}: CreateTranslationApiParams): {
  translate: TranslateFunction;
  i18n: I18nFacade;
} => {
  const instanceOptions = getI18n()?.options;
  const fallbackNamespaces = instanceOptions?.fallbackNS;

  /** A key as written, or the key a selector (`$ => $.a.b`) designates. */
  const toKey = (key: unknown, options?: TOptions): string =>
    toTranslationKey(key, {
      ...(instanceOptions as SelectorOptions | undefined),
      ns: namespace,
      ...(options as SelectorOptions | undefined),
    });
  const toMissingKey = (key: string): string =>
    getMissingKey(key, instanceOptions as MissingKeyOptions | undefined);
  const resolvedKeyPrefix =
    keyPrefix === undefined || keyPrefix === '' ? undefined : toKey(keyPrefix);

  const resolveSingleKey = (
    key: string,
    translateOptions?: TOptions
  ): unknown =>
    resolveTranslation({
      locale,
      namespace,
      key: resolvedKeyPrefix ? `${resolvedKeyPrefix}.${key}` : key,
      options: translateOptions,
      fallbackNamespaces,
      dictionaryContent,
    });

  const translate: TranslateFunction = (
    key,
    optionsOrDefaultValue,
    extraOptions
  ) => {
    const translateOptions: TOptions =
      typeof optionsOrDefaultValue === 'string'
        ? { defaultValue: optionsOrDefaultValue, ...extraOptions }
        : (optionsOrDefaultValue ?? {});

    const keys = (Array.isArray(key) ? key : [key]).map((candidate: unknown) =>
      toKey(candidate, translateOptions)
    );

    for (const candidateKey of keys) {
      const resolved = resolveSingleKey(candidateKey, translateOptions);
      if (resolved !== undefined) return resolved as string;
    }

    const defaultValue = translateOptions.defaultValue;
    if (typeof defaultValue === 'string') {
      return resolveMessageNodeToString(
        defaultValue,
        getInterpolationValues(translateOptions),
        locale,
        undefined,
        'double-brace'
      );
    }

    return toMissingKey(keys[keys.length - 1] as string);
  };

  const i18n: I18nFacade = {
    language: locale as string,
    languages: (availableLocales ?? []) as string[],
    resolvedLanguage: locale as string,
    isInitialized: true,
    // Through the registered instance too, so its `language` and
    // `languageChanged` listeners follow, as with react-i18next
    changeLanguage: async (newLanguage: string) => {
      const instance = getI18n();
      if (typeof instance?.changeLanguage === 'function') {
        await instance.changeLanguage(newLanguage);
      }
      setLocale(newLanguage as LocalesValues);
    },
    dir: (language?: string): 'ltr' | 'rtl' => {
      const direction = getHTMLTextDir((language ?? locale) as LocalesValues);
      return direction === 'rtl' ? 'rtl' : 'ltr';
    },
    exists: (key: string, existsOptions?: TOptions): boolean =>
      resolveTranslation({
        locale,
        namespace,
        key: toKey(key, existsOptions),
        options: existsOptions,
        fallbackNamespaces,
        dictionaryContent,
      }) !== undefined,
    t: translate,
    getFixedT:
      (language?: string | null, fixedNamespace?: string | null) =>
      (key: string, fixedOptions?: TOptions): string => {
        const resolvedKey = toKey(key, fixedOptions);
        const resolved = resolveTranslation({
          locale: (language ?? locale) as LocalesValues,
          namespace: fixedNamespace ?? namespace,
          key: resolvedKey,
          options: fixedOptions,
          fallbackNamespaces,
          dictionaryContent:
            (language ?? locale) === locale &&
            (fixedNamespace ?? namespace) === namespace
              ? dictionaryContent
              : undefined,
        });
        return resolved !== undefined
          ? (resolved as string)
          : toMissingKey(resolvedKey);
      },
  };

  return { translate, i18n };
};
