import { internationalization, log } from '@intlayer/config/built';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import { getIntlayer } from '@intlayer/core/interpreter';
import { getHTMLTextDir } from '@intlayer/core/localization';
import {
  navigatePath,
  resolveMessageNodeToString,
} from '@intlayer/core/messageFormat';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type {
  createInstance as _createInstance,
  i18n as I18nInterface,
  InitOptions,
  TOptions,
} from 'i18next';
import { type SelectorOptions, toTranslationKey } from './keyFromSelector';
import { type ConcreteLogger, createLogger } from './logger';
import {
  getInterpolationValues,
  getMissingKey,
  type MissingKeyOptions,
  type ResolveTranslationParams,
  resolveTranslation,
  toNamespaceList,
} from './resolveTranslation';
import type { TypedGetFixedT } from './typedTranslation';

type EventHandler = (...args: unknown[]) => void;

/** i18next's namespace when neither `defaultNS` nor `ns` is configured. */
const DEFAULT_NAMESPACE = 'translation';

/**
 * Fills `defaultNS` from `ns` the way i18next's `init()` does: a string `ns`
 * becomes the default, an array gives its first entry unless it lists
 * `translation`.
 */
const withDerivedDefaultNamespace = <T extends InitOptions>(options: T): T => {
  if (
    (options.defaultNS !== undefined && options.defaultNS !== null) ||
    !options.ns ||
    (Array.isArray(options.ns) && options.ns.includes(DEFAULT_NAMESPACE))
  ) {
    return options;
  }

  return { ...options, defaultNS: toNamespaceList(options.ns)[0] };
};

const warnIgnoredResources = (location: string) => {
  const appLogger = getAppLogger({ log });
  appLogger(
    `${colorize(location, ANSIColors.CYAN)}: the ${colorize('`resources`', ANSIColors.CYAN)} option is ignored when using ${colorize('@intlayer/i18next', ANSIColors.MAGENTA)} — translations are served from the compiled intlayer dictionaries instead. Remove the resource imports and the ${colorize('`resources`', ANSIColors.CYAN)} option to reduce your bundle size.`
  );
};

