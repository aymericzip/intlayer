import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { useFormatPrice } from '#hooks/useFormatPrice';

type HourlyPriceProps = {
  /** In cents. */
  pricePerHour: number;
  className?: string;
};

/** Hourly price of a reviewer. */
export const HourlyPrice: FC<HourlyPriceProps> = ({
  pricePerHour,
  className,
}) => {
  const { perHour } = useIntlayer('reviewer-card');
  const formatPrice = useFormatPrice();

  return (
    <span className={cn('whitespace-nowrap text-muted-foreground', className)}>
      <span className="font-medium text-text">{formatPrice(pricePerHour)}</span>{' '}
      {perHour}
    </span>
  );
};
