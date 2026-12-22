import { InjectionToken, inject, type Signal, signal } from '@angular/core';
import { internationalization } from '@intlayer/config/built';
import { setIntlayerIdentifier } from '@intlayer/config/client';
import type {
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import { getLocaleInStorage } from './useLocaleStorage';

export class IntlayerProvider {
  isCookieEnabled = signal(true);
  private _locale = signal<LocalesValues>(
    internationalization.defaultLocale as LocalesValues
  );

  private _variant = signal<ProviderVariant | undefined>(undefined);

  readonly locale: Signal<LocalesValues> = this._locale.asReadonly();

  /**
   * Ambient variant applied to every dictionary read in the app, the same way
   * `locale` is. Overridden per call by an explicit selector.
   */
  readonly variant: Signal<ProviderVariant | undefined> =
    this._variant.asReadonly();

  constructor() {
    setIntlayerIdentifier();
  }

  setLocale = (locale: LocalesValues) => {
    this._locale.set(locale);
  };

  setVariant = (variant: ProviderVariant | undefined) => {
    this._variant.set(variant);
  };
}

export const INTLAYER_TOKEN = new InjectionToken<IntlayerProvider>('intlayer');

/** No `window`: the app renders on the server, one app per request. */
export const isServerSide = (): boolean => typeof window === 'undefined';

/**
 * Builds a provider holding its own locale, variant and cookie setting.
 */
export const createIntlayerProvider = (
  locale?: LocalesValues,
  isCookieEnabled = true,
  variant?: ProviderVariant
): IntlayerProvider => {
  const provider = new IntlayerProvider();

  // Returning visitors keep their language when no locale is passed
  const initialLocale = locale ?? getLocaleInStorage();

  if (initialLocale) {
    provider.setLocale(initialLocale);
  }
  if (variant !== undefined) {
    provider.setVariant(variant);
  }
  provider.isCookieEnabled.set(isCookieEnabled);

  return provider;
};

/**
 * Provider of the current injector, or `undefined` outside an injection
 * context (`inject` throws there) or when Intlayer is not provided.
 */
export const injectIntlayerProvider = (): IntlayerProvider | undefined => {
  try {
    return inject(INTLAYER_TOKEN, { optional: true }) ?? undefined;
  } catch {
    return undefined;
  }
};

/**
 * Singleton instance, browser only
 */
let instance: IntlayerProvider | null = null;

/**
 * Create and return a single IntlayerProvider instance.
 *
 * On the server, each app bootstrapped with `provideIntlayer` has its own
 * provider, so concurrent renders never share a locale: called in an
 * injection context (component constructor, guard, `runInInjectionContext`),
 * this returns the provider of the current app.
 */
export const createIntlayerClient = (
  locale?: LocalesValues,
  isCookieEnabled = true,
  variant?: ProviderVariant
): IntlayerProvider => {
  if (isServerSide()) {
    const appProvider = injectIntlayerProvider();

    if (appProvider) return appProvider;
  }

  if (instance) return instance;

  instance = createIntlayerProvider(locale, isCookieEnabled, variant);

  return instance;
};
