'use client';

// ── Type re-exports ───────────────────────────────────────────────────────────
export type {
  CustomFormats,
  FormatDateOptions,
  FormatDisplayNameOptions,
  FormatListOptions,
  FormatNumberOptions,
  FormatPluralOptions,
  FormatRelativeTimeOptions,
  Formatters,
  IntlCache,
  IntlConfig,
  IntlFormatters,
  IntlShape,
  MessageDescriptor,
  MessageFormatElement,
  PrimitiveType,
  ResolvedIntlConfig,
} from 'react-intl';
// ── Context & provider ───────────────────────────────────────────────────────
export { IntlContext, RawIntlProvider } from './context';
export { createIntl, createIntlCache } from './createIntl';
// ── Utilities ─────────────────────────────────────────────────────────────────
export { defineMessage, defineMessages } from './defineMessages';
// ── Typed message ids ─────────────────────────────────────────────────────────
export type {
  DictionaryIntlShape,
  DictionaryMessageIds,
  MessageValueForId,
  TypedFormatMessage,
} from './dictionaryIntlShape';
// ── Error stubs ───────────────────────────────────────────────────────────────
export {
  InvalidConfigError,
  MessageFormatError,
  MissingDataError,
  MissingTranslationError,
  ReactIntlError,
  ReactIntlErrorCode,
  UnsupportedFormatterError,
} from './errors';
export {
  FormattedDate,
  FormattedDateParts,
  FormattedDateTimeRange,
  FormattedDisplayName,
  FormattedDuration,
  FormattedDurationParts,
  FormattedList,
  FormattedListParts,
  FormattedNumber,
  FormattedNumberParts,
  FormattedPlural,
  FormattedRelativeTime,
  FormattedTime,
  FormattedTimeParts,
} from './FormattedComponents';
// ── Components ───────────────────────────────────────────────────────────────
export { FormattedMessage } from './FormattedMessage';
export { IntlProvider } from './IntlProvider';
export type { RootMessageIds } from './typedMessageIds';
// ── Hook ─────────────────────────────────────────────────────────────────────
export { useDictionary } from './useDictionary';
export { useDictionaryDynamic } from './useDictionaryDynamic';
export { useIntl } from './useIntl';
