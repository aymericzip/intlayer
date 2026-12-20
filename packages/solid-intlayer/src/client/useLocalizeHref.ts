import {
  type Href,
  type LocalizedHref,
  localizeHref,
} from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { type Accessor, useContext } from 'solid-js';
import { IntlayerClientContext } from './IntlayerProvider';

/** Localizes a router destination for the locale it was bound to. */
export type LocalizeHref = <T extends Href | null | undefined>(
  href: T
) => LocalizedHref<T>;

/**
 * Returns a function localizing a destination for the current locale, for
 * elements `localize` does not wrap. It reads the locale when called: inside
 * JSX, the destination follows locale changes.
 *
 * @param locale - Locale to localize for instead of the current one. An
 *   accessor keeps it reactive.
 *
 * @example
 * ```tsx
 * const localizeHref = useLocalizeHref();
 *
 * <a href={localizeHref('/about')}>About</a>; // href="/fr/about"
 * ```
 */
export const useLocalizeHref = (
  locale?: LocalesValues | Accessor<LocalesValues | undefined>
): LocalizeHref => {
  const context = useContext(IntlayerClientContext);

  return ((href) =>
    localizeHref(
      href,
      ((typeof locale === 'function' ? locale() : locale) ??
        context?.locale?.()) as LocalesValues
    )) as LocalizeHref;
};
