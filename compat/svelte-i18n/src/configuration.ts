import { internationalization } from '@intlayer/config/built';
import type { ConfigureOptions, Formats } from './types';

const mediumDate: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};
const longDate: Intl.DateTimeFormatOptions = { ...mediumDate, month: 'long' };

const shortTime: Intl.DateTimeFormatOptions = {
  hour: 'numeric',
  minute: 'numeric',
};
const mediumTime: Intl.DateTimeFormatOptions = {
  ...shortTime,
  second: 'numeric',
};
const longTime: Intl.DateTimeFormatOptions = {
  ...mediumTime,
  timeZoneName: 'short',
};

/** svelte-i18n's built-in named formats (intl-messageformat defaults). */
export const defaultFormats: Formats = {
  number: {
    scientific: { notation: 'scientific' },
    engineering: { notation: 'engineering' },
    compactShort: { notation: 'compact', compactDisplay: 'short' },
    compactLong: { notation: 'compact', compactDisplay: 'long' },
  },
  date: {
    short: { ...mediumDate, month: 'numeric', year: '2-digit' },
    medium: mediumDate,
    long: longDate,
    full: { ...longDate, weekday: 'long' },
  },
  time: {
    short: shortTime,
    medium: mediumTime,
    long: longTime,
    full: longTime,
  },
};

/** Locale used when nothing else is set: intlayer's configured default. */
export const configDefaultLocale = (internationalization?.defaultLocale ??
  'en') as string;

/** Locales declared in the intlayer configuration. */
export const configLocales = (internationalization?.locales ?? [
  configDefaultLocale,
]) as string[];

/** Options set through `init()`, read by every store. */
export const runtimeOptions: Omit<ConfigureOptions, 'formats'> & {
  formats: Formats;
} = {
  fallbackLocale: configDefaultLocale,
  formats: defaultFormats,
};

/**
 * Applies `init()` options, merging custom formats over the defaults.
 */
export const setRuntimeOptions = (options: Partial<ConfigureOptions>): void => {
  const { formats, ...rest } = options;

  Object.assign(runtimeOptions, rest);

  if (formats) {
    runtimeOptions.formats = {
      number: { ...defaultFormats.number, ...formats.number },
      date: { ...defaultFormats.date, ...formats.date },
      time: { ...defaultFormats.time, ...formats.time },
    };
  }
};
