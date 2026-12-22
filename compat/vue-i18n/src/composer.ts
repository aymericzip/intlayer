import { internationalization, log } from '@intlayer/config/built';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getIntlayer } from '@intlayer/core/interpreter';
import { type MessageValues, navigatePath } from '@intlayer/core/messageFormat';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import {
  type ComputedRef,
  computed,
  getCurrentInstance,
  type InjectionKey,
  provide,
  reactive,
  ref,
  type WritableComputedRef,
} from 'vue';
import {
  type DateTimeFormatsConfig,
  formatDateValue,
  formatNumberValue,
  type NumberFormatsConfig,
} from './formats';
import {
  type ChoiceRule,
  getChoiceIndex,
  parseTranslateArguments,
  resolveVueMessage,
} from './resolveVueMessage';
import { getVueI18nPlugins } from './vueChoice';

/**
 * Dictionary key used for keys that carry no explicit namespace and are not
 * dot-namespaced (i18next-style flat keys, e.g. `t('greeting')`).
 */
const DEFAULT_NAMESPACE = 'translation';

/** Resolves a single dictionary by key and navigates to the given path. */
const lookupInDictionary = (
  locale: string,
  dictionaryKey: string,
  path: string
): unknown => {
  try {
    const dictionary = getIntlayer(
      dictionaryKey as DictionaryKeys,
      locale as LocalesValues,
      getVueI18nPlugins(locale as LocalesValues)
    );
    const value = navigatePath(dictionary, path);
    if (value !== undefined && value !== null) return value;
  } catch {}
  return undefined;
};

/**
 * Looks up a raw value for a vue-i18n key against intlayer dictionaries:
 * 1. `ns:key` prefix or the composer namespace → dictionary `ns`
 * 2. The first key segment as the dictionary key (`'home.title'` →
 *    dictionary `home`, path `title`)
 * 3. The default `translation` dictionary for flat keys
 */
export const lookupRaw = (
  locale: string,
  namespace: string | undefined,
  key: string
): unknown => {
  let targetNamespace = namespace;
  let path = key;

  if (key.includes(':')) {
    const separatorIndex = key.indexOf(':');
    targetNamespace = key.slice(0, separatorIndex);
    path = key.slice(separatorIndex + 1);
  }

  if (targetNamespace) {
    const value = lookupInDictionary(locale, targetNamespace, path);
    if (value !== undefined) return value;
  }

  if (path.includes('.')) {
    const separatorIndex = path.indexOf('.');
    const value = lookupInDictionary(
      locale,
      path.slice(0, separatorIndex),
      path.slice(separatorIndex + 1)
    );
    if (value !== undefined) return value;
  }

  if (!targetNamespace) {
    const value = lookupInDictionary(locale, DEFAULT_NAMESPACE, path);
    if (value !== undefined) return value;
  }

  return undefined;
};

/** Locales of the intlayer configuration. */
export const getAvailableLocales = (): string[] =>
  internationalization?.locales?.map(String) ?? [];

const warnRuntimeMessages = (location: string) => {
  getAppLogger({ log })(
    `${colorize(location, ANSIColors.CYAN)} has no effect with ${colorize('@intlayer/vue-i18n', ANSIColors.MAGENTA)} — translations are managed by the compiled intlayer dictionaries.`
  );
};

/** Characters vue-i18n escapes in parameters with `escapeParameter`. */
const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
  '/': '&#x2F;',
  '=': '&#x3D;',
};

/**
 * HTML-escapes the string values, as vue-i18n's `escapeParameter` does
 * (`&`, `<`, `>`, `"`, `'`, `/` and `=`).
 */
const escapeValues = (values: MessageValues): MessageValues =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === 'string'
        ? value.replace(/[&<>"'/=]/g, (character) => HTML_ESCAPES[character]!)
        : value,
    ])
  ) as MessageValues;

/** Handler called for a missing key; a returned string is used as the result. */
export type MissingHandler = (
  locale: string,
  key: string,
  instance?: unknown,
  type?: string,
  ...values: unknown[]
) => string | void;

/** Handler applied to every translation: `(translated, key) => result`. */
export type PostTranslationHandler = (
  translated: unknown,
  key: string
) => unknown;

/** Options of `createI18n` / `useI18n` the composer reads. */
export type ComposerOptions = {
  fallbackLocale?: unknown;
  messages?: Record<string, unknown>;
  datetimeFormats?: DateTimeFormatsConfig;
  numberFormats?: NumberFormatsConfig;
  modifiers?: Record<string, (value: unknown, type: string) => unknown>;
  pluralRules?: Record<string, ChoiceRule>;
  missing?: MissingHandler;
  postTranslation?: PostTranslationHandler;
  escapeParameter?: boolean;
  fallbackFormat?: boolean;
  fallbackRoot?: boolean;
  fallbackWarn?: boolean | RegExp;
  missingWarn?: boolean | RegExp;
  warnHtmlMessage?: boolean;
  inheritLocale?: boolean;
};

