import { getCachedIntl } from '@intlayer/core/formatters';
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
import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import type { IntlShape, MessageDescriptor } from 'react-intl';
import {
  defaultErrorHandler,
  IntlFormatError,
  UnsupportedFormatterError,
} from './errors';

/**
 * ICU-bound `resolveMessage`.
 *
 * Binding the converter here, instead of selecting it by dialect at runtime,
 * leaves the other message-format parsers unreferenced so they tree-shake out
 * of the app bundle.
 */
const resolveMessage = createMessageResolver(icuToIntlayerFormatter);

type RichRenderer = (chunks: ReactNode[]) => ReactNode;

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

/** Appends a node to a list, merging a text into the text before it. */
const appendNode = (nodes: ReactNode[], node: ReactNode): void => {
  const previousNode = nodes.at(-1);

  if (typeof node === 'string' && typeof previousNode === 'string') {
    nodes[nodes.length - 1] = previousNode + node;
  } else {
    nodes.push(node);
  }
};

/**
 * Maps tagged tokens to React nodes using the provided renderer functions,
 * which receive the list of their chunks.
 */
const renderRichTokens = (
  tokens: TaggedMessageToken[],
  renderers: Record<string, unknown>
): ReactNode[] => {
  const nodes: ReactNode[] = [];

  for (const token of tokens) {
    if (typeof token === 'string') {
      appendNode(nodes, token);
      continue;
    }

    const chunks = renderRichTokens(token.children, renderers);
    const renderer = Object.hasOwn(renderers, token.tag)
      ? (renderers[token.tag] as RichRenderer)
      : undefined;

    for (const node of Children.toArray(renderer ? renderer(chunks) : chunks)) {
      appendNode(nodes, node);
    }
  }

  return nodes.map((node, nodeIndex) =>
    typeof node === 'string' ? (
      node
    ) : (
      <Fragment key={nodeIndex}>{node}</Fragment>
    )
  );
};

/** Whether a value is rendered by React instead of being printed. */
const isNodeValue = (value: unknown): value is ReactNode =>
  isValidElement(value) || Array.isArray(value);

/**
 * Partitions values into scalar interpolation params and tag renderers. A
 * React node becomes the renderer of a tag written in its place, so that
 * `{ name: <b>Ada</b> }` fills `{name}` with the element.
 *
 * Scalars are shielded: tags come from the message only, values render as text.
 */
const splitRichValues = (
  values: Record<string, unknown>
): { scalarValues: MessageValues; renderers: Record<string, unknown> } => {
  const scalarValues: MessageValues = {};
  const renderers: Record<string, unknown> = {};

  for (const [index, [key, value]] of Object.entries(values).entries()) {
    if (typeof value === 'function') {
      renderers[key] = value;
    } else if (isNodeValue(value)) {
      const tag = `intlayer-value-${index}`;
      renderers[tag] = () => value;
      scalarValues[key] = `<${tag}/>`;
    } else {
      scalarValues[key] = shieldTagMarkup(value);
    }
  }

  return { scalarValues, renderers };
};

const isRichValues = (values: Record<string, unknown>): boolean =>
  Object.values(values).some(
    (value) => typeof value === 'function' || isNodeValue(value)
  );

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
  /** Time zone of the dates formatted without one. */
  timeZone?: string;
  /** Named formats: `{ date: { short: { … } } }`, read by `format: 'short'`. */
  formats?: Partial<IntlShape['formats']>;
};

/** Options of a formatter, with the name of one of the provider's formats. */
type NamedFormatOptions<Options> = Options & { format?: string };

/** Kind of named formats. */
type FormatType = 'date' | 'time' | 'dateTimeRange' | 'number' | 'relative';

