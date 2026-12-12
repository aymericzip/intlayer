import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { isDeclaredLocale } from './getPrefix';
import { localizeHref } from './localizeHref';
import type { LocaleGetter } from './localizeNavigation';

/**
 * Localizes the `href` of an `<a>` element: for the locale its `hreflang`
 * names when it is a declared one (a link to another language), else for the
 * current locale. Values other than strings are returned as is.
 */
export type LocalizeAnchorHref = (href: unknown, hreflang?: unknown) => unknown;

/**
 * Builds the {@link LocalizeAnchorHref} of a side of the app, reading the
 * current locale from `getLocale`. For the integrations localizing the `<a>`
 * elements of the templates (Astro, Remix JSX).
 */
export const createLocalizeAnchorHref =
  (getLocale: LocaleGetter): LocalizeAnchorHref =>
  (href, hreflang) => {
    if (typeof href !== 'string') return href;

    const linkedLocale = isDeclaredLocale(hreflang as LocalesValues)
      ? (hreflang as LocalesValues)
      : getLocale();

    return localizeHref(href, linkedLocale);
  };
