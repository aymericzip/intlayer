/**
 * Reimplementation of `@lingui/core`'s `formats` namespace.
 *
 * These static helpers are deliberately kept independent of any I18n instance
 * so that they can be used without a Provider.
 *
 * @deprecated Use `Intl.*` APIs directly — these helpers will be removed in
 *   a future version of lingui.
 */

export type DateTimeFormatSize = 'short' | 'default' | 'long' | 'full';
export type DateTimeFormatValue = Parameters<Intl.DateTimeFormat['format']>[0];
export type NumberFormatValue = Parameters<Intl.NumberFormat['format']>[0];

export type PluralOptions = {
  [key: string]: string | undefined;
} & {
  offset?: number;
  other: string;
};

export const defaultLocale = 'en' as const;

const resolveLocales = (locales: string | string[]): string[] => [
  ...(typeof locales === 'string' ? [locales] : locales),
  defaultLocale,
];

/**
 * Formats a date value.
 * @deprecated Use `Intl.DateTimeFormat` directly.
 */
export const date = (
  locales: string | string[],
  value: string | DateTimeFormatValue,
  format?: Intl.DateTimeFormatOptions | DateTimeFormatSize
): string => {
  const options: Intl.DateTimeFormatOptions =
    typeof format === 'object'
      ? format
      : {
          day: 'numeric',
          year: 'numeric',
          month:
            format === 'short'
              ? 'numeric'
              : format === 'long' || format === 'full'
                ? 'long'
                : 'short',
          weekday: format === 'full' ? 'long' : undefined,
        };
  return new Intl.DateTimeFormat(resolveLocales(locales), options).format(
    typeof value === 'string' ? new Date(value) : value
  );
};

/**
 * Formats a time value.
 * @deprecated Use `Intl.DateTimeFormat` directly.
 */
export const time = (
  locales: string | string[],
  value: string | DateTimeFormatValue,
  format?: Intl.DateTimeFormatOptions | DateTimeFormatSize
): string => {
  return date(
    locales,
    value,
    typeof format === 'object'
      ? format
      : {
          hour: 'numeric',
          minute: 'numeric',
          second: format === 'short' ? undefined : 'numeric',
          timeZoneName:
            format === 'full' || format === 'long' ? 'short' : undefined,
        }
  );
};

/**
 * Formats a number value.
 * @deprecated Use `Intl.NumberFormat` directly.
 */
export const number = (
  locales: string | string[],
  value: NumberFormatValue,
  format?: Intl.NumberFormatOptions
): string =>
  new Intl.NumberFormat(resolveLocales(locales), format).format(value);

/**
 * Selects the correct plural form from a set of plural rules.
 * @deprecated Use `Intl.PluralRules` directly.
 */
export const plural = (
  locales: string | string[],
  ordinal: boolean,
  value: number,
  { offset = 0, ...rules }: PluralOptions
): string => {
  const count = value - offset;
  const pluralRule = new Intl.PluralRules(resolveLocales(locales), {
    type: ordinal ? 'ordinal' : 'cardinal',
  }).select(count);
  return (
    (rules[String(value)] as string | undefined) ??
    (rules[pluralRule] as string | undefined) ??
    rules.other
  );
};
