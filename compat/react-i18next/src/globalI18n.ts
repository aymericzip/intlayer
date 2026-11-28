import type { i18n } from 'i18next';

/**
 * The i18n instance registered through `initReactI18next` / `setI18n`.
 *
 * Kept apart from `helpers.tsx` so the translation API can read its options
 * (e.g. `fallbackNS`) without an import cycle through `useTranslation`.
 */
let globalI18n: i18n | null = null;

/** Registers the i18n instance, as react-i18next's `setI18n` does. */
export const setI18n = (instance: i18n): void => {
  globalI18n = instance;
};

/** Returns the registered i18n instance (`null` before registration). */
export const getI18n = (): i18n => globalI18n as i18n;
