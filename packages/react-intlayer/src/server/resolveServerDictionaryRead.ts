import {
  type DictionaryRead,
  resolveDictionaryRead,
} from '@intlayer/core/dictionaryManipulator';
import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import type { DictionarySelector } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import {
  IntlayerServerContext,
  IntlayerServerVariantContext,
} from './IntlayerServerProvider';
import { getServerContext } from './serverContext';

/**
 * Locale and selector a server read of `dictionaryKey` resolves to, from the
 * call site, the request context and the feature flags.
 */
export const resolveServerDictionaryRead = (
  dictionaryKey: string,
  localeOrSelector: LocalesValues | DictionarySelector | undefined,
  fallbackLocale: DeclaredLocales | undefined
): DictionaryRead => {
  const contextLocale =
    getServerContext<LocalesValues>(IntlayerServerContext) ?? fallbackLocale;

  return resolveDictionaryRead({
    localeOrSelector,
    contextLocale,
    contextVariant: getServerContext<ProviderVariant>(
      IntlayerServerVariantContext
    ),
    flagVariant:
      process.env.INTLAYER_FLAG_CONTENT === 'false'
        ? undefined
        : getVisitorDictionaryFlagVariant(dictionaryKey, {
            locale: contextLocale as string | undefined,
          }),
    dictionaryKey,
  });
};
