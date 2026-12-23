import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { IInterpreterPluginReact } from './plugins';

declare module '@intlayer/core/interpreter' {
  interface IInterpreterPlugin<
    T,
    S,
    L extends LocalesValues,
  > extends IInterpreterPluginReact<T, S, L> {}
}

// Import directly from individual files to avoid circular dependency issues
export type { IntlayerProviderProps } from './client/IntlayerProvider';
export {
  IntlayerClientContext,
  IntlayerProvider,
  IntlayerProviderBase,
  IntlayerProviderContent,
  useIntlayerContext,
} from './client/IntlayerProvider';
export { DynamicDictionaryCollectorContext } from './client/dynamicDictionaryCollectorContext';
export {
  createDynamicDictionaryCollector,
  type DynamicDictionaryCollector,
} from './client/dynamicDictionaryTransfer';
export { setDynamicEntryLocale } from './client/dynamicEntryLocale';
export { t } from './client/t';
export { useDictionary } from './client/useDictionary';
export { useDictionaryAsync } from './client/useDictionaryAsync';
export { useDictionaryDynamic } from './client/useDictionaryDynamic';
export { useI18n } from './client/useI18n';
export { useIntlayer } from './client/useIntlayer';
export { useLoadDynamic } from './client/useLoadDynamic';
export type { UseLocaleProps, UseLocaleResult } from './client/useLocale';
export { useLocale } from './client/useLocale';
export { useLocaleBase } from './client/useLocaleBase';
export {
  localeInStorage,
  setLocaleInStorage,
  useLocaleStorage,
} from './client/useLocaleStorage';
export { usePathname } from './client/usePathname';
export { useRewriteURL } from './client/useRewriteURL';
export { getDictionary } from './getDictionary';
export { getDictionaryAsync } from './getDictionaryAsync';
export { getIntlayer } from './getIntlayer';
export type { IntlayerNode } from './IntlayerNode';
