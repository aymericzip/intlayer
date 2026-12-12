import { internationalization } from '@intlayer/config/built';
import {
  type Href,
  type LocalizedHref,
  localizeHref,
} from '@intlayer/core/localization';
import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { inject, type MaybeRefOrGetter, toValue } from 'vue';
import { INTLAYER_SYMBOL, type IntlayerProvider } from './installIntlayer';

/** Localizes a router destination for the locale it was bound to. */
export type LocalizeHref = <T extends Href | null | undefined>(
  href: T
) => LocalizedHref<T>;

/**
 * Composable returning a function localizing a destination for the current
 * locale, for elements `localize` does not wrap (a plain `<a>`). Called in a
 * template or a `computed`, the destination follows locale changes.
 *
 * @param locale - Locale to localize for instead of the current one. A ref
 *   or a getter keeps it reactive.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * import { useLocalizeHref } from 'vue-intlayer/navigation';
 *
 * const localizeHref = useLocalizeHref();
 * </script>
 *
 * <template>
 *   <a :href="localizeHref('/about')">About</a>
 * </template>
 * ```
 */
export const useLocalizeHref = (
  locale?: MaybeRefOrGetter<LocalesValues | undefined>
): LocalizeHref => {
  const intlayer = inject<IntlayerProvider | undefined>(
    INTLAYER_SYMBOL,
    undefined
  );

  return ((href) =>
    localizeHref(
      href,
      (toValue(locale) ??
        intlayer?.locale?.value ??
        internationalization?.defaultLocale) as LocalesValues
    )) as LocalizeHref;
};
