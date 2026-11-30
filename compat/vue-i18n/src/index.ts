export type { Composer, I18n, I18nOptions, UseI18nOptions } from 'vue-i18n';
export {
  DatetimeFormat,
  I18nD,
  I18nN,
  I18nT,
  NumberFormat,
  Translation,
} from './components';
export { createI18n, I18nInjectionKey, useI18n, VERSION } from './createI18n';
export type {
  ContentAtPath,
  LooseComposer,
  ScopedComposer,
  ScopedDotPaths,
  TranslatedValue,
  TypedComposer,
} from './typedComposer';
export { useDictionary } from './useDictionary';
export { useDictionaryDynamic } from './useDictionaryDynamic';
export { vTDirective } from './vTDirective';