export const createInstance: typeof _createInstance = (
  instanceOptions: InitOptions = {}
): I18nInterface => {
  if ((instanceOptions as Record<string, unknown>).resources !== undefined) {
    warnIgnoredResources('createInstance');
  }

  const config = internationalization;

  /** Options as the user passed them to `createInstance` and `init()`. */
  const userOptions: InitOptions = { ...instanceOptions };

  /** `createInstance` options, with every later `init()` merged in. */
  const currentOptions: InitOptions = withDerivedDefaultNamespace({
    ...instanceOptions,
  });

  let currentLanguage: string =
    (currentOptions.lng as string) ?? config?.defaultLocale ?? 'en';
  let resolvedLanguage: string | undefined;

  /** Listeners per event, each with the number of times it was added. */
  const observers: Record<string, Map<EventHandler, number>> = {};
  let initialized = false;

  const logger = createLogger(undefined, { debug: currentOptions.debug });
  /** Logger module registered with `use()`, applied on `init()`. */
  let loggerModule: ConcreteLogger | undefined;

  /**
   * Calls each listener as many times as it was added, then `*` ones. The
   * listeners are copied first: a `once()` listener removes itself.
   */
  const emit = (event: string, ...args: unknown[]) => {
    for (const [handler, count] of Array.from(observers[event] ?? [])) {
      for (let call = 0; call < count; call += 1) handler(...args);
    }
    for (const [handler, count] of Array.from(observers['*'] ?? [])) {
      for (let call = 0; call < count; call += 1) handler(event, ...args);
    }
  };

  /** Configured default namespaces as written, else i18next's `translation`. */
  const getDefaultNamespaces = (): string | readonly string[] => {
    const { defaultNS } = currentOptions;
    if (typeof defaultNS === 'string' && defaultNS !== '') return defaultNS;
    if (Array.isArray(defaultNS) && defaultNS.length > 0) return defaultNS;
    return DEFAULT_NAMESPACE;
  };

  /** Whether interpolated values are HTML-escaped (i18next default: on). */
  const getEscapeValue = (): boolean =>
    currentOptions.interpolation?.escapeValue ?? true;

  /** Options a selector key is read with: the instance's, then the call's. */
  const getSelectorOptions = (options?: unknown): SelectorOptions => ({
    ...(currentOptions as SelectorOptions),
    ...(options as SelectorOptions | undefined),
  });

  /**
   * `resolveTranslation` params for one lookup, with the instance settings
   * read as written so no option list is copied on the `t()` hot path.
   */
  const getResolveParams = (
    language: string,
    namespace: string | readonly string[],
    key: string,
    options?: TOptions
  ): ResolveTranslationParams => ({
    locale: language as LocalesValues,
    namespace,
    key,
    options,
    keySeparator: (currentOptions.keySeparator as string | false) ?? '.',
    nsSeparator: (currentOptions.nsSeparator as string | false) ?? ':',
    fallbackNamespaces: currentOptions.fallbackNS,
    escapeValue: getEscapeValue(),
  });

  /**
   * Resolves a key through the full i18next pipeline (namespace prefix,
   * `ns` option, plural/context suffixes, `$t()` nesting, interpolation).
   * Falls back to the interpolated `defaultValue`, then to the key itself.
   */
  const resolveKey = (
    lang: string,
    ns: string | readonly string[],
    key: string,
    opts?: TOptions | string
  ): string => {
    const options =
      typeof opts === 'string' ? { defaultValue: opts } : (opts as TOptions);

    const resolved = resolveTranslation(
      getResolveParams(lang, ns, key, options)
    );

    if (resolved !== undefined) return resolved as string;

    const defaultValue = (options as Record<string, unknown> | undefined)
      ?.defaultValue;
    if (typeof defaultValue === 'string') {
      // A runtime default gets `{{name}}` / `{{price, number}}` interpolation only;
      // dialect constructs (`$t()`, plural blocks) belong in dictionaries, where
      // the build converts them — parsing them here would ship the parser.
      return resolveMessageNodeToString(
        defaultValue,
        getInterpolationValues(options, getEscapeValue()),
        lang as LocalesValues,
        undefined,
        'double-brace'
      );
    }

    return getMissingKey(key, currentOptions as MissingKeyOptions);
  };

  const instance = {
    get language() {
      return currentLanguage;
    },
    get languages() {
      return (config?.locales?.map(String) ?? [
        currentLanguage,
      ]) as readonly string[];
    },
    get resolvedLanguage() {
      return resolvedLanguage ?? currentLanguage;
    },
    get userOptions() {
      return userOptions;
    },
    get observers() {
      return observers;
    },
    logger,
    get isInitialized() {
      return initialized;
    },
    isInitializing: false,
    initializedStoreOnce: false,
    initializedLanguageOnce: false,
    get options() {
      return currentOptions;
    },
    modules: {} as I18nInterface['modules'],
    services: {} as I18nInterface['services'],
    store: {} as I18nInterface['store'],
    format: ((value: unknown) => String(value)) as I18nInterface['format'],

    async init(optionsOrCb?: unknown, cb?: unknown) {
      const opts =
        typeof optionsOrCb === 'function'
          ? {}
          : ((optionsOrCb ?? {}) as Record<string, unknown>);
      if (opts.resources !== undefined) {
        warnIgnoredResources('i18next.init');
      }
      // i18next merges `init()` options over the `createInstance()` ones
      Object.assign(userOptions, opts);
      Object.assign(currentOptions, withDerivedDefaultNamespace(opts));
      if (opts.lng) currentLanguage = opts.lng as string;
      logger.init(loggerModule, { debug: currentOptions.debug });
      initialized = true;
      emit('initialized', opts);
      const t = instance.t.bind(instance);
      const callback = typeof optionsOrCb === 'function' ? optionsOrCb : cb;
      (callback as ((err: unknown, t: unknown) => void) | undefined)?.(null, t);
      return t as unknown as Promise<I18nInterface['t']>;
    },

    t(
      key: unknown,
      optionsOrDefaultValue?: unknown,
      extraOpts?: unknown
    ): unknown {
      const options =
        typeof optionsOrDefaultValue === 'string'
          ? {
              defaultValue: optionsOrDefaultValue,
              ...((extraOpts ?? {}) as Record<string, unknown>),
            }
          : (optionsOrDefaultValue as TOptions | undefined);
      const selectorOptions = getSelectorOptions(options);
      const keys: string[] = (Array.isArray(key) ? key : [key]).map(
        (candidate: unknown) => toTranslationKey(candidate, selectorOptions)
      );
      for (const candidateKey of keys) {
        const result = resolveTranslation(
          getResolveParams(
            currentLanguage,
            getDefaultNamespaces(),
            candidateKey,
            options
          )
        );
        if (result !== undefined) return result;
      }

      const defaultValue = (options as Record<string, unknown> | undefined)
        ?.defaultValue;
      if (typeof defaultValue === 'string') {
        // A runtime default gets `{{name}}` / `{{price, number}}` interpolation only;
        // dialect constructs (`$t()`, plural blocks) belong in dictionaries, where
        // the build converts them — parsing them here would ship the parser.
        return resolveMessageNodeToString(
          defaultValue,
          getInterpolationValues(options, getEscapeValue()),
          currentLanguage as LocalesValues,
          undefined,
          'double-brace'
        );
      }

      return (
        defaultValue ??
        getMissingKey(
          keys[keys.length - 1] ?? '',
          currentOptions as MissingKeyOptions
        )
      );
    },

    async changeLanguage(language?: string, cb?: unknown) {
      const prev = currentLanguage;

      if (language) {
        currentLanguage = language;
        resolvedLanguage = undefined;
      }

      emit('languageChanged', currentLanguage, prev);
      const t = instance.t.bind(instance);

      (cb as ((err: unknown, t: unknown) => void) | undefined)?.(null, t);

      return t as unknown as Promise<I18nInterface['t']>;
    },

    /**
     * Seeds the instance with server-rendered state. Resources are ignored
     * (dictionaries are compiled by intlayer); the language is applied once.
     */
    hydrate(resources?: unknown, language?: string) {
      if ((currentOptions as { isClone?: boolean }).isClone) {
        return instance as unknown as I18nInterface;
      }
      if (resources !== undefined) warnIgnoredResources('i18next.hydrate');

      if (resources && !instance.initializedStoreOnce) {
        instance.initializedStoreOnce = true;
        initialized = true;
      }
      if (language && !instance.initializedLanguageOnce) {
        void instance.changeLanguage(language);
        instance.initializedLanguageOnce = true;
      }
      return instance as unknown as I18nInterface;
    },

    /**
     * Sets `resolvedLanguage` to `language` unless it is `cimode` / `dev`.
     * Every configured locale has its compiled dictionaries, so the first
     * candidate always has translations.
     */
    setResolvedLanguage(language?: string) {
      if (!language || ['cimode', 'dev'].includes(language)) return;
      resolvedLanguage = language;
    },

    exists(key: unknown, options?: unknown): boolean {
      return (
        resolveTranslation(
          getResolveParams(
            currentLanguage,
            getDefaultNamespaces(),
            toTranslationKey(key, getSelectorOptions(options)),
            options as TOptions
          )
        ) !== undefined
      );
    },

    /**
     * Returns a `t()` function bound to a fixed locale and namespace.
     * When `ns` matches a registered intlayer dictionary key, the returned
     * function's `key` parameter is typed to only accept valid dot-notation
     * paths for that dictionary, and its return type is resolved from the
     * content at that path. With a `keyPrefix`, keys are relative dot-paths
     * under the prefix.
     *
     * @example
     * ```ts
     * const tAbout = i18n.getFixedT(null, 'about');
     * tAbout('counter.label'); // ✓ typed key and return value
     * ```
     */
    getFixedT: ((
      language: string | readonly string[] | null,
      ns?: string | readonly string[] | null,
      keyPrefix?: unknown
    ) => {
      const fixedLng = Array.isArray(language)
        ? ((language[0] as string) ?? currentLanguage)
        : ((language as string) ?? currentLanguage);

      return (key: unknown, opts?: TOptions): string => {
        // Selectors (`$ => $.a.b`) are read with the fixed namespaces.
        const selectorOptions = getSelectorOptions({
          ...opts,
          ns: opts?.ns ?? ns ?? undefined,
        });
        const prefix =
          keyPrefix === undefined || keyPrefix === null || keyPrefix === ''
            ? undefined
            : toTranslationKey(keyPrefix, selectorOptions);
        const resolvedKey = toTranslationKey(key, selectorOptions);
        const fullKey = prefix ? `${prefix}.${resolvedKey}` : resolvedKey;
        return resolveKey(
          fixedLng,
          ns ?? getDefaultNamespaces(),
          fullKey,
          opts
        );
      };
    }) as TypedGetFixedT,

    use(module: unknown) {
      if ((module as { type?: string } | undefined)?.type === 'logger') {
        loggerModule = module as ConcreteLogger;
        return instance as unknown as I18nInterface;
      }
      (module as { init?: (i18n: I18nInterface) => void })?.init?.(
        instance as unknown as I18nInterface
      );
      return instance as unknown as I18nInterface;
    },

    on(event: string, handler: EventHandler) {
      observers[event] ??= new Map();
      observers[event].set(handler, (observers[event].get(handler) ?? 0) + 1);
      return instance as unknown as I18nInterface;
    },

    once(event: string, handler: EventHandler) {
      const wrapper: EventHandler = (...args) => {
        handler(...args);
        instance.off(event, wrapper);
      };
      instance.on(event, wrapper);
      return instance as unknown as I18nInterface;
    },

    off(event: string, handler?: EventHandler) {
      if (!handler) Reflect.deleteProperty(observers, event);
      else observers[event]?.delete(handler);
    },

    emit(eventName: string, ...args: unknown[]) {
      emit(eventName, ...args);
    },

    createInstance(opts?: InitOptions, _cb?: unknown) {
      return createInstance({ ...instanceOptions, ...opts });
    },

    cloneInstance(opts?: Record<string, unknown>, _cb?: unknown) {
      return createInstance({
        ...currentOptions,
        ...opts,
        isClone: true,
      } as InitOptions);
    },

    dir(language?: string): 'ltr' | 'rtl' {
      const direction = getHTMLTextDir(
        (language ?? currentLanguage) as LocalesValues
      );
      return direction === 'rtl' ? 'rtl' : 'ltr';
    },

    setDefaultNamespace(ns: string | readonly string[]) {
      currentOptions.defaultNS = ns;
    },

    hasLoadedNamespace(ns: string | readonly string[]): boolean {
      try {
        getIntlayer(
          (Array.isArray(ns) ? ns[0] : ns) as DictionaryKeys,
          currentLanguage as LocalesValues
        );
        return true;
      } catch {
        return false;
      }
    },

    async loadNamespaces(_ns: unknown) {},
    async loadLanguages(_lngs: unknown) {},
    loadResources(_cb?: unknown) {},
    async reloadResources() {},

    getDataByLanguage(_lng: string) {
      return undefined;
    },

    getResource(lng: string, ns: string, key: string): unknown {
      try {
        return navigatePath(
          getIntlayer(ns as DictionaryKeys, lng as LocalesValues),
          key
        );
      } catch {
        return undefined;
      }
    },

    addResource: () => instance as unknown as I18nInterface,
    addResources: () => instance as unknown as I18nInterface,
    addResourceBundle: () => instance as unknown as I18nInterface,
    hasResourceBundle: () => false,
    getResourceBundle: () => undefined,
    removeResourceBundle: () => instance as unknown as I18nInterface,

    toJSON() {
      return {
        options: currentOptions,
        store: {} as I18nInterface['store'],
        language: currentLanguage,
        languages: (config?.locales?.map(String) ?? [
          currentLanguage,
        ]) as readonly string[],
        resolvedLanguage: currentLanguage,
      };
    },
  };

  return instance as unknown as I18nInterface;
};