/** `formatTime`'s default, unless the options say which time to print. */
const withDefaultTime = (
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormatOptions =>
  options.hour ||
  options.minute ||
  options.second ||
  options.timeStyle ||
  options.dateStyle
    ? options
    : { ...options, hour: 'numeric', minute: 'numeric' };

/** Stands for an object of a list while `Intl.ListFormat` formats it. */
const getListItemToken = (index: number): string => `\uE003${index}\uE003`;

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
    timeZone,
    formats = {},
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
      // An empty message is a missing one: upstream's `fallbackOnEmptyString`
      rawValue !== undefined && rawValue !== null && rawValue !== ''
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
    const message = resolveMessage(messageTemplate, scalarValues, locale) ?? id;
    const nodes = renderRichTokens(parseTaggedMessage(message), renderers);

    // Only texts: they were merged into one string
    return nodes.every((node) => typeof node === 'string')
      ? nodes.join('')
      : nodes;
  };

  /** Reports a formatting error to `onError` and uses the fallback. */
  const formatSafely = <Result, Fallback>(
    subject: string,
    format: () => Result,
    fallback: Fallback
  ): Result | Fallback => {
    try {
      return format();
    } catch (error) {
      onError(
        new IntlFormatError(`Error formatting ${subject}.`, localeString, error)
      );
      return fallback;
    }
  };

  /** Puts the options of the named format, if any, under the call's ones. */
  const resolveOptions = <Options extends object>(
    type: FormatType,
    { format, ...options }: NamedFormatOptions<Options> = {} as Options
  ): Options => {
    if (!format) return options as Options;

    const namedFormat = (
      formats as Partial<Record<FormatType, Record<string, object>>>
    )[type]?.[format];

    if (!namedFormat) {
      onError(
        new UnsupportedFormatterError(`No ${type} format named: ${format}`)
      );
    }

    return { ...namedFormat, ...options } as Options;
  };

  const getDateTimeFormat = (
    type: 'date' | 'time' | 'dateTimeRange',
    options?: NamedFormatOptions<Intl.DateTimeFormatOptions>
  ): Intl.DateTimeFormat => {
    const dateTimeOptions = {
      ...(timeZone && { timeZone }),
      ...resolveOptions(type, options),
    };

    return getCachedIntl(
      'DateTimeFormat',
      localeString,
      type === 'time' ? withDefaultTime(dateTimeOptions) : dateTimeOptions
    );
  };

  /** Like react-intl, `undefined` stands for the current date. */
  const toDate = (value?: Date | number | string): Date | number | undefined =>
    typeof value === 'string' ? new Date(value || 0) : value;

  /** Creates `formatDate` or `formatTime`. */
  const createDateFormatter =
    (type: 'date' | 'time') =>
    (
      value?: string | number | Date,
      options?: NamedFormatOptions<Intl.DateTimeFormatOptions>
    ): string => {
      const date = toDate(value);

      return formatSafely(
        type,
        () => getDateTimeFormat(type, options).format(date),
        String(date)
      );
    };

  /** Creates `formatDateToParts` or `formatTimeToParts`. */
  const createDatePartsFormatter =
    (type: 'date' | 'time') =>
    (
      value?: string | number | Date,
      options?: NamedFormatOptions<Intl.DateTimeFormatOptions>
    ): Intl.DateTimeFormatPart[] =>
      formatSafely(
        type,
        () => getDateTimeFormat(type, options).formatToParts(toDate(value)),
        []
      );

  const formatDateTimeRange = (
    from: Date | number | string,
    to: Date | number | string,
    options?: NamedFormatOptions<Intl.DateTimeFormatOptions>
  ): string => {
    const fromDate = toDate(from) as Date;

    return formatSafely(
      'date time range',
      () =>
        getDateTimeFormat('dateTimeRange', options).formatRange(
          fromDate,
          toDate(to) as Date
        ),
      String(fromDate)
    );
  };

  const getNumberFormat = (
    options?: NamedFormatOptions<Intl.NumberFormatOptions>
  ): Intl.NumberFormat =>
    getCachedIntl(
      'NumberFormat',
      localeString,
      resolveOptions('number', options)
    );

  const formatNumber = (
    value: number | bigint,
    options?: NamedFormatOptions<Intl.NumberFormatOptions>
  ): string =>
    formatSafely(
      'number',
      () => getNumberFormat(options).format(value),
      String(value)
    );

  const formatNumberToParts = (
    value: number | bigint,
    options?: NamedFormatOptions<Intl.NumberFormatOptions>
  ): Intl.NumberFormatPart[] =>
    formatSafely(
      'number',
      () => getNumberFormat(options).formatToParts(value),
      []
    );

  const formatPlural = (
    value: number,
    options?: Intl.PluralRulesOptions
  ): Intl.LDMLPluralRule =>
    formatSafely(
      'plural',
      () => getCachedIntl('PluralRules', localeString, options).select(value),
      'other'
    );

  const formatListToParts = (
    list: Iterable<unknown>,
    options?: Intl.ListFormatOptions
  ): { type: string; value: unknown }[] =>
    formatSafely(
      'list',
      () => {
        const items = Array.from(list);
        const objects = new Map<string, unknown>();
        const texts = items.map((item, itemIndex) => {
          if (typeof item !== 'object' || item === null) return String(item);

          const token = getListItemToken(itemIndex);
          objects.set(token, item);
          return token;
        });

        return getCachedIntl('ListFormat', localeString, options)
          .formatToParts(texts)
          .map(({ type, value }) => ({
            type,
            value: objects.get(value) ?? value,
          }));
      },
      []
    );

  /** A string, or a list of nodes when an item is one. */
  const formatList = (
    list: Iterable<unknown>,
    options?: Intl.ListFormatOptions
  ): ReactNode => {
    const nodes: ReactNode[] = [];

    for (const { value } of formatListToParts(list, options)) {
      appendNode(nodes, value as ReactNode);
    }

    return nodes.length > 1 ? nodes : (nodes[0] ?? '');
  };

  const formatDisplayName = (
    value: string,
    options?: Intl.DisplayNamesOptions
  ): string | undefined =>
    formatSafely(
      'display name',
      () =>
        getCachedIntl(
          'DisplayNames',
          localeString,
          options ?? { type: 'language' }
        ).of(value),
      undefined
    );

  const formatRelativeTime = (
    value: number,
    unit?: Intl.RelativeTimeFormatUnit,
    options?: NamedFormatOptions<Intl.RelativeTimeFormatOptions>
  ): string =>
    formatSafely(
      'relative time',
      () =>
        getCachedIntl(
          'RelativeTimeFormat',
          localeString,
          resolveOptions('relative', options)
        ).format(value, unit ?? 'second'),
      String(value)
    );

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
    formats,
    defaultFormats: {},
    timeZone,
    textComponent: Fragment,
    wrapRichTextChunksInFragment: false,
    fallbackOnEmptyString: true,
    defaultRichTextElements,
    onError,
    onWarn: () => {},
    formatters: {} as IntlShape['formatters'],
    formatMessage: formatMessage as IntlShape['formatMessage'],
    $t,
    formatDate: createDateFormatter('date'),
    formatTime: createDateFormatter('time'),
    formatNumber,
    formatPlural,
    formatList,
    formatListToParts,
    formatDisplayName,
    formatRelativeTime,
    formatDateTimeRange,
    formatDateToParts: createDatePartsFormatter('date'),
    formatTimeToParts: createDatePartsFormatter('time'),
    formatNumberToParts,
    formatDuration,
    formatDurationToParts,
  } as unknown as IntlShape;
};
