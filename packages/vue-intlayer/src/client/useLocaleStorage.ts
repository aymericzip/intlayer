import {
  getCachedLocaleFromStorageClient,
  getLocaleFromStorageClient,
  LocaleStorageClient,
  localeStorageOptions,
  setLocaleInStorageClient as setLocaleInStorageCore,
} from '@intlayer/core/utils';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { computed, getCurrentInstance, onMounted, ref } from 'vue';

/**
 * Reads the locale persisted in the browser storage (cookie, localStorage…).
 *
 * Unlike `localeInStorage`, read on first call rather than at import, then
 * cached until the next `setLocaleInStorage`. Never cached on the server.
 */
export const getLocaleInStorage = getCachedLocaleFromStorageClient;

/**
 * Get the locale cookie
 *
 * Read once at import time; marked pure so bundlers drop the read when nothing
 * imports it.
 */
export const localeInStorage =
  /* @__PURE__ */ getLocaleFromStorageClient(localeStorageOptions);
/**
 * Set the locale cookie
 */
export const setLocaleInStorage = (
  locale: LocalesValues,
  isCookieEnabled: boolean
) =>
  setLocaleInStorageCore(locale, {
    ...localeStorageOptions,
    isCookieEnabled,
  });

/**
 * Composable that provides the locale storage and a function to set it.
 *
 * In a component, `localeStorage` is `undefined` until mounted: the server
 * cannot read the browser storage, so hydration renders what it rendered.
 */
export const useLocaleStorage = (isCookieEnabled?: boolean) => {
  const storage = LocaleStorageClient({
    ...localeStorageOptions,
    isCookieEnabled,
  });

  // The storage is not reactive: bumped on each write to read it again
  const storageVersion = ref(0);
  // Outside a component nothing is hydrated: read the storage at once
  const isStorageReadable = ref(!getCurrentInstance());

  if (!isStorageReadable.value) {
    onMounted(() => {
      isStorageReadable.value = true;
    });
  }

  return {
    localeStorage: computed(() => {
      void storageVersion.value;

      if (!isStorageReadable.value) return undefined;

      return storage.getLocale();
    }),
    setLocaleStorage: (locale: LocalesValues) => {
      storage.setLocale(locale);
      storageVersion.value += 1;
    },
  };
};
