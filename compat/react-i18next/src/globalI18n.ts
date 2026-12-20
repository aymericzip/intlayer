import type { i18n } from 'i18next';

/**
 * The i18n instance registered through `initReactI18next` / `setI18n`.
 *
 * Kept apart from `helpers.tsx` so the translation API can read its options
 * (e.g. `fallbackNS`) without an import cycle through `useTranslation`.
 */
let globalI18n: i18n | null = null;

/** Last language the registered instance announced through `languageChanged`. */
let changedLanguage: string | undefined;

const languageListeners = new Set<() => void>();

const notifyLanguageListeners = (): void => {
  for (const listener of languageListeners) listener();
};

const handleLanguageChanged = (language: unknown): void => {
  changedLanguage = typeof language === 'string' ? language : undefined;
  notifyLanguageListeners();
};

/**
 * Registers the i18n instance, as react-i18next's `setI18n` does, and follows
 * its language: `init({ lng })` and `changeLanguage()` reach the React tree.
 */
export const setI18n = (instance: i18n): void => {
  if (instance === globalI18n) return;

  globalI18n?.off?.('languageChanged', handleLanguageChanged);
  globalI18n?.off?.('initialized', notifyLanguageListeners);

  globalI18n = instance;
  changedLanguage = undefined;

  instance?.on?.('languageChanged', handleLanguageChanged);
  instance?.on?.('initialized', notifyLanguageListeners);
  notifyLanguageListeners();
};

/** Returns the registered i18n instance (`null` before registration). */
export const getI18n = (): i18n => globalI18n as i18n;

/**
 * Language explicitly given to the registered instance (`changeLanguage()`,
 * else `init({ lng })`), or `undefined` when it was never set — the provider's
 * locale then applies.
 */
export const getInstanceLanguage = (): string | undefined =>
  changedLanguage ?? (globalI18n?.options?.lng as string | undefined);

/** `useSyncExternalStore` subscription to {@link getInstanceLanguage}. */
export const subscribeToInstanceLanguage = (
  listener: () => void
): (() => void) => {
  languageListeners.add(listener);
  return () => {
    languageListeners.delete(listener);
  };
};
