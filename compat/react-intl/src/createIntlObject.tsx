import { getIntlayer } from '@intlayer/core/interpreter';
import {
  createMessageResolver,
  icuToIntlayerFormatter,
  type MessageValues,
  navigatePath,
  parseTaggedMessage,
  shieldTagMarkup,
  type TaggedMessageToken,
} from '@intlayer/core/messageFormat';
import type {
  DictionaryKeys,
  LocalesValues,
} from '@intlayer/types/module_augmentation';
import { Fragment, type ReactNode } from 'react';
import type { IntlShape, MessageDescriptor } from 'react-intl';
import { defaultErrorHandler, UnsupportedFormatterError } from './errors';

/**
 * ICU-bound `resolveMessage`.
 *
 * Binding the converter here, instead of selecting it by dialect at runtime,
 * leaves the other message-format parsers unreferenced so they tree-shake out
 * of the app bundle.
 */
const resolveMessage = createMessageResolver(icuToIntlayerFormatter);

type RichRenderer = (chunks: ReactNode) => ReactNode;

/** Splits a full dotted id into the dictionary key and remaining path. */
const splitId = (id: string): { dictionaryKey: string; path: string } => {
  const dotIndex = id.indexOf('.');
  if (dotIndex === -1) return { dictionaryKey: id, path: '' };
  return {
    dictionaryKey: id.slice(0, dotIndex),
    path: id.slice(dotIndex + 1),
  };
};

/** Looks up a message value by full dotted id; first segment = dictionary key. */
const lookupMessage = (id: string, locale: LocalesValues): unknown => {
  const { dictionaryKey, path } = splitId(id);
  if (!dictionaryKey) return undefined;
  try {
    const dictionary = getIntlayer(dictionaryKey as DictionaryKeys, locale);
    return navigatePath(dictionary, path);
  } catch {
    return undefined;
  }
};

/** Maps tagged tokens to React nodes using the provided renderer functions. */
const renderRichTokens = (
  tokens: TaggedMessageToken[],
  renderers: Record<string, unknown>
): ReactNode[] =>
  tokens.map((token, tokenIndex) => {
    if (typeof token === 'string') return token;
    const children = renderRichTokens(token.children, renderers);
    const renderer = renderers[token.tag];
    if (typeof renderer === 'function') {
      return (
        <Fragment key={tokenIndex}>
          {(renderer as RichRenderer)(<>{children}</>)}
        </Fragment>
      );
    }
    return <Fragment key={tokenIndex}>{children}</Fragment>;
  });

/** Partitions values into scalar interpolation params and tag renderers. */
const splitRichValues = (
  values: Record<string, unknown>
): { scalarValues: MessageValues; renderers: Record<string, unknown> } => {
  const scalarValues: MessageValues = {};
  const renderers: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === 'function') renderers[key] = value;
    else scalarValues[key] = value as MessageValues[string];
  }
  return { scalarValues, renderers };
};

const isRichValues = (values: Record<string, unknown>): boolean =>
  Object.values(values).some((value) => typeof value === 'function');

/** A duration, as `Intl.DurationFormat` takes it (`{ hours: 1, minutes: 30 }`). */
type DurationInput = Partial<
  Record<
    | 'years'
    | 'months'
    | 'weeks'
    | 'days'
    | 'hours'
    | 'minutes'
    | 'seconds'
    | 'milliseconds'
    | 'microseconds'
    | 'nanoseconds',
    number
  >
>;

/** `Intl.DurationFormat` options, plus react-intl's named `format`. */
type DurationFormatOptions = Record<string, unknown> & { format?: string };

type DurationFormatPart = { type: string; value: string; unit?: string };

/** `Intl.DurationFormat`, not yet in every TypeScript `lib`. */
type DurationFormat = {
  format: (duration: DurationInput) => string;
  formatToParts: (duration: DurationInput) => DurationFormatPart[];
};

