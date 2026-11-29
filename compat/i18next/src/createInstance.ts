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
import {
  getInterpolationValues,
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

  /** `createInstance` options, with every later `init()` merged in. */
  const currentOptions: InitOptions = withDerivedDefaultNamespace({
    ...instanceOptions,
  });

  let currentLanguage: string =
    (currentOptions.lng as string) ?? config?.defaultLocale ?? 'en';

  const listeners = new Map<string, Set<EventHandler>>();
  let initialized = false;

  const emit = (event: string, ...args: unknown[]) => {
    listeners.get(event)?.forEach((h) => {
      h(...args);
    });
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

    return key;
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
      return currentLanguage;
    },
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
      Object.assign(currentOptions, withDerivedDefaultNamespace(opts));
      if (opts.lng) currentLanguage = opts.lng as string;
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
      const keys: string[] = Array.isArray(key)
        ? (key as string[])
        : [String(key)];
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

      return defaultValue ?? (Array.isArray(key) ? key[key.length - 1] : key);
    },

    async changeLanguage(language?: string, cb?: unknown) {
      const prev = currentLanguage;

      if (language) currentLanguage = language;

      emit('languageChanged', currentLanguage, prev);
      const t = instance.t.bind(instance);

      (cb as ((err: unknown, t: unknown) => void) | undefined)?.(null, t);

      return t as unknown as Promise<I18nInterface['t']>;
    },

    exists(key: string, options?: unknown): boolean {
      return (
        resolveTranslation(
          getResolveParams(
            currentLanguage,
            getDefaultNamespaces(),
            key,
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
      keyPrefix?: string
    ) => {
      const fixedLng = Array.isArray(language)
        ? ((language[0] as string) ?? currentLanguage)
        : ((language as string) ?? currentLanguage);

      return (key: string, opts?: TOptions): string => {
        const fullKey = keyPrefix ? `${keyPrefix}.${key}` : key;
        return resolveKey(
          fixedLng,
          ns ?? getDefaultNamespaces(),
          fullKey,
          opts
        );
      };
    }) as TypedGetFixedT,

    use(module: unknown) {
      (module as { init?: (i18n: I18nInterface) => void })?.init?.(
        instance as unknown as I18nInterface
      );
      return instance as unknown as I18nInterface;
    },

    on(event: string, handler: EventHandler) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(handler);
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
      if (!handler) listeners.delete(event);
      else listeners.get(event)?.delete(handler);
    },

    emit(eventName: string, ...args: unknown[]) {
      emit(eventName, ...args);
    },

    createInstance(opts?: InitOptions, _cb?: unknown) {
      return createInstance({ ...instanceOptions, ...opts });
    },

    cloneInstance(opts?: Record<string, unknown>, _cb?: unknown) {
      return createInstance({ ...currentOptions, ...opts });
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
