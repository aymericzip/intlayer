import * as formatters from '@intlayer/core/formatters';

// Declared as constants because the type bundler drops the JSDoc of re-exports,
// which would hide the deprecation from the editors.

/** @deprecated Import `compact` from `intlayer/format` instead. */
export const compact: typeof formatters.compact = formatters.compact;

/** @deprecated Import `currency` from `intlayer/format` instead. */
export const currency: typeof formatters.currency = formatters.currency;

/** @deprecated Import `date` from `intlayer/format` instead. */
export const date: typeof formatters.date = formatters.date;

/** @deprecated Import `Intl` from `intlayer/format` instead. */
export const Intl: typeof formatters.Intl = formatters.Intl;

/** @deprecated Import `list` from `intlayer/format` instead. */
export const list: typeof formatters.list = formatters.list;

/** @deprecated Import `number` from `intlayer/format` instead. */
export const number: typeof formatters.number = formatters.number;

/** @deprecated Import `percentage` from `intlayer/format` instead. */
export const percentage: typeof formatters.percentage = formatters.percentage;

/** @deprecated Import `relativeTime` from `intlayer/format` instead. */
export const relativeTime: typeof formatters.relativeTime =
  formatters.relativeTime;

/** @deprecated Import `units` from `intlayer/format` instead. */
export const units: typeof formatters.units = formatters.units;
