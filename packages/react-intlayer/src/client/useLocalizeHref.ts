'use client';

import {
  type Href,
  type LocalizedHref,
  localizeHref,
} from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { useCallback, useContext } from 'react';
import { IntlayerClientContext } from './IntlayerProvider';

/** Localizes a router destination for the locale it was bound to. */
export type LocalizeHref = <T extends Href | null | undefined>(
  href: T
) => LocalizedHref<T>;

/**
 * Returns a function localizing a destination for the current locale, for
 * elements `localize` does not wrap (a plain `<a>`, a `window.location`).
 *
 * @param locale - Locale to localize for instead of the current one.
 *
 * @example
 * ```tsx
 * const localizeHref = useLocalizeHref();
 *
 * return <a href={localizeHref('/about')}>About</a>; // href="/fr/about"
 * ```
 */
export const useLocalizeHref = (locale?: LocalesValues): LocalizeHref => {
  const { locale: currentLocale } = useContext(IntlayerClientContext);
  const targetLocale = locale ?? currentLocale;

  const localizeForLocale: LocalizeHref = useCallback(
    (href) => localizeHref(href, targetLocale),
    [targetLocale]
  );

  return localizeForLocale;
};
