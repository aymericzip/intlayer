import {
  App_Dashboard_Projects,
  App_Pricing,
} from '@intlayer/design-system/routes';
import { cn } from '@intlayer/design-system/utils';
import type { FC } from 'react';
import { useIntlayer } from 'react-intlayer';
import { ProductAction } from '~/components/ProductLanding/ProductAction';

/** Hero actions shared by the TMS concepts. */
export const ConceptActions: FC<{ className?: string }> = ({ className }) => {
  const { primaryAction, secondaryAction } = useIntlayer('tms-concepts');

  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row', className)}>
      <ProductAction
        to={App_Pricing}
        signal="pricing_click"
        label={secondaryAction.value}
      >
        {secondaryAction}
      </ProductAction>
      <ProductAction
        isPrimary
        to={App_Dashboard_Projects}
        signal="studio_open_click"
        label={primaryAction.value}
      >
        {primaryAction}
      </ProductAction>
    </div>
  );
};
