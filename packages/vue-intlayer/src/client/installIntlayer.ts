import { internationalization } from '@intlayer/config/built';
import { setIntlayerIdentifier } from '@intlayer/config/client';
import type { LiveTransferCollector } from '@intlayer/core/live';
import type { Locale } from '@intlayer/types/allLocales';
import type {
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import {
  type App,
  hasInjectionContext,
  inject,
  type Ref,
  readonly,
  ref,
} from 'vue';
import { getLocaleInStorage } from './useLocaleStorage';

export const INTLAYER_SYMBOL = Symbol('intlayer');

/**
 * Singleton instance
 */
let instance: IntlayerProvider | null = null;

export type IntlayerProvider = {
  locale: Ref<Locale>;
  setLocale: (locale: LocalesValues) => void;
  /**
   * Ambient variant applied to every dictionary read in the app, the same way
   * `locale` is. Overridden per call by an explicit selector.
   */
  variant: Ref<ProviderVariant | undefined>;
  setVariant: (variant: ProviderVariant | undefined) => void;
  isCookieEnabled?: boolean;
  /**
   * Chooses and sends the live content (`intlayer live`) of the current server
   * render. Absent in the browser and without a framework sending it.
   */
  liveTransferCollector?: LiveTransferCollector;
};

/**
 * Builds a provider holding its own locale and variant.
 */
const createIntlayerProvider = (
  locale: LocalesValues | undefined,
  isCookieEnabled: boolean,
  variant: ProviderVariant | undefined
): IntlayerProvider => {
  const { defaultLocale } = internationalization ?? {};

  // Returning visitors keep their language when no locale is passed
  const targetLocale = ref<Locale>(
    (locale as Locale) ?? getLocaleInStorage() ?? defaultLocale
  );

  const setLocale = (newLocale: LocalesValues) => {
    targetLocale.value = newLocale as Locale;
  };

  const targetVariant = ref<ProviderVariant | undefined>(variant);

  const setVariant = (newVariant: ProviderVariant | undefined) => {
    targetVariant.value = newVariant;
  };

  return {
    locale: readonly(targetLocale),
    setLocale,
    variant: readonly(targetVariant) as Ref<ProviderVariant | undefined>,
    setVariant,
    isCookieEnabled,
  };
};

/** No `window`: the app renders on the server, one app per request. */
const isServerSide = (): boolean => typeof window === 'undefined';

/**
 * Create and return a single IntlayerProvider instance.
 *
 * On the server, each app installed with `installIntlayer` has its own
 * provider, so concurrent requests never share a locale: called where `inject`
 * works (component setup, router guard, `app.runWithContext`), this returns
 * the provider of the current app.
 */
export const createIntlayerClient = (
  locale?: LocalesValues,
  isCookieEnabled = true,
  variant?: ProviderVariant
): IntlayerProvider => {
  if (isServerSide() && hasInjectionContext()) {
    const appProvider = inject<IntlayerProvider | null>(INTLAYER_SYMBOL, null);

    if (appProvider) return appProvider;
  }

  if (instance) return instance;

  setIntlayerIdentifier();

  instance = createIntlayerProvider(locale, isCookieEnabled, variant);

  return instance;
};

/**
 * Vue plugin to install Intlayer in your application.
 *
 * It provides the Intlayer context to your app and enables the use of composables
 * like `useIntlayer` and `useLocale`.
 *
 * @param app - The Vue application instance.
 * @param options.locale - Initial locale to use. Applied to the browser client
 *   when another app already created it.
 * @param options.isCookieEnabled - Whether to store the locale in cookies.
 * @param options.variant - Ambient variant applied to every dictionary read in
 *   the app — for a dimension fixed for the whole session (tenant, school type,
 *   plan tier…) that no component should have to pass by hand. Accepts a name
 *   (`'school1'`), an ordered preference chain (`['school1', 'default']`), or a
 *   per-key map (`{ key1: 'school1', default: 'base' }`). A plain object is
 *   always the per-key map; nest a structured variant as
 *   `{ default: { id: 'prod_abc' } }`. A call-site selector always wins.
 * @param options.liveTransferCollector - Server render only: collects the live
 *   content read, which the caller must send to the browser (`nuxt-intlayer`).
 * @returns The Vue application instance.
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { installIntlayer } from 'vue-intlayer';
 * import App from './App.vue';
 *
 * const app = createApp(App);
 *
 * installIntlayer(app);
 *
 * app.mount('#app');
 * ```
 */
export const installIntlayer = (
  app: App,
  options?: {
    locale?: LocalesValues;
    isCookieEnabled?: boolean;
    variant?: ProviderVariant;
    liveTransferCollector?: LiveTransferCollector;
  }
) => {
  const { locale, isCookieEnabled, variant, liveTransferCollector } =
    options ?? {};

  // A server process renders many requests: a shared provider would let
  // concurrent renders overwrite each other's locale
  const client = isServerSide()
    ? {
        ...createIntlayerProvider(locale, isCookieEnabled ?? true, variant),
        liveTransferCollector,
      }
    : createIntlayerClient(locale, isCookieEnabled, variant);

  // The browser client is shared: a later app (an Astro island mounted after a
  // client-side navigation) brings the locale of the new page
  if (locale && client.locale.value !== locale) client.setLocale(locale);

  app.provide(INTLAYER_SYMBOL, client);

  if (process.env.INTLAYER_EDITOR_ENABLED !== 'false') {
    import('../editor/useEditor')
      .then(({ useEditor }) => {
        useEditor(app);
      })
      .catch(() => {});
  }

  if (process.env.INTLAYER_ANALYTICS_ENABLED !== 'false') {
    import('../analytics/useAnalytics')
      .then(({ useAnalytics }) => {
        useAnalytics(app);
      })
      .catch(() => {});
  }

  // Development only, like the Vue devtools
  if (
    process.env.NODE_ENV !== 'production' &&
    process.env.INTLAYER_DEVTOOLS_ENABLED !== 'false'
  ) {
    import('../devtools')
      .then(({ enableIntlayerDevtools }) => {
        enableIntlayerDevtools(app);
      })
      .catch(() => {});
  }

  return app;
};

/**
 * Vue plugin object for Intlayer. Can be used with `app.use(intlayer)`.
 *
 * @example
 * ```ts
 * import { createApp } from 'vue';
 * import { intlayer } from 'vue-intlayer';
 * import App from './App.vue';
 *
 * const app = createApp(App);
 * app.use(intlayer);
 * app.mount('#app');
 * ```
 */
export const intlayer: {
  install: typeof installIntlayer;
} = {
  install: installIntlayer,
};
