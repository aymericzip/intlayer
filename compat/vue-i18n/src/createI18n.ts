import { log } from '@intlayer/config/built';
import * as ANSIColors from '@intlayer/config/colors';
import { colorize, getAppLogger } from '@intlayer/config/logger';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import type { App, InjectionKey, WritableComputedRef } from 'vue';
import { computed, inject } from 'vue';
import type { createI18n as _createI18n, I18n } from 'vue-i18n';
import {
  createIntlayerClient,
  INTLAYER_SYMBOL,
  installIntlayer,
  useLocale,
} from 'vue-intlayer';
import { DatetimeFormat, NumberFormat, Translation } from './components';
import {
  type ComposerOptions,
  createComposer,
  getAvailableLocales,
  provideLocalComposer,
} from './composer';
import type { LooseComposer, TypedComposer } from './typedComposer';
import { vTDirective } from './vTDirective';

export const VERSION = '9.13.1';
export const I18nInjectionKey: InjectionKey<I18n> = Symbol('global-i18n');

/** Options of `app.use(i18n, options)`. */
type InstallOptions = { globalInstall?: boolean };

export const createI18n: typeof _createI18n = ((
  options: Record<string, unknown> = {}
) => {
  if (
    options.messages !== undefined &&
    process.env.NODE_ENV === 'development'
  ) {
    getAppLogger({ log })(
      `${colorize('createI18n', ANSIColors.CYAN)}: the ${colorize('`messages`', ANSIColors.CYAN)} option is used as a fallback. For optimal bundle size, remove the locale JSON imports and use ${colorize('useDictionary', ANSIColors.CYAN)} or compile your intlayer dictionaries instead:\n  ${colorize('Before:', ANSIColors.GREY)} createI18n({ messages: { en, fr, … } })\n  ${colorize('After: ', ANSIColors.GREY)} createI18n({})`
    );
  }

  const client = createIntlayerClient(options.locale as LocalesValues);
  const currentLocale = (): string => String(client.locale.value);

  /** Writable ref matching vue-i18n's composition-mode `global.locale`. */
  const localeRef: WritableComputedRef<string> = computed({
    get: () => currentLocale(),
    set: (newLocale: string) => {
      client.setLocale(newLocale as LocalesValues);
    },
  });

  const global = createComposer({
    locale: localeRef,
    availableLocales: getAvailableLocales(),
    isGlobal: true,
    options: options as ComposerOptions,
  });

  /** Legacy Options-API facade (`this.$i18n`) with a string `locale`. */
  const legacyI18n = {
    get locale(): string {
      return currentLocale();
    },
    set locale(newLocale: string) {
      client.setLocale(newLocale as LocalesValues);
    },
    get availableLocales(): string[] {
      return getAvailableLocales();
    },
    t: global.t,
    tc: global.tc,
    te: global.te,
    tm: global.tm,
    rt: global.rt,
    d: global.d,
    n: global.n,
  };

  const i18nInstance = {
    global,
    mode: options.legacy === true ? 'legacy' : 'composition',
    __optionsMessages: options.messages,
    install(app: App, installOptions: InstallOptions = {}) {
      // A framework integration (nuxt-intlayer) may have installed it already.
      const isIntlayerInstalled = INTLAYER_SYMBOL in app._context.provides;

      if (!isIntlayerInstalled) {
        installIntlayer(app, {
          locale: options.locale as LocalesValues,
        });
      }

      app.provide(I18nInjectionKey, i18nInstance as unknown as I18n);

      // Legacy API support ($t / $tc / $te / $tm / $rt / $d / $n / $i18n)
      const globalProperties = app.config.globalProperties as Record<
        string,
        unknown
      >;
      globalProperties.$t = global.t;
      globalProperties.$tc = global.tc;
      globalProperties.$te = global.te;
      globalProperties.$tm = global.tm;
      globalProperties.$rt = global.rt;
      globalProperties.$d = global.d;
      globalProperties.$n = global.n;
      globalProperties.$i18n = legacyI18n;

      if (installOptions.globalInstall ?? true) {
        for (const name of ['i18n-t', 'I18nT'])
          app.component(name, Translation);
        for (const name of ['i18n-n', 'I18nN']) {
          app.component(name, NumberFormat);
        }
        for (const name of ['i18n-d', 'I18nD']) {
          app.component(name, DatetimeFormat);
        }
      }

      app.directive('t', vTDirective(i18nInstance as unknown as I18n));
    },
    /**
     * Releases the instance. Its composer holds no effect scope of its own:
     * the locale lives in the intlayer client.
     */
    dispose() {},
  };

  return i18nInstance as unknown as I18n;
}) as typeof _createI18n;

/**
 * Overload set for {@link useI18n}: with a `namespace` option the composer is
 * fully typed against that dictionary (keys and return values); without one
 * the root scope applies — the first segment of each key designates the
 * dictionary (`t('about.title')`).
 */
type UseI18n = {
  <N extends DictionaryKeys>(
    options: Record<string, unknown> & { namespace: N }
  ): TypedComposer<N>;
  (
    options?: Record<string, unknown> & { namespace?: undefined }
  ): LooseComposer;
};

/**
 * Composable providing a typed `t()` function scoped to a dictionary namespace.
 * Pass `{ namespace: 'myDict' }` to restrict keys to valid dot-notation paths
 * within that intlayer dictionary (autocompleted and validated at compile
 * time) and resolve return types from the content at each path.
 *
 * Supports vue-i18n's full message syntax: named (`{name}`) and list (`{0}`)
 * interpolation, pipe choice messages (`'car | cars'` with a count argument),
 * plus `te`/`tm`/`rt` and `Intl`-backed `d()`/`n()` formatters. Formats,
 * missing / post-translation handlers and option flags behave as on the
 * global composer.
 *
 * @example
 * ```ts
 * const { t } = useI18n({ namespace: 'about' });
 * t('counter.label'); // ✓ typed key and return value
 * t('apples', 5); // pipe plural choice
 * ```
 */
export const useI18n = ((
  options?: Record<string, unknown> & { namespace?: string }
) => {
  const { locale: currentLocale, setLocale, availableLocales } = useLocale();
  const instance = inject(I18nInjectionKey, undefined) as unknown as
    | { global: unknown; __optionsMessages?: Record<string, unknown> }
    | undefined;

  // Without local options, upstream returns the global composer.
  const isLocal =
    options?.useScope === 'local' ||
    options?.namespace !== undefined ||
    options?.messages !== undefined ||
    options?.datetimeFormats !== undefined ||
    options?.numberFormats !== undefined;
  if (instance && !isLocal) return instance.global;

  const localeRef = computed({
    get: () => currentLocale.value as string,
    set: (newLocale: string) => {
      setLocale(newLocale as LocalesValues);
    },
  });

  const composer = createComposer({
    locale: localeRef,
    availableLocales: availableLocales as string[],
    namespace: options?.namespace,
    isGlobal: false,
    options: {
      messages: instance?.__optionsMessages,
      ...(options as ComposerOptions | undefined),
    },
  });

  // Without local options, upstream's components format with the global one
  if (isLocal) provideLocalComposer(composer);

  return composer;
}) as UseI18n;
