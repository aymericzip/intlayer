import { internationalization } from '@intlayer/config/built';
import { resolveInterpreterLocale } from '@intlayer/core/interpreter';
import type { Locale } from '@intlayer/types/allLocales';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import {
  derived,
  get,
  type Readable,
  type Writable,
  writable,
} from 'svelte/store';

export interface IntlayerStoreType {
  locale: Locale;
}

const defaultLocale = internationalization?.defaultLocale as Locale;

// Create the main intlayer store
const createIntlayerStore = () => {
  // Without a provider, returning visitors keep their persisted locale
  const { subscribe, set, update }: Writable<IntlayerStoreType> = writable({
    locale: resolveInterpreterLocale() as Locale,
  });

  return {
    subscribe,
    setLocale: (locale: LocalesValues) =>
      update((store) => ({ ...store, locale: locale as Locale })),
    getLocale: (): Readable<Locale> =>
      derived({ subscribe }, ($store) => $store.locale),
    reset: () =>
      set({
        locale: defaultLocale,
      }),
  };
};

export const intlayerStore = createIntlayerStore();

/** The current locale, readable anywhere (not only in a component). */
export const getStoreLocale = (): Locale => get(intlayerStore).locale;