/** What a composer is built from. */
export type ComposerContext = {
  /** Writable current locale. */
  locale: WritableComputedRef<string>;
  /** Available locales (the intlayer configuration's). */
  availableLocales: string[];
  /** `useI18n({ namespace })` dictionary, else the root scope. */
  namespace?: string;
  /**
   * Reads the value of a key in a locale. Defaults to the dictionary
   * registry; `useDictionary` reads the dictionary the build passed it.
   */
  lookup?: (locale: string, key: string) => unknown;
  /**
   * True while the messages are still loading (dynamic import mode): `t`
   * then renders nothing, instead of the key and a missing warning.
   */
  isLoading?: () => boolean;
  /** The global composer of `createI18n`, or a `useI18n` local one. */
  isGlobal: boolean;
  options: ComposerOptions;
};

let composerCount = 0;

/**
 * Creates a vue-i18n Composition API composer backed by intlayer
 * dictionaries: `t` / `te` / `tm` / `rt` / `d` / `n`, the format and handler
 * accessors, and the option flags, as the global composer and `useI18n`
 * expose them.
 *
 * `messages` passed to the options stay a lookup fallback; runtime message
 * setters only warn, since dictionaries are compiled.
 */
export const createComposer = ({
  locale,
  availableLocales,
  namespace,
  lookup = (lookupLocale, key) => lookupRaw(lookupLocale, namespace, key),
  isLoading = () => false,
  isGlobal,
  options,
}: ComposerContext) => {
  composerCount += 1;

  const fallbackMessages = options.messages;
  const currentLocale = (): string => locale.value;

  const fallbackLocaleRef = ref(
    (options.fallbackLocale ?? internationalization?.defaultLocale) as string
  );
  const fallbackLocale: WritableComputedRef<string> = computed({
    get: () => fallbackLocaleRef.value,
    set: (value: string) => {
      fallbackLocaleRef.value = value;
    },
  });

  const datetimeFormatStore = reactive<DateTimeFormatsConfig>({
    ...options.datetimeFormats,
  });
  const numberFormatStore = reactive<NumberFormatsConfig>({
    ...options.numberFormats,
  });

  const flags = reactive({
    escapeParameter: options.escapeParameter ?? false,
    fallbackFormat: options.fallbackFormat ?? false,
    fallbackRoot: options.fallbackRoot ?? true,
    fallbackWarn: options.fallbackWarn ?? true,
    missingWarn: options.missingWarn ?? true,
    warnHtmlMessage: options.warnHtmlMessage ?? true,
    inheritLocale: options.inheritLocale ?? true,
  });

  let missingHandler: MissingHandler | null = options.missing ?? null;
  let postTranslationHandler: PostTranslationHandler | null =
    options.postTranslation ?? null;
  const pluralRules = options.pluralRules ?? {};

  /** Translates a key with vue-i18n's polymorphic argument list. */
  const translate = (key: string, ...args: unknown[]): string => {
    if (isLoading()) return '';

    const {
      values,
      count,
      defaultMessage,
      options: callOptions,
    } = parseTranslateArguments(args);
    const targetLocale = callOptions.locale ?? currentLocale();
    const shouldEscape = callOptions.escapeParameter ?? flags.escapeParameter;
    const interpolationValues = shouldEscape ? escapeValues(values) : values;
    const choiceRule = pluralRules[targetLocale] ?? getChoiceIndex;

    const resolve = (message: unknown): string =>
      resolveVueMessage(
        message,
        interpolationValues,
        count,
        targetLocale as LocalesValues,
        choiceRule
      );

    const applyPostTranslation = (translated: string): string =>
      postTranslationHandler
        ? (postTranslationHandler(translated, key) as string)
        : translated;

    const rawValue = lookup(targetLocale, key);
    if (rawValue !== undefined) return applyPostTranslation(resolve(rawValue));

    const fallbackValue = fallbackMessages?.[targetLocale]
      ? navigatePath(
          fallbackMessages[targetLocale],
          namespace ? `${namespace}.${key}` : key
        )
      : undefined;
    if (fallbackValue !== undefined) {
      return applyPostTranslation(resolve(fallbackValue));
    }

    const missingResult = missingHandler?.(
      targetLocale,
      key,
      undefined,
      'translate'
    );
    if (typeof missingResult === 'string') return missingResult;

    if (defaultMessage !== undefined) {
      return applyPostTranslation(resolve(defaultMessage));
    }
    if (callOptions.default === true || flags.fallbackFormat) {
      return applyPostTranslation(resolve(key));
    }
    return key;
  };

  const formatDate = (
    value: Date | number | string,
    formatOrOptions?: string | Intl.DateTimeFormatOptions,
    localeOverride?: string
  ): string =>
    formatDateValue(
      value,
      formatOrOptions,
      localeOverride ?? currentLocale(),
      datetimeFormatStore
    );

  const formatNumber = (
    value: number,
    formatOrOptions?: string | Intl.NumberFormatOptions,
    localeOverride?: string
  ): string =>
    formatNumberValue(
      value,
      formatOrOptions,
      localeOverride ?? currentLocale(),
      numberFormatStore
    );

  const messages: ComputedRef<Record<string, unknown>> = computed(
    () => fallbackMessages ?? {}
  );

  return {
    id: composerCount,
    locale,
    fallbackLocale,
    availableLocales,
    isGlobal,
    messages,
    datetimeFormats: computed(() => datetimeFormatStore),
    numberFormats: computed(() => numberFormatStore),
    modifiers: options.modifiers ?? {},
    pluralRules,

    get escapeParameter() {
      return flags.escapeParameter;
    },
    set escapeParameter(value: boolean) {
      flags.escapeParameter = value;
    },
    get fallbackFormat() {
      return flags.fallbackFormat;
    },
    set fallbackFormat(value: boolean) {
      flags.fallbackFormat = value;
    },
    get fallbackRoot() {
      return flags.fallbackRoot;
    },
    set fallbackRoot(value: boolean) {
      flags.fallbackRoot = value;
    },
    get fallbackWarn() {
      return flags.fallbackWarn;
    },
    set fallbackWarn(value: boolean | RegExp) {
      flags.fallbackWarn = value;
    },
    get missingWarn() {
      return flags.missingWarn;
    },
    set missingWarn(value: boolean | RegExp) {
      flags.missingWarn = value;
    },
    get warnHtmlMessage() {
      return flags.warnHtmlMessage;
    },
    set warnHtmlMessage(value: boolean) {
      flags.warnHtmlMessage = value;
    },
    get inheritLocale() {
      return flags.inheritLocale;
    },
    set inheritLocale(value: boolean) {
      flags.inheritLocale = value;
    },

    t: translate,
    tc: translate,
    te: (key: string, localeOverride?: string): boolean =>
      lookup(localeOverride ?? currentLocale(), key) !== undefined,
    tm: (key: string): unknown => lookup(currentLocale(), key) ?? {},
    rt: (message: unknown, ...args: unknown[]): string => {
      const { values, count } = parseTranslateArguments(args);
      return resolveVueMessage(
        message,
        values,
        count,
        currentLocale() as LocalesValues,
        pluralRules[currentLocale()] ?? getChoiceIndex
      );
    },
    d: formatDate,
    n: formatNumber,

    getLocaleMessage: (_locale: string): Record<string, unknown> => {
      warnRuntimeMessages('getLocaleMessage');
      return {};
    },
    setLocaleMessage: (_locale: string, _messages: unknown) => {
      warnRuntimeMessages('setLocaleMessage');
    },
    mergeLocaleMessage: (_locale: string, _messages: unknown) => {
      warnRuntimeMessages('mergeLocaleMessage');
    },

    getDateTimeFormat: (
      formatLocale: string
    ): Record<string, Intl.DateTimeFormatOptions> =>
      datetimeFormatStore[formatLocale] ?? {},
    setDateTimeFormat: (
      formatLocale: string,
      format: Record<string, Intl.DateTimeFormatOptions>
    ) => {
      datetimeFormatStore[formatLocale] = format;
    },
    mergeDateTimeFormat: (
      formatLocale: string,
      format: Record<string, Intl.DateTimeFormatOptions>
    ) => {
      datetimeFormatStore[formatLocale] = {
        ...datetimeFormatStore[formatLocale],
        ...format,
      };
    },
    getNumberFormat: (
      formatLocale: string
    ): Record<string, Intl.NumberFormatOptions> =>
      numberFormatStore[formatLocale] ?? {},
    setNumberFormat: (
      formatLocale: string,
      format: Record<string, Intl.NumberFormatOptions>
    ) => {
      numberFormatStore[formatLocale] = format;
    },
    mergeNumberFormat: (
      formatLocale: string,
      format: Record<string, Intl.NumberFormatOptions>
    ) => {
      numberFormatStore[formatLocale] = {
        ...numberFormatStore[formatLocale],
        ...format,
      };
    },

    getMissingHandler: (): MissingHandler | null => missingHandler,
    setMissingHandler: (handler: MissingHandler | null) => {
      missingHandler = handler;
    },
    getPostTranslationHandler: (): PostTranslationHandler | null =>
      postTranslationHandler,
    setPostTranslationHandler: (handler: PostTranslationHandler | null) => {
      postTranslationHandler = handler;
    },
  };
};

export type CompatComposer = ReturnType<typeof createComposer>;

/**
 * The composer of the nearest component that called `useI18n` with local
 * options: `<i18n-t>`, `<i18n-n>` and `<i18n-d>` format with it, as
 * vue-i18n's `scope: 'parent'` does.
 */
export const LOCAL_COMPOSER_KEY: InjectionKey<CompatComposer> = Symbol(
  'vue-i18n local composer'
);

/** Hands a local composer to the components rendered below the caller. */
export const provideLocalComposer = (composer: CompatComposer): void => {
  if (getCurrentInstance()) provide(LOCAL_COMPOSER_KEY, composer);
};
