import type { LocalesValues } from '@intlayer/types/module_augmentation';
import type { IInterpreterPluginReact } from './plugins';

declare module '@intlayer/core/interpreter' {
  interface IInterpreterPlugin<
    T,
    S,
    L extends LocalesValues,
  > extends IInterpreterPluginReact<T, S, L> {}
}

export { AnalyticsProvider } from './analytics/AnalyticsProvider';
export { useAnalytics } from './analytics/useAnalytics';
export type { ConversionParams } from './analytics/useConversion';
export { useConversion } from './analytics/useConversion';
export type { ExperimentState } from './analytics/useExperiment';
export { useExperiment } from './analytics/useExperiment';
/**
 * @deprecated import from react-intlayer/format instead
 */
export { useIntl } from './client/format/useIntl';
// Import directly from individual files to avoid circular dependency issues
export type { IntlayerProviderProps } from './client/IntlayerProvider';
export {
  IntlayerClientContext,
  IntlayerProvider,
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
  localeCookie,
  localeInStorage,
  setLocaleCookie,
  setLocaleInStorage,
  useLocaleCookie,
  useLocaleStorage,
} from './client/useLocaleStorage';
export { usePathname } from './client/usePathname';
export { useRewriteURL } from './client/useRewriteURL';
export { getDictionary } from './getDictionary';
export { getDictionaryAsync } from './getDictionaryAsync';
export { getIntlayer } from './getIntlayer';
export type { IntlayerNode } from './IntlayerNode';

import type {
  MarkdownProviderOptions as _MarkdownProviderOptions,
  MarkdownRendererProps as _MarkdownRendererProps,
  RenderMarkdownProps as _RenderMarkdownProps,
} from './markdown';
import {
  MarkdownProvider as _MarkdownProvider,
  MarkdownRenderer as _MarkdownRenderer,
  renderMarkdown as _renderMarkdown,
  useMarkdownContext as _useMarkdownContext,
  useMarkdownRenderer as _useMarkdownRenderer,
} from './markdown';
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export const MarkdownProvider = _MarkdownProvider;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export const useMarkdownContext = _useMarkdownContext;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export type MarkdownProviderOptions = _MarkdownProviderOptions;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export const renderMarkdown = _renderMarkdown;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export const useMarkdownRenderer = _useMarkdownRenderer;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export const MarkdownRenderer = _MarkdownRenderer;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export type RenderMarkdownProps = _RenderMarkdownProps;
/**
 * @deprecated import from react-intlayer/markdown instead
 */
export type MarkdownRendererProps = _MarkdownRendererProps;
