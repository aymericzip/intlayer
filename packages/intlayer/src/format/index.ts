/**
 * Locale-aware formatters built on cached `Intl` instances, usable anywhere:
 * server, loader, middleware or client. Framework bindings expose the matching
 * hooks (`react-intlayer/format`, …).
 *
 * @example
 * ```ts
 * import { currency } from 'intlayer/format';
 *
 * currency(1234.5, { currency: 'EUR', locale: 'fr' }); // '1 234,50 €'
 * ```
 */
export {
  compact,
  currency,
  date,
  Intl,
  list,
  number,
  percentage,
  relativeTime,
  units,
} from '@intlayer/core/formatters';
