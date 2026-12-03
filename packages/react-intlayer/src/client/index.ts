/**
 * Client-side exports for internal package use.
 *
 * Note: This file is used by other packages that import from 'react-intlayer/client'.
 * The main package index.ts imports directly from individual files to avoid circular dependencies.
 */

export type { IntlayerProviderProps } from './IntlayerProvider';
export {
  IntlayerClientContext,
  IntlayerProvider,
  IntlayerProviderContent,
  useIntlayerContext,
} from './IntlayerProvider';
export { DynamicDictionaryCollectorContext } from './dynamicDictionaryCollectorContext';
export {
  createDynamicDictionaryCollector,
  type DynamicDictionaryCollector,
} from './dynamicDictionaryTransfer';
export { setDynamicEntryLocale } from './dynamicEntryLocale';
export { t } from './t';
export { useDictionary } from './useDictionary';
export { useDictionaryAsync } from './useDictionaryAsync';
export { useDictionaryDynamic } from './useDictionaryDynamic';
export { useI18n } from './useI18n';
export { useIntlayer } from './useIntlayer';
export { useLoadDynamic } from './useLoadDynamic';
export { useLocale } from './useLocale';
export { useLocaleBase } from './useLocaleBase';
export {
  localeCookie,
  localeInStorage,
  setLocaleCookie,
  setLocaleInStorage,
  useLocaleCookie,
  useLocaleStorage,
} from './useLocaleStorage';
export { usePathname } from './usePathname';
export { useRewriteURL } from './useRewriteURL';
