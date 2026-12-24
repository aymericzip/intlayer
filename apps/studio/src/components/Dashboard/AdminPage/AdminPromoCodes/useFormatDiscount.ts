import type { PromoCodeAPI } from '@intlayer/backend-contract/stripe';
import { useCallback } from 'react';
import { useCurrency } from 'react-intlayer/format';

/** Currency of the promo codes saved without one, as on the backend. */
const DEFAULT_CURRENCY = 'usd';

type Discount = Pick<
  PromoCodeAPI,
  'discountType' | 'discountValue' | 'currency'
>;

/** Formats the discount of a promo code: `20%`, or an amount in its currency. */
export const useFormatDiscount = () => {
  const formatCurrency = useCurrency();

  return useCallback(
    ({ discountType, discountValue, currency }: Discount): string =>
      discountType === 'percentage'
        ? `${discountValue}%`
        : formatCurrency(discountValue, {
            currency: (currency ?? DEFAULT_CURRENCY).toUpperCase(),
          }),
    [formatCurrency]
  );
};
