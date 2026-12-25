import type { LocalesValues } from '@intlayer/types/module_augmentation';
import { getCachedIntl } from '../utils/intl';

/**
 * Formats a numeric or string value into a localized currency string using the Intl API.
 *
 * @example
 * currency(1234.5, { currency: 'EUR' });
 * // "€1,234.50"
 *
 * @example
 * currency("5000", { locale: Locales.FRENCH, currency: "CAD", currencyDisplay: "code" });
 * // "5 000,00 CAD"
 */
export const currency = (
  value: string | number,
  options?: Intl.NumberFormatOptions & { locale?: LocalesValues }
): string => {
  // A single bound must not contradict the default of the other one: `Intl`
  // throws when the minimum is above the maximum.
  const minimumFractionDigits =
    options?.minimumFractionDigits ??
    Math.min(2, options?.maximumFractionDigits ?? 2);
  const maximumFractionDigits =
    options?.maximumFractionDigits ?? Math.max(2, minimumFractionDigits);

  return getCachedIntl('NumberFormat', options?.locale, {
    style: 'currency',
    currency: options?.currency ?? 'USD',
    currencyDisplay: options?.currencyDisplay ?? 'symbol',
    ...options,
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(Number(value));
};
