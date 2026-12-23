import { getCachedIntl } from '@intlayer/core/formatters';
import type { ReactNode } from 'react';
import type { createFormatter as _createFormatter } from 'use-intl';

/** The formatter object shape exposed by use-intl. */
export type Formatter = ReturnType<typeof _createFormatter>;

/** Settings of the formatter, beside its locale. */
export type FormatterSettings = Pick<
  Parameters<typeof _createFormatter>[0],
  'formats' | 'now' | 'timeZone'
>;

/** Options of a formatter, or the name of one of the `formats`. */
type FormatOrOptions<Options> = string | Options;

const DAY_IN_SECONDS = 86400;
const MONTH_IN_SECONDS = (DAY_IN_SECONDS * 365) / 12;

/** Durations in seconds, from the longest one. */
const UNIT_SECONDS = {
  year: DAY_IN_SECONDS * 365,
  quarter: MONTH_IN_SECONDS * 3,
  month: MONTH_IN_SECONDS,
  week: DAY_IN_SECONDS * 7,
  day: DAY_IN_SECONDS,
  hour: 3600,
  minute: 60,
  second: 1,
};

type SingularUnit = keyof typeof UNIT_SECONDS;

/** `Intl.DisplayNames` requires a type, which use-intl makes callers give. */
const DEFAULT_DISPLAY_NAME_OPTIONS: Partial<Intl.DisplayNamesOptions> = {
  type: 'language',
};

/** The largest unit fitting a duration; quarters are only used on request. */
const getFittingUnit = (seconds: number): SingularUnit =>
  (Object.keys(UNIT_SECONDS) as SingularUnit[]).find(
    (unit) => unit !== 'quarter' && Math.abs(seconds) >= UNIT_SECONDS[unit]
  ) ?? 'second';

/**
 * Builds a use-intl compatible formatter backed by the native `Intl.*` APIs
 * for the given locale.
 *
 * Shared by `useFormatter` (React hook) and `createFormatter` (non-React core).
 *
 * @param locale - The locale used by every `Intl.*` formatter instance.
 * @param settings - Default time zone and date, and named formats.
 * @returns A formatter exposing `dateTime`, `number`, `dateTimeRange`,
 *   `relativeTime`, `list`, and `displayName`.
 */
export const buildIntlFormatter = (
  locale: string,
  { formats, now: defaultNow, timeZone }: FormatterSettings = {}
): Formatter => {
  /** The options of a call: a named format or options, then overrides. */
  const resolveOptions = <Options extends object>(
    type: 'dateTime' | 'number' | 'list' | 'displayName',
    formatOrOptions?: FormatOrOptions<Options>,
    overrides?: Options
  ): Options => {
    const namedFormats = (
      formats as Record<string, Record<string, object>> | undefined
    )?.[type];

    return {
      ...(typeof formatOrOptions === 'string'
        ? namedFormats?.[formatOrOptions]
        : formatOrOptions),
      ...overrides,
    } as Options;
  };

  const getDateTimeFormat = (
    formatOrOptions?: FormatOrOptions<Intl.DateTimeFormatOptions>,
    overrides?: Intl.DateTimeFormatOptions
  ): Intl.DateTimeFormat =>
    getCachedIntl('DateTimeFormat', locale, {
      ...(timeZone && { timeZone }),
      ...resolveOptions('dateTime', formatOrOptions, overrides),
    });

  return {
    dateTime: (
      value: Date | number,
      formatOrOptions?: FormatOrOptions<Intl.DateTimeFormatOptions>,
      overrides?: Intl.DateTimeFormatOptions
    ) => getDateTimeFormat(formatOrOptions, overrides).format(value),

    number: (
      value: number | bigint,
      formatOrOptions?: FormatOrOptions<Intl.NumberFormatOptions>,
      overrides?: Intl.NumberFormatOptions
    ) =>
      getCachedIntl(
        'NumberFormat',
        locale,
        resolveOptions('number', formatOrOptions, overrides)
      ).format(value),

    /** Formats a date range with `Intl.DateTimeFormat#formatRange`. */
    dateTimeRange: (
      start: Date | number,
      end: Date | number,
      formatOrOptions?: FormatOrOptions<Intl.DateTimeFormatOptions>,
      overrides?: Intl.DateTimeFormatOptions
    ) => getDateTimeFormat(formatOrOptions, overrides).formatRange(start, end),

    /**
     * Formats a date relative to now (or a reference date), automatically
     * selecting the largest fitting unit.
     */
    relativeTime: (
      date: Date | number,
      nowOrOptions?:
        | Date
        | number
        | {
            now?: Date | number;
            unit?: Intl.RelativeTimeFormatUnit;
            style?: Intl.RelativeTimeFormatStyle;
            numberingSystem?: string;
          }
    ) => {
      const { now, unit, style, numberingSystem } =
        nowOrOptions instanceof Date || typeof nowOrOptions === 'number'
          ? { now: nowOrOptions }
          : (nowOrOptions ?? {});

      const reference = new Date(now ?? defaultNow ?? Date.now());
      const seconds = (new Date(date).getTime() - reference.getTime()) / 1000;
      const resolvedUnit = (unit?.replace(/s$/, '') ??
        getFittingUnit(seconds)) as SingularUnit;

      return getCachedIntl('RelativeTimeFormat', locale, {
        // "now" for zero seconds, but "1 day ago" rather than "yesterday"
        numeric: resolvedUnit === 'second' ? 'auto' : 'always',
        style,
        numberingSystem,
      }).format(Math.round(seconds / UNIT_SECONDS[resolvedUnit]), resolvedUnit);
    },

    /**
     * Formats a list with `Intl.ListFormat`: a string, or a list of nodes when
     * an item is a React element.
     */
    list: (
      value: Iterable<ReactNode>,
      formatOrOptions?: FormatOrOptions<Intl.ListFormatOptions>,
      overrides?: Intl.ListFormatOptions
    ): ReactNode => {
      const listFormat = getCachedIntl(
        'ListFormat',
        locale,
        resolveOptions('list', formatOrOptions, overrides)
      );
      const elements = new Map<string, ReactNode>();
      const texts = Array.from(value, (item, itemIndex) => {
        if (typeof item !== 'object') return String(item);

        const token = `\uE003${itemIndex}\uE003`;
        elements.set(token, item);
        return token;
      });

      return elements.size === 0
        ? listFormat.format(texts)
        : listFormat
            .formatToParts(texts)
            .map((part) => elements.get(part.value) ?? part.value);
    },

    displayName: (
      value: string,
      formatOrOptions?: FormatOrOptions<Intl.DisplayNamesOptions>,
      overrides?: Intl.DisplayNamesOptions
    ): string => {
      try {
        return (
          getCachedIntl('DisplayNames', locale, {
            ...DEFAULT_DISPLAY_NAME_OPTIONS,
            ...resolveOptions('displayName', formatOrOptions, overrides),
          }).of(value) ?? value
        );
      } catch {
        return value;
      }
    },
  } as unknown as Formatter;
};
