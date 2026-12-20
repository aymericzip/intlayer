import { IntlMessageFormat } from 'intl-messageformat';
import { get } from 'svelte/store';
import { configDefaultLocale, runtimeOptions } from './configuration';
import { locale } from './locale';

const formatters = new Map<string, IntlMessageFormat>();

/** Returns the ICU formatter cached for this message by svelte-i18n 4. */
export const getMessageFormatter = (
  message: string,
  _locale?: string
): IntlMessageFormat => {
  let formatter = formatters.get(message);
  if (!formatter) {
    // Upstream's unary memoizer passes only the message to its factory.
    formatter = new IntlMessageFormat(
      message,
      get(locale) ?? configDefaultLocale,
      runtimeOptions.formats as ConstructorParameters<
        typeof IntlMessageFormat
      >[2],
      { ignoreTag: runtimeOptions.ignoreTag ?? true }
    );
    formatters.set(message, formatter);
  }
  return formatter;
};
