import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { IInterpreterPluginPreact } from './plugins';

declare module '@intlayer/core/interpreter' {
  interface IInterpreterPlugin<
    T,
    S,
    L extends LocalesValues,
  > extends IInterpreterPluginPreact<T, S, L> {}
}

export {
  AnalyticsProvider,
  type ConversionParams,
  type ExperimentState,
  useAnalytics,
  useConversion,
  useExperiment,
} from './analytics/index';
export {
  IntlayerClientContext,
  IntlayerProvider,
  IntlayerProviderContent,
  type IntlayerProviderProps,
  localeCookie,
  setLocaleCookie,
  setLocaleInStorage,
  t,
  useDictionary,
  useDictionaryAsync,
  useDictionaryDynamic,
  useIntlayer,
  useIntlayerContext,
  useLoadDynamic,
  useLocale,
  useLocaleBase,
  useLocaleCookie,
  useLocaleStorage,
  usePathname,
} from './client/index';
export { getDictionary } from './getDictionary';
export { getDictionaryAsync } from './getDictionaryAsync';
export { getIntlayer } from './getIntlayer';

export type { IntlayerNode } from './IntlayerNode';