type DurationFormatConstructor = new (
  locale: string,
  options?: Record<string, unknown>
) => DurationFormat;

/** Provider settings the intl object honours. */
export type IntlObjectOptions = {
  /** Tag renderers applied to every rich message, under the call's values. */
  defaultRichTextElements?: Record<string, unknown>;
  /** Receives formatting errors (default: logged outside production). */
  onError?: (error: Error) => void;
};

/**
 * Builds an intlayer-backed `IntlShape` object for the given locale.
 *
 * - Translation ids use the first dot-path segment as the dictionary key.
 * - Full ICU MessageFormat syntax is supported via `@intlayer/core/messageFormat`.
 * - Rich text tags (`<b>chunks</b>`) are resolved through render functions in `values`.
 *
 * @param locale - The locale messages are resolved for.
 * @param lookupOverride - Optional message lookup replacing the registry-based
 *   id resolution; used by the dictionary-bound `useDictionary` variant.
 */
export const createIntlObject = (
  locale: LocalesValues,
  lookupOverride?: (id: string) => unknown,
  {
    defaultRichTextElements,
    onError = defaultErrorHandler,
  }: IntlObjectOptions = {}
): IntlShape => {
  const localeString = locale as string;

  const formatMessage = (
    descriptor: MessageDescriptor,
    values?: Record<string, unknown>
  ): string | ReactNode[] => {
    const { id = '', defaultMessage } = descriptor;
    // Default tag renderers sit under the call's values, as upstream.
    const mergedValues = defaultRichTextElements
      ? { ...defaultRichTextElements, ...values }
      : values;
    const rawValue = lookupOverride
      ? lookupOverride(id)
      : lookupMessage(id, locale);
    const messageTemplate =
      rawValue !== undefined && rawValue !== null
        ? (rawValue as string)
        : typeof defaultMessage === 'string'
          ? defaultMessage
          : id;

    if (!mergedValues || !isRichValues(mergedValues)) {
      return (
        resolveMessage(
          messageTemplate,
          (mergedValues ?? {}) as MessageValues,
          locale
        ) ?? id
      );
    }

    const { scalarValues, renderers } = splitRichValues(mergedValues);
    // Shielded: tags come from the message only, values render as text
    const message =
      resolveMessage(messageTemplate, shieldTagMarkup(scalarValues), locale) ??
      id;
    return renderRichTokens(parseTaggedMessage(message), renderers);
  };

  const toDate = (value: Date | number | string): Date =>
    value instanceof Date ? value : new Date(value);

  const formatDate = (
    value: string | number | Date | undefined,
    options?: Intl.DateTimeFormatOptions
  ): string => {
    if (value === undefined || value === null) return '';
    return new Intl.DateTimeFormat(localeString, options).format(toDate(value));
  };

  const formatNumber = (
    value: number | bigint,
    options?: Intl.NumberFormatOptions
  ): string => new Intl.NumberFormat(localeString, options).format(value);

  const formatPlural = (
    value: number,
    options?: Intl.PluralRulesOptions
  ): Intl.LDMLPluralRule =>
    new Intl.PluralRules(localeString, options).select(value);

  const formatList = (
    list: Iterable<unknown> | readonly unknown[],
    options?: Intl.ListFormatOptions
  ): string => {
    const strings = Array.from(list).filter(
      (item): item is string => typeof item === 'string'
    );
    return new Intl.ListFormat(localeString, options).format(strings);
  };

  const formatListToParts = (
    list: Iterable<unknown> | readonly unknown[],
    options?: Intl.ListFormatOptions
  ): ReturnType<Intl.ListFormat['formatToParts']> => {
    const strings = Array.from(list).filter(
      (item): item is string => typeof item === 'string'
    );
    return new Intl.ListFormat(localeString, options).formatToParts(strings);
  };

  const formatDisplayName = (
    value: string,
    options?: Intl.DisplayNamesOptions
  ): string | undefined =>
    new Intl.DisplayNames([localeString], options ?? { type: 'language' }).of(
      value
    );

  const formatRelativeTime = (
    value: number,
    unit?: Intl.RelativeTimeFormatUnit,
    options?: Intl.RelativeTimeFormatOptions
  ): string =>
    new Intl.RelativeTimeFormat(localeString, {
      numeric: 'auto',
      ...options,
    }).format(value, unit ?? 'second');

  const formatDateTimeRange = (
    from: Date | number,
    to: Date | number,
    options?: Intl.DateTimeFormatOptions
  ): string =>
    new Intl.DateTimeFormat(localeString, options).formatRange(
      toDate(from),
      toDate(to)
    );

  const formatDateToParts = (
    value: Parameters<Intl.DateTimeFormat['format']>[0] | string,
    options?: Intl.DateTimeFormatOptions
  ): Intl.DateTimeFormatPart[] =>
    new Intl.DateTimeFormat(localeString, options).formatToParts(
      typeof value === 'string' ? new Date(value) : value
    );

  const formatNumberToParts = (
    value: number | bigint,
    options?: Intl.NumberFormatOptions
  ): Intl.NumberFormatPart[] =>
    new Intl.NumberFormat(localeString, options).formatToParts(value);

  /** The `Intl.DurationFormat` for `options`, or `undefined` where it is missing. */
  const getDurationFormat = (
    options?: DurationFormatOptions
  ): DurationFormat | undefined => {
    const DurationFormatConstructor = (
      Intl as unknown as { DurationFormat?: DurationFormatConstructor }
    ).DurationFormat;

    if (!DurationFormatConstructor) {
      onError(
        new UnsupportedFormatterError(
          'Intl.DurationFormat is not available in this environment.\nTry polyfilling it using "@formatjs/intl-durationformat"'
        )
      );
      return undefined;
    }

    const { format: _namedFormat, ...durationOptions } = options ?? {};
    return new DurationFormatConstructor(localeString, durationOptions);
  };

  const formatDuration = (
    value: DurationInput,
    options?: DurationFormatOptions
  ): string => {
    try {
      return getDurationFormat(options)?.format(value) ?? '';
    } catch (error) {
      onError(error as Error);
      return '';
    }
  };

  const formatDurationToParts = (
    value: DurationInput,
    options?: DurationFormatOptions
  ): DurationFormatPart[] => {
    try {
      return getDurationFormat(options)?.formatToParts(value) ?? [];
    } catch (error) {
      onError(error as Error);
      return [];
    }
  };

  /** Alias of `formatMessage` — provided for `@formatjs/intl` v4 compatibility. */
  const $t = formatMessage as IntlShape['$t'];

  return {
    locale: localeString,
    defaultLocale: localeString,
    messages: {},
    formats: {},
    defaultFormats: {},
    timeZone: undefined,
    textComponent: Fragment,
    wrapRichTextChunksInFragment: false,
    fallbackOnEmptyString: true,
    defaultRichTextElements,
    onError,
    onWarn: () => {},
    formatters: {} as IntlShape['formatters'],
    formatMessage: formatMessage as IntlShape['formatMessage'],
    $t,
    formatDate,
    formatTime: formatDate,
    formatNumber,
    formatPlural,
    formatList: formatList as IntlShape['formatList'],
    formatListToParts: formatListToParts as IntlShape['formatListToParts'],
    formatDisplayName: formatDisplayName as IntlShape['formatDisplayName'],
    formatRelativeTime,
    formatDateTimeRange,
    formatDateToParts: formatDateToParts as IntlShape['formatDateToParts'],
    formatTimeToParts: formatDateToParts as IntlShape['formatTimeToParts'],
    formatNumberToParts:
      formatNumberToParts as IntlShape['formatNumberToParts'],
    formatDuration,
    formatDurationToParts,
  } as unknown as IntlShape;
};
