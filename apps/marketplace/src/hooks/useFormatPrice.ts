import { useCallback } from 'react';
import { useCurrency } from 'react-intlayer/format';

/** Formats an amount in cents. Round amounts are shown without decimals. */
export const useFormatPrice = () => {
  const formatCurrency = useCurrency();

  return useCallback(
    (cents: number, currency = 'USD'): string => {
      const fractionDigits = cents % 100 === 0 ? 0 : 2;

      return formatCurrency(cents / 100, {
        currency: currency.toUpperCase(),
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      });
    },
    [formatCurrency]
  );
};
