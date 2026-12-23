import type { I18nContext } from '@lingui/react';
import { I18nClass } from './I18nClass';

/**
 * Builds the `useLingui()` result around an `I18nClass` bound to interpreted
 * dictionary content. Shared by the static and dynamic optimized variants.
 *
 * @param request - The context of the provider or of the server request, whose
 *   instance the result acts on (`activate()`, variables, runtime catalogs).
 *   An `IntlayerProvider` below it may render another locale: the result is then
 *   bound to that one.
 *
 * @internal
 */
export const createBoundLinguiContext = (
  locale: string,
  dictionaries: Record<string, unknown>,
  request?: I18nContext
): I18nContext => {
  const parent = request?.i18n;
  const implementation: unknown = parent;
  const instance =
    implementation instanceof I18nClass && implementation.locale === locale
      ? implementation.withDictionaries(dictionaries)
      : new I18nClass({
          locale,
          locales: parent?.locales,
          variables: parent?.variables,
          formatters: parent?.formatters,
          messages: parent && { [locale]: parent.messages },
        }).bindDictionaries(dictionaries);

  return {
    ...request,
    i18n: instance as unknown as I18nContext['i18n'],
    _: instance._.bind(instance) as I18nContext['_'],
  } as I18nContext;
};
