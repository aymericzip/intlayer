// Same names as the `react-server` entry: no component is async in this layer
export { getDictionaryAsync as awaitDictionary } from 'react-intlayer';
export {
  getDictionary,
  getDictionaryAsync,
  getIntlayer,
  IntlayerClientContext,
  type IntlayerNode,
  IntlayerProvider,
  type IntlayerProviderProps,
  localeInStorage,
  setLocaleInStorage,
  t,
  useDictionary,
  useDictionaryAsync,
  useDictionaryDynamic,
  useI18n,
  useIntlayer,
  useLoadDynamic,
  useLocaleStorage,
} from 'react-intlayer';
export * from './client/index';
export { generateStaticParams } from './generateStaticParams';
export type {
  LocalParams,
  LocalPromiseParams,
  Next14LayoutIntlayer,
  Next14PageIntlayer,
  Next15LayoutIntlayer,
  Next15PageIntlayer,
  NextLayoutIntlayer,
  NextPageIntlayer,
} from './types/index';
