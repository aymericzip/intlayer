import type { LocalesValues } from '@intlayer/types/module_augmentation';

/** Locale the framework provider last rendered, read by `awaitDynamicEntry`. */
let providerLocale: LocalesValues | undefined;

/**
 * Called on each render of a framework provider whose bundler makes dynamic
 * entry points async (Next.js): later entry points, such as a prefetched
 * route, wait for the chunks of this locale before their components render.
 *
 * Kept apart from `awaitDynamicEntry`, so a page reading no dynamic dictionary
 * in the browser ships this setter only.
 */
export const setDynamicEntryLocale = (
  locale: LocalesValues | undefined
): void => {
  providerLocale = locale;
};

/** The locale of the last provider render, `undefined` before the first one. */
export const getDynamicEntryLocale = (): LocalesValues | undefined =>
  providerLocale;
