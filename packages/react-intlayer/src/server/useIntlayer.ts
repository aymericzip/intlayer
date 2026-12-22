import {
  resolveDictionaryArgument,
  readMaybeGetter,
} from '@intlayer/core/dictionaryManipulator';
import { getVisitorDictionaryFlagVariant } from '@intlayer/core/flags';
import type { MaybeGetter } from '@intlayer/types/dictionary';
import type {
  DeclaredLocales,
  DictionaryKeys,
  DictionarySelectorForKey,
  LocalesValues,
  ProviderVariant,
} from '@intlayer/types/module_augmentation';
import { readIntlayer } from '../readIntlayer';
import {
  IntlayerServerContext,
  IntlayerServerVariantContext,
} from './IntlayerServerProvider';
import { getServerContext } from './serverContext';

/**
 * On the server side, Hook that picking one dictionary by its key and return the content
 *
 * The second argument is either a locale or a selector object
 * (`{ item }`, `{ variant }`, optionally with `locale`).
 *
 * If the locale is not provided, it will use the locale from the server context
 */
export const useIntlayer = <
  const T extends DictionaryKeys,
  const A extends LocalesValues | DictionarySelectorForKey<T> = DeclaredLocales,
>(
  key: T,
  localeOrSelector?: MaybeGetter<A>,
  fallbackLocale?: DeclaredLocales
) => {
  const callArgument = readMaybeGetter(localeOrSelector);
  const contextLocale =
    getServerContext<LocalesValues>(IntlayerServerContext) ?? fallbackLocale;

  if (process.env.INTLAYER_DICTIONARY_SELECTOR !== 'false') {
    const contextVariant = getServerContext<ProviderVariant>(
      IntlayerServerVariantContext
    );

    return readIntlayer<T, A>(
      key,
      resolveDictionaryArgument({
        localeOrSelector: callArgument,
        contextLocale,
        contextVariant,
        flagVariant:
          process.env.INTLAYER_FLAG_CONTENT === 'false'
            ? undefined
            : getVisitorDictionaryFlagVariant(key as string, {
                locale: contextLocale as string | undefined,
              }),
        dictionaryKey: key as string,
      }) as A
    );
  }

  const localeTarget = (callArgument ?? contextLocale) as A;

  return readIntlayer<T, A>(key, localeTarget);
};
