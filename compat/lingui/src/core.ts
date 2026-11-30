import { I18nClass } from './I18nClass';
export type {
  AllMessages,
  Locale,
  Locales,
  MessageDescriptor,
  MessageId,
  MessageOptions,
  Messages,
  Register,
  Values,
} from '@lingui/core';
export type {
  Formatter,
  FormatterContext,
  Formatters,
  I18nProps,
  Variables,
  VariableValue,
} from './I18nClass';

export * as formats from './formats';
/**
 * Re-exported `I18n` class — provides the same shape as `@lingui/core`'s I18n.
 * Use `setupI18n()` or the `i18n` singleton rather than constructing directly.
 */
export type I18n = import('@lingui/core').I18n;
// The public constructor shares the nominal instance type returned by setupI18n.
export const I18n = I18nClass as unknown as typeof import('@lingui/core').I18n;
export { i18n, setupI18n } from './setupI18n';
